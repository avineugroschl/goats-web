"use client";

import { PhotoHero, heroH1 } from "@/components/site/PhotoHero";
import Footer from "@/components/Footer";
import { useEffect, useLayoutEffect, useState, useMemo, useRef } from "react";
import { stateNameFor } from "@/lib/us-states";
import { Court } from "@/lib/types";
import { courtPath } from "@/lib/slug";
import Link from "next/link";
import GetAppCta from "@/components/GetAppCta";

const NYC = { lat: 40.7128, lng: -73.9060 };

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
  const [hasGeoPermission, setHasGeoPermission] = useState(false);
  const [customAddress, setCustomAddress] = useState("");
  const [showAddressInput, setShowAddressInput] = useState(false);
  const [locationLabel, setLocationLabel] = useState("NYC");
  const [geocoding, setGeocoding] = useState(false);
  const addressInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setHasGeoPermission(true);
          setLocationLabel("Your Location");
        },
        () => {
          // Denied — keep NYC default
        }
      );
    }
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

  const [suggestions, setSuggestions] = useState<
    { display_name: string; lat: string; lon: string }[]
  >([]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  function onAddressChange(value: string) {
    setCustomAddress(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&limit=5&countrycodes=us`,
          { headers: { "User-Agent": "GoatsApp-Web" } }
        );
        const data = await res.json();
        setSuggestions(data);
      } catch {
        setSuggestions([]);
      }
    }, 300);
  }

  function selectSuggestion(suggestion: {
    display_name: string;
    lat: string;
    lon: string;
  }) {
    const shortName =
      suggestion.display_name.split(",").slice(0, 2).join(",").trim();
    setUserLocation({
      lat: parseFloat(suggestion.lat),
      lng: parseFloat(suggestion.lon),
    });
    setLocationLabel(shortName);
    setShowAddressInput(false);
    setCustomAddress("");
    setSuggestions([]);
  }

  async function geocodeAddress(address: string) {
    setGeocoding(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&countrycodes=us`,
        { headers: { "User-Agent": "GoatsApp-Web" } }
      );
      const data = await res.json();
      if (data.length > 0) {
        const shortName =
          data[0].display_name.split(",").slice(0, 2).join(",").trim();
        setUserLocation({
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        });
        setLocationLabel(shortName);
        setShowAddressInput(false);
        setCustomAddress("");
        setSuggestions([]);
      }
    } finally {
      setGeocoding(false);
    }
  }

  function useMyLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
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
      <h1 className={heroH1}>Basketball courts</h1>
      <div className="mt-6 flex h-14 w-full max-w-[640px] items-center gap-3 rounded-full bg-white px-5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)]">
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
      {/* Location */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-secondary">Results for:</span>
          <button
            onClick={() => setShowAddressInput(!showAddressInput)}
            className="text-sm font-semibold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal"
          >
            {locationLabel}
          </button>
          {locationLabel !== "Your Location" && hasGeoPermission && (
            <button
              onClick={useMyLocation}
              className="text-xs text-text-secondary hover:text-ink"
            >
              (use my location)
            </button>
          )}
          {locationLabel !== "NYC" && locationLabel !== "Your Location" && (
            <button
              onClick={() => {
                setShowAddressInput(false);
                setCustomAddress("");
                if (hasGeoPermission) {
                  useMyLocation();
                } else {
                  setUserLocation(NYC);
                  setLocationLabel("NYC");
                }
              }}
              className="text-xs text-text-secondary hover:text-ink"
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {/* Address Input */}
      {showAddressInput && (
        <div className="relative mb-6">
          <div className="flex gap-2">
            <input
              ref={addressInputRef}
              type="text"
              placeholder="Enter an address..."
              value={customAddress}
              onChange={(e) => onAddressChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && customAddress.trim()) {
                  setSuggestions([]);
                  geocodeAddress(customAddress.trim());
                }
              }}
              className="flex-1 rounded-control border border-line-warm bg-white px-4 py-2 text-sm text-text-primary placeholder:text-text-secondary outline-none focus:border-ink"
            />
            <button
              onClick={() => {
                if (customAddress.trim()) {
                  setSuggestions([]);
                  geocodeAddress(customAddress.trim());
                }
              }}
              disabled={geocoding}
              className="rounded-control bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-black disabled:opacity-50"
            >
              {geocoding ? "..." : "Go"}
            </button>
          </div>
          {suggestions.length > 0 && (
            <div className="absolute z-10 mt-1 w-full rounded-control border border-line-warm bg-white shadow-lg">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectSuggestion(s);
                  }}
                  className="w-full px-4 py-3 text-left text-sm text-text-primary hover:bg-surface-variant first:rounded-t-xl last:rounded-b-xl"
                >
                  {s.display_name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Get the app: the list has names and addresses; the app has the rest. */}
      <GetAppCta className="mb-6" />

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
          <h2 className="mb-1 text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-ink sm:text-[26px]">
            {search.trim() ? `${filtered.length} ${filtered.length === 1 ? "court" : "courts"} found` : `Courts near ${locationLabel === "Your Location" ? "you" : locationLabel}`}
          </h2>
          <ul className="divide-y divide-line-warm border-b border-line-warm">
            {filtered.slice(0, shown).map((court) => (
              <li key={court.id}>
                <CourtCard court={court} userLocation={userLocation} />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {filtered.length > shown ? (
              <button
                type="button"
                onClick={() => { shownCache = shown + PAGE; setShown(shown + PAGE); }}
                className="h-12 rounded-control border border-line-warm bg-white px-6 text-[16px] font-bold text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
              >
                Show more courts
              </button>
            ) : <span />}
            <Link href="/basketball-courts" onClick={saveScrollPosition} className="self-start rounded text-[16px] font-bold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal sm:self-auto">
              Browse courts by city
            </Link>
          </div>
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
