// The one place Google Maps is loaded from. Used by the pin map in the
// listing walkthrough and the address search on /courts. (The court page map
// is a plain Google embed and needs no script; see components/site/CourtMap.)
//
// The key is a browser key: it is visible to anyone, so it is locked in the
// Google Cloud console to this site's addresses and to three services only
// (Maps Embed, Maps JavaScript, Places). Nothing here loads until a screen
// actually needs a map, so it never slows a page's first paint.

export const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";

// Google's script has no bundled types here; the handful of calls below are
// the whole surface this site uses.
/* eslint-disable @typescript-eslint/no-explicit-any */
type G = any;

let pending: Promise<G> | null = null;

export function loadGoogleMaps(): Promise<G> {
  if (typeof window === "undefined" || !MAPS_KEY) return Promise.reject(new Error("maps unavailable"));
  if (pending) return pending;
  pending = new Promise<G>((resolve, reject) => {
    const w = window as any;
    if (w.google?.maps?.importLibrary) return resolve(w.google.maps);
    w.__goatsMapsReady = () => resolve(w.google.maps);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY)}&v=weekly&loading=async&callback=__goatsMapsReady`;
    s.async = true;
    s.onerror = () => {
      pending = null; // let a later screen try again
      reject(new Error("maps failed to load"));
    };
    document.head.appendChild(s);
  });
  return pending;
}

// Address search: suggestions as the person types, then the picked place's
// coordinates. One "session" covers the typing plus the pick, which is how
// Google bills it, so the token is renewed after every pick.
export type PlaceSuggestion = { text: string; ref: G };

let session: G = null;

export async function suggestPlaces(input: string): Promise<PlaceSuggestion[]> {
  const maps = await loadGoogleMaps();
  const { AutocompleteSuggestion, AutocompleteSessionToken } = await maps.importLibrary("places");
  session ??= new AutocompleteSessionToken();
  const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input,
    sessionToken: session,
    includedRegionCodes: ["us"],
  });
  return (suggestions as G[])
    .filter((s) => s.placePrediction)
    .slice(0, 5)
    .map((s) => ({ text: s.placePrediction.text.toString() as string, ref: s.placePrediction }));
}

export async function placeLocation(s: PlaceSuggestion): Promise<{ lat: number; lng: number } | null> {
  const place = s.ref.toPlace();
  await place.fetchFields({ fields: ["location"] });
  session = null;
  return place.location ? { lat: place.location.lat(), lng: place.location.lng() } : null;
}
