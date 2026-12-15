"use client";

import { PhotoHero, heroH1 } from "@/components/site/PhotoHero";
import Footer from "@/components/Footer";
import { useEffect, useLayoutEffect, useState, useMemo, useRef } from "react";
import { stateNameFor } from "@/lib/us-states";
import { Court } from "@/lib/types";
import { courtPath } from "@/lib/slug";
import Link from "next/link";
import GetAppCta from "@/components/GetAppCta";
import { PlaceSuggestion, placeLocation, suggestPlaces } from "@/lib/google-maps";

const NYC = { lat: 40.7128, lng: -73.9060, label: "NYC" };

// Module-level cache: survives client-side back navigation so returning to
// this page renders the full list instantly — no spinner, no scroll jump.
let courtsCache: Court[] | null = null;

// How many courts the list shows at first and adds per "Show more". Kept at
// module level like the cache, so coming back from a court keeps your place.
const PAGE = 12;
let shownCache = PAGE;

// Record the current scroll position when navigating away from this page
// (to a court, home, etc.) so a soft-nav back restores exactly where you left.
function saveScrollPosition() {
  sessionStorage.setItem("courts_scroll", String(window.scrollY));
}

// Restore scroll before the browser paints (avoids a visible jump). Falls
// back to useEffect during SSR where useLayoutEffect is a no-op.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function getDistanceMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function CourtsPage() {
  const [courts, setCourts] = useState<Court[]>(courtsCache ?? []);
  const [loading, setLoading] = useState(courtsCache === null);
  // A search from the home page arrives as ?q=; otherwise restore the last one.
  const [search, setSearch] = useState(() => {
    if (typeof window === "undefined") return "";
    const q = new URLSearchParams(window.location.search).get("q");
    return q !== null ? q : sessionStorage.getItem("courts_search") || "";
  });
  const [shown, setShown] = useState(shownCache);
  const didRestoreScroll = useRef(false);
  // True only when the list was already cached at mount — i.e. we soft-
  // navigated back from a details page. On a fresh load/refresh the module
  // cache is empty, so we skip restore and start at the top.
  const cameFromSoftNav = useRef(courtsCache !== null);

  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  }>(NYC);
  // Where the list starts and what the "x" goes back to: the visitor's city
  // from their IP address (/api/geo), or NYC when that is unknown.
  const [base, setBase] = useState(NYC);
  // Set once the visitor picks a place themselves (GPS or a typed address),
  // so a late IP answer never overrides their choice.
  const chose = useRef(false);
  const [hasGeoPermission, setHasGeoPermission] = useState(false);
  const [customAddress, setCustomAddress] = useState("");
  const [showAddressInput, setShowAddressInput] = useState(false);
  const [locationLabel, setLocationLabel] = useState("NYC");
  const [geocoding, setGeocoding] = useState(false);
  const addressInputRef = useRef<HTMLInputElement>(null);

  // Starting location. The page no longer asks for GPS on load (a prompt
  // before the visitor has done anything gets declined by reflex): it starts
  // from the IP city, and asks for GPS only on a tap of "use my location".
  // Someone who already allowed location on an earlier visit gets GPS straight
  // away, since that needs no prompt.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/geo")
      .then((r) => (r.status === 200 ? r.json() : null))
      .then((g: { lat: number; lng: number; city: string } | null) => {
        if (cancelled || !g) return;
        setBase({ lat: g.lat, lng: g.lng, label: g.city });
        if (chose.current) return;
        setUserLocation({ lat: g.lat, lng: g.lng });
        setLocationLabel(g.city);
      })
      .catch(() => {
        // Keep the NYC default
      });
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((p) => {
        if (!cancelled && p.state === "granted") useMyLocation();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // Runs once on mount; useMyLocation only touches state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function fetchCourts() {
      // Server-side read via /api/courts (see that route) — the browser no
      // longer queries Firestore directly, so `courts` doesn't need to be
      // world-readable.
      const res = await fetch("/api/courts");
      if (!res.ok) throw new Error(`courts fetch failed: ${res.status}`);
      const data = (await res.json()) as Court[];
      courtsCache = data;
      setCourts(data);
      setLoading(false);
    }
    fetchCourts();
  }, []);

  // Restore scroll position when returning from a court details page.
  // With the cached list, the full-height list is already in the DOM on
  // mount, so restoring in a layout effect (pre-paint) shows the page
  // already at the right spot — no visible scroll or jump.
  useIsomorphicLayoutEffect(() => {
    if (loading || didRestoreScroll.current) return;
    didRestoreScroll.current = true;
    if (!cameFromSoftNav.current) return; // fresh load/refresh → stay at top
    const saved = sessionStorage.getItem("courts_scroll");
    if (!saved) return;
    const y = parseInt(saved, 10);
    // Defer to rAF so this runs *after* Next.js's router scroll reset (which
    // otherwise snaps us back to the top on back-navigation), but still
    // before the browser paints. behavior:"instant" overrides the global
    // `scroll-behavior: smooth`, so there's no animation.
    requestAnimationFrame(() =>
      window.scrollTo({ top: y, behavior: "instant" })
    );
  }, [loading]);

  useEffect(() => {
    sessionStorage.setItem("courts_search", search);
  }, [search]);

  useEffect(() => {
    if (showAddressInput && addressInputRef.current) {
      addressInputRef.current.focus();
    }
  }, [showAddressInput]);

  // Address search runs on Google Places (lib/google-maps). Its script loads
  // the first time someone types here, never with the page.
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  function onAddressChange(value: string) {
    setCustomAddress(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSuggestions(await suggestPlaces(value).catch(() => []));
    }, 300);
  }

  async function selectSuggestion(suggestion: PlaceSuggestion) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSuggestions([]);
    setGeocoding(true);
    try {
      const at = await placeLocation(suggestion).catch(() => null);
      if (!at) return;
      chose.current = true;
      setUserLocation(at);
      setLocationLabel(suggestion.text.split(",").slice(0, 2).join(",").trim());
      setShowAddressInput(false);
      setCustomAddress("");
    } finally {
      setGeocoding(false);
    }
  }

  // Enter or Go without picking from the list: take the best match.
  async function geocodeAddress(address: string) {
    setGeocoding(true);
    const first = (await suggestPlaces(address).catch(() => []))[0];
    if (first) await selectSuggestion(first);
    else setGeocoding(false);
  }

  function useMyLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        chose.current = true;
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setHasGeoPermission(true);
        setLocationLabel("Your Location");
        setShowAddressInput(false);
      });
    }
  }

  const filtered = useMemo(() => {
    let result = courts;

    if (search) {
      const q = search.toLowerCase();
      // Name, address and the full state name (from the address tail), so
      // "texas" / "new jersey" match like "tx" / "nj" do. 2026-10-05.
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q) ||
          stateNameFor(c.address).toLowerCase().includes(q)
      );
    }

    result = [...result].sort((a, b) => {
      const distA = getDistanceMiles(
        userLocation.lat, userLocation.lng, a.latitude, a.longitude
      );
      const distB = getDistanceMiles(
        userLocation.lat, userLocation.lng, b.latitude, b.longitude
      );
      return distA - distB;
    });

    return result;
  }, [courts, search, userLocation]);

  return (
    <div className="bg-paper">
    <PhotoHero current="courts" src="/site/hero-courts.jpg" alt="An empty gym with a hoop on the far wall" position="object-[50%_35%]" scrim="bg-black/35" compact onNavigate={saveScrollPosition}>
      <h1 className={heroH1}>Find your court</h1>
      <div className="mt-6 flex h-14 w-full max-w-[640px] items-center gap-3 rounded-full bg-white px-5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)]">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="shrink-0 text-text-secondary" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" />
          <path d="M13.5 13.5L17 17" />
        </svg>
        <input
          type="search"
          aria-label="Search for a court"
          placeholder="Search for a court"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent text-left text-[16px] text-ink outline-none placeholder:text-text-secondary"
        />
      </div>
    </PhotoHero>
    <main className="mx-auto min-h-screen max-w-[880px] px-5 py-8 sm:px-8 lg:py-10">
      {/* Get the app: the list has names and addresses; the app has the rest.
          Sits above the list header so the header stays attached to the
          list it controls (Avi, 2026-11-26). */}
      <GetAppCta className="mb-10 sm:mb-12" />

      {/* The list's one header. It names what the list is ("Courts near
          NYC") and is also the control for it: the place is the part you tap
          to change it. Before 2026-11-27 a small "Results for: NYC" line and
          a separate "Courts near NYC" heading said the same thing twice.
          Tapping the place brings up "Use my location" beside it and the
          address box below it; the row's right side belongs to the other way
          in: by area. */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="flex flex-wrap items-baseline gap-x-2 text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[32px]">
            {search.trim() && !loading ? (
              `${filtered.length} ${filtered.length === 1 ? "court" : "courts"} found`
            ) : (
              <>
                Courts near
                <button
                  type="button"
                  aria-expanded={showAddressInput}
                  onClick={() => setShowAddressInput(!showAddressInput)}
                  className="inline-flex items-baseline gap-1.5 rounded text-left font-bold underline decoration-teal decoration-[3px] underline-offset-[6px] hover:decoration-teal-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-dark"
                >
                  {locationLabel === "Your Location" ? "you" : locationLabel}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="translate-y-[-2px] self-center" aria-hidden="true"><path d="M3 5l4 4 4-4" /></svg>
                  <span className="sr-only">Change location</span>
                </button>
                {locationLabel !== base.label && locationLabel !== "Your Location" && (
                  <button
                    type="button"
                    aria-label="Clear location"
                    onClick={() => {
                      setShowAddressInput(false);
                      setCustomAddress("");
                      if (hasGeoPermission) {
                        useMyLocation();
                      } else {
                        setUserLocation({ lat: base.lat, lng: base.lng });
                        setLocationLabel(base.label);
                      }
                    }}
                    className="flex h-11 w-11 items-center justify-center self-center rounded-full text-[20px] font-normal leading-none text-text-secondary hover:bg-black/[0.05] hover:text-ink focus-visible:outline-2 focus-visible:outline-teal-dark"
                  >
                    &times;
                  </button>
                )}
              </>
            )}
          </h2>
          {/* Appears beside the place only once it has been tapped, along
              with the address box below. */}
          {showAddressInput && locationLabel !== "Your Location" && (
            <button
              type="button"
              onClick={useMyLocation}
              className="inline-flex items-center gap-1 rounded-full border border-line-warm bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>
              Use my location
            </button>
          )}
        </div>
        <Link href="/basketball-courts" onClick={saveScrollPosition} className="rounded text-[15px] font-bold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
          Browse by area
        </Link>
      </div>

      {/* Address Input */}
      {showAddressInput && (
        <div className="relative mb-6 max-w-[440px]">
          <div className="flex gap-2">
            <input
              ref={addressInputRef}
              type="text"
              aria-label="Address"
              placeholder="Enter an address..."
              value={customAddress}
              onChange={(e) => onAddressChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && customAddress.trim()) {
                  setSuggestions([]);
                  geocodeAddress(customAddress.trim());
                }
              }}
              className="h-11 min-w-0 flex-1 rounded-control border border-line-warm bg-white px-4 text-[16px] text-text-primary placeholder:text-text-secondary outline-none focus:border-ink"
            />
            <button
              onClick={() => {
                if (customAddress.trim()) {
                  setSuggestions([]);
                  geocodeAddress(customAddress.trim());
                }
              }}
              disabled={geocoding}
              className="h-11 rounded-control bg-ink px-5 text-[15px] font-bold text-white hover:bg-black disabled:opacity-50"
            >
              {geocoding ? "..." : "Go"}
            </button>
          </div>
          {suggestions.length > 0 && (
            <div className="absolute z-10 mt-1 w-full rounded-control border border-line-warm bg-white shadow-lg">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  // mousedown keeps the box focused; the click (mouse or keyboard) picks
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectSuggestion(s)}
                  className="w-full px-4 py-3 text-left text-sm text-text-primary hover:bg-surface-variant first:rounded-t-xl last:rounded-b-xl"
                >
                  {s.text}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Court List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-20 text-center text-text-secondary">No courts found.</p>
      ) : (
        <>
          {/* The nearest few, as a plain list. More only when asked for. */}
          <ul className="divide-y divide-line-warm border-y border-line-warm">
            {filtered.slice(0, shown).map((court) => (
              <li key={court.id}>
                <CourtCard court={court} userLocation={userLocation} />
              </li>
            ))}
          </ul>
          {filtered.length > shown && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => { shownCache = shown + PAGE; setShown(shown + PAGE); }}
                className="h-12 rounded-control border border-line-warm bg-white px-6 text-[16px] font-bold text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
              >
                Show more courts
              </button>
            </div>
          )}
        </>
      )}
    </main>
    <Footer />
    </div>
  );
}

function CourtCard({
  court,
  userLocation,
}: {
  court: Court;
  userLocation: { lat: number; lng: number };
}) {
  const distance = getDistanceMiles(
    userLocation.lat,
    userLocation.lng,
    court.latitude,
    court.longitude
  );

  return (
    <Link
      href={courtPath(court)}
      onClick={saveScrollPosition}
      className="group flex gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
    >
      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <h3 className="truncate text-[17px] font-bold text-ink underline-offset-4 decoration-2 decoration-teal group-hover:underline">{court.name}</h3>
        <p className="truncate text-sm text-text-secondary">{court.address}</p>
      </div>

      {/* Distance */}
      <div className="flex flex-shrink-0 items-center">
        <span className="text-sm font-medium text-ink">
          {distance < 0.1
            ? `${Math.round(distance * 5280)} ft`
            : `${distance.toFixed(1)} mi`}
        </span>
      </div>
    </Link>
  );
}
