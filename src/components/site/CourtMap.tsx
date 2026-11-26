"use client";

// A small map with one pin, for a court page. The location is already public
// (the address and the Open in Maps link); this just shows it.

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export function CourtMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let gone = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (gone || !box.current) return;
      map = L.map(box.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: false, dragging: !L.Browser.mobile }).setView([lat, lng], 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map);
      const icon = L.divIcon({
        className: "",
        html: '<span style="display:block;width:22px;height:22px;border-radius:9999px;background:#1A1A1A;border:4px solid #3ECFB2;box-shadow:0 2px 8px rgba(0,0,0,.35)"></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker([lat, lng], { icon, keyboard: false, title: label }).addTo(map);
    })();
    return () => {
      gone = true;
      map?.remove();
    };
  }, [lat, lng, label]);

  return <div ref={box} role="img" aria-label={`Map showing ${label}`} className="relative z-0 h-[260px] w-full overflow-hidden rounded-card bg-surface-variant sm:h-[340px]" />;
}
