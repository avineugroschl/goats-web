// A satellite view with one pin, for a court page. The location is already
// public (the address and the Open in Maps link); this just shows it.
//
// A plain Google Maps embed: no script on the page, and Google does not
// charge for embeds. Satellite everywhere, so every court page looks the
// same (Avi, 2026-11-26). Without a key (a local run that has none) there is
// simply no map; the address and the Open in Maps link are still there.

import { MAPS_KEY } from "@/lib/google-maps";

export function CourtMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  if (!MAPS_KEY) return null;
  const src = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(MAPS_KEY)}&q=${lat},${lng}&zoom=18&maptype=satellite`;
  return (
    <iframe
      title={`Satellite map showing ${label}`}
      src={src}
      loading="lazy"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="block h-[200px] w-full rounded-card border-0 bg-surface-variant sm:h-[240px]"
    />
  );
}
