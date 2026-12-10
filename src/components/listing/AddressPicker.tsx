"use client";

// Address field for the walkthrough: type, pick from the lookup, then nudge a
// pin on a map. The lookup runs on the server (that Google key never reaches
// the browser); the map is Google's satellite view, loaded through
// lib/google-maps with the site's browser key.

import { useEffect, useRef, useState } from "react";
import { TXT } from "@/lib/listings/config";
import { NearbyCourt, resolveAddress, suggestAddress } from "@/lib/listings/status";
import { loadGoogleMaps } from "@/lib/google-maps";
import { Button, Field, inputClass } from "./ui";

const T = TXT.where;

type Props = {
  address: string;
  lat: number | null;
  lng: number | null;
  error?: string;
  skipNearby?: boolean; // editing a court already in the app: it would only find itself
  inputClassName?: string; // the dashboard's plainer form passes its own box style
  between?: React.ReactNode; // shown under the address box, above the map (the latitude / longitude boxes)
  onChange: (v: { address: string; lat: number | null; lng: number | null }) => void;
};

export function AddressPicker({ address, lat, lng, error, skipNearby = false, inputClassName = inputClass, between, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<{ placeId: string; text: string }[]>([]);
  const [searched, setSearched] = useState(false);
  const [nearby, setNearby] = useState<NearbyCourt[] | null>(null); // awaiting "is it one of these?"
  // "Yes, it is already listed": the courts it could be, each with a claim link.
  const [already, setAlready] = useState<NearbyCourt[] | null>(null);
  const token = useRef(Math.random().toString(36).slice(2) + Date.now().toString(36));
  const typed = useRef(false);

  // Lookup as they type, after a short pause. Only for text the person typed,
  // never for an address we just filled in.
  useEffect(() => {
    if (!typed.current || address.trim().length < 4) {
      setList([]);
      return;
    }
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const r = await suggestAddress({ input: address, token: token.current });
        setList(r.suggestions);
        setOpen(true);
        setSearched(true);
      } catch {
        setList([]);
      } finally {
        setBusy(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [address]);

  async function pick(placeId: string) {
    setOpen(false);
    setBusy(true);
    try {
      const r = await resolveAddress({ placeId, token: token.current });
      typed.current = false;
      if (r.nearby.length && !skipNearby) {
        setNearby(r.nearby);
        setPending({ address: r.address, lat: r.lat, lng: r.lng });
      } else {
        onChange({ address: r.address, lat: r.lat, lng: r.lng });
      }
    } catch {
      setSearched(true);
      setList([]);
      setOpen(true);
    } finally {
      setBusy(false);
    }
  }

  const [pending, setPending] = useState<{ address: string; lat: number; lng: number } | null>(null);

  if (nearby && pending) {
    return (
      <div className="pb-5">
        <p className="text-[17px] font-bold text-ink">{T.nearbyTitle}</p>
        <p className="mt-1 text-[14px] text-text-secondary">{T.nearbyLead}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {nearby.map((c) => (
            <li key={c.id} className="rounded-control border border-line px-3.5 py-2.5">
              <p className="text-[15px] font-medium text-ink">{c.name}</p>
              <p className="text-[13px] text-text-secondary">{T.away(c.meters)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-2">
          <Button
            onClick={() => {
              onChange(pending);
              setNearby(null);
              setPending(null);
            }}
          >
            {T.nearbyNo}
          </Button>
          <Button
            variant="quiet"
            onClick={() => {
              typed.current = false;
              onChange({ address: "", lat: null, lng: null });
              setAlready(nearby);
              setNearby(null);
              setPending(null);
            }}
          >
            {T.nearbyYes}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Field label={T.address} required error={error}>
        {(id) => (
          <div className="relative">
            <input
              id={id}
              className={inputClassName}
              value={address}
              placeholder={T.addressPh}
              autoComplete="off"
              role="combobox"
              aria-expanded={open}
              aria-controls={`${id}-list`}
              onChange={(e) => {
                typed.current = true;
                setAlready(null);
                // Typing again means the old pin no longer matches the text.
                onChange({ address: e.target.value, lat: null, lng: null });
              }}
              onFocus={() => list.length > 0 && setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
            />
            {open && (list.length > 0 || (searched && !busy)) && (
              <ul id={`${id}-list`} role="listbox" className="absolute left-0 right-0 top-[52px] z-[1100] overflow-hidden rounded-control border border-line bg-white shadow-[0_8px_24px_rgba(26,26,26,0.12)]">
                {list.length === 0 && <li className="px-3.5 py-3 text-[14px] text-text-secondary">{T.noMatch}</li>}
                {list.map((s) => (
                  <li key={s.placeId} role="option" aria-selected="false">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(s.placeId)}
                      className="block w-full px-3.5 py-3 text-left text-[15px] text-ink hover:bg-bg focus-visible:bg-bg focus-visible:outline-none"
                    >
                      {s.text}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Field>
      {already && (
        // A court already on G.O.A.T.S is claimed, not listed (free, its own
        // flow). Offered here because this is where an owner finds out.
        <div className="-mt-2 mb-5 rounded-control bg-paper px-4 py-3 text-[14px] leading-[1.5] text-ink">
          <p>{T.already}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {already.map((c) => (
              <li key={c.id}>
                <a href={`/claim/${c.id}`} className="font-bold underline underline-offset-2 hover:decoration-teal">{T.claimIt(c.name)}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {between}
      {/* The map appears once there is a pin to move: an empty map box before
          an address is picked was dead space (2026-11-28). */}
      {lat !== null && lng !== null ? (
        <PinMap lat={lat} lng={lng} onMove={(a, b) => onChange({ address, lat: a, lng: b })} />
      ) : busy ? (
        <p className="text-[14px] text-text-secondary" role="status">{T.searching}</p>
      ) : null}
    </div>
  );
}

function PinMap({ lat, lng, onMove }: { lat: number; lng: number; onMove: (lat: number, lng: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const live = useRef<{ map: any; marker: any } | null>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  // Set when Google's map cannot load (no key on this run, or offline). The
  // address still has its coordinates from the lookup, so the step works.
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const maps = await loadGoogleMaps();
        const [{ Map }, { Marker }] = await Promise.all([maps.importLibrary("maps"), maps.importLibrary("marker")]);
        if (gone || !box.current || live.current) return;
        const at = { lat, lng };
        const map = new Map(box.current, {
          center: at,
          zoom: 19,
          mapTypeId: "hybrid", // satellite with street names, same look as the court page
          tilt: 0,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative", // one finger scrolls the page, two move the map
          clickableIcons: false,
        });
        const marker = new Marker({
          map,
          position: at,
          draggable: true,
          icon: { path: maps.SymbolPath.CIRCLE, scale: 10, fillColor: "#1A1A1A", fillOpacity: 1, strokeColor: "#3ECFB2", strokeWeight: 4 },
        });
        const moved = () => {
          const p = marker.getPosition();
          onMoveRef.current(p.lat(), p.lng());
        };
        marker.addListener("dragend", moved);
        // A tap on the map puts the pin there: easier than a drag on a phone.
        map.addListener("click", (e: { latLng: unknown }) => {
          marker.setPosition(e.latLng);
          moved();
        });
        live.current = { map, marker };
      } catch {
        if (!gone) setFailed(true);
      }
    })();
    return () => {
      gone = true;
      live.current?.marker.setMap(null);
      live.current = null;
    };
    // Built once; later coordinate changes are applied by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A newly picked address moves the pin and the view. A drag already put the
  // marker there, so this is a no-op for it.
  useEffect(() => {
    const l = live.current;
    if (!l) return;
    const p = l.marker.getPosition();
    if (Math.abs(p.lat() - lat) > 1e-7 || Math.abs(p.lng() - lng) > 1e-7) {
      l.marker.setPosition({ lat, lng });
      l.map.setCenter({ lat, lng });
      l.map.setZoom(19);
    }
  }, [lat, lng]);

  if (failed) return null;
  return (
    <div>
      <div ref={box} className="h-56 overflow-hidden rounded-card border border-line" />
      <p className="mt-1.5 text-[13px] text-text-secondary">{T.mapHint}</p>
    </div>
  );
}
