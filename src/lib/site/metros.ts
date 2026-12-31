// The "browse by area" page groups every court into a handful of big areas
// instead of listing each town (hundreds of them hold a single court).
// (Avi, 2026-11-26.)
//
// A court belongs to the nearest area centre within AREA_RADIUS_MILES. An area
// needs AREA_MIN_COURTS courts to get its own tile; courts in smaller areas,
// and courts near no centre, go to "Other areas", listed by state. Nothing is
// stored on the court: adding a centre here regroups the whole site.
//
// `photo` is the app's own photo of one court in that area, saved into
// public/site/courts. The first four were already on the home page; the rest
// are Avi's own picks (2026-11-26; court named beside each). "Other areas"
// uses OTHER_PHOTO. An area without a photo shows a plain dark tile. DRAFT copy: the area names and AREA_TXT.

import { Court } from "@/lib/types";

export const AREA_RADIUS_MILES = 40;
export const AREA_MIN_COURTS = 10;
export const OTHER_SLUG = "other-areas";
export const OTHER_PHOTO = "/site/courts/tom-lee-park.jpg"; // Tom Lee Park, Memphis (already on the home page)

export type Area = { slug: string; name: string; lat: number; lng: number; photo?: string; focus?: string };

export const AREAS: readonly Area[] = [
  { slug: "new-york-city", name: "New York City", lat: 40.7128, lng: -74.006, photo: "/site/courts/the-cage.jpg" }, // The Cage
  { slug: "los-angeles", name: "Los Angeles", lat: 34.0522, lng: -118.2437, photo: "/site/courts/venice-beach.jpg" }, // Venice Beach
  { slug: "jersey-shore", name: "Jersey Shore", lat: 40.0, lng: -74.2, photo: "/site/courts/ocean-road-park.jpg" },
  { slug: "bay-area", name: "Bay Area", lat: 37.6, lng: -122.2, photo: "/site/courts/holly-park.jpg" },
  { slug: "south-florida", name: "South Florida", lat: 26.0, lng: -80.2, photo: "/site/courts/flamingo-park.jpg" }, // Flamingo Park
  { slug: "portland", name: "Portland", lat: 45.5152, lng: -122.6784, photo: "/site/courts/dairy-creek-park.jpg" }, // Dairy Creek Park
  { slug: "dallas-fort-worth", name: "Dallas-Fort Worth", lat: 32.85, lng: -97.0, photo: "/site/courts/24-hour-fitness-fort-worth-western-center.jpg" }, // 24 Hour Fitness Fort Worth Western Center
  { slug: "phoenix", name: "Phoenix", lat: 33.4484, lng: -112.074, photo: "/site/courts/desert-mountain-park.jpg" }, // Desert Mountain Park
  { slug: "houston", name: "Houston", lat: 29.7604, lng: -95.3698, photo: "/site/courts/la-fitness-houston-gessner.jpg" }, // LA Fitness Houston - Gessner
  { slug: "philadelphia", name: "Philadelphia", lat: 39.9526, lng: -75.1652, photo: "/site/courts/douglass-park.jpg" }, // Douglass Park
  { slug: "orlando", name: "Orlando", lat: 28.5383, lng: -81.3792, photo: "/site/courts/blanton-park.jpg" }, // Blanton Park
  { slug: "seattle", name: "Seattle", lat: 47.6062, lng: -122.3321, photo: "/site/courts/24-hour-fitness-tacoma.jpg" }, // 24 Hour Fitness Tacoma
  { slug: "atlanta", name: "Atlanta", lat: 33.749, lng: -84.388, photo: "/site/courts/piedmont-park.jpg" }, // Piedmont Park
  { slug: "san-diego", name: "San Diego", lat: 32.7157, lng: -117.1611, photo: "/site/courts/robb-field.jpg" }, // Robb Field
  { slug: "washington-dc", name: "Washington, D.C.", lat: 38.9072, lng: -77.0369, photo: "/site/courts/lake-waterford-park.jpg" }, // Lake Waterford Park
  { slug: "denver", name: "Denver", lat: 39.7392, lng: -104.9903, photo: "/site/courts/highland-hollows-park.jpg" }, // Highland Hollows Park
  { slug: "boston", name: "Boston", lat: 42.3601, lng: -71.0589, photo: "/site/courts/arthur-boyson-park.jpg" }, // Arthur Boyson Park
  { slug: "chicago", name: "Chicago", lat: 41.8781, lng: -87.6298, photo: "/site/courts/horner-park.jpg" }, // Horner Park
  { slug: "detroit", name: "Detroit", lat: 42.3314, lng: -83.0458, photo: "/site/courts/ralph-c-wilson-park-w-d-sport-house.jpg" }, // Ralph C. Wilson Park (W.D. Sport House)
  { slug: "tampa-bay", name: "Tampa Bay", lat: 27.95, lng: -82.46, photo: "/site/courts/lurie-park.jpg" }, // Lurie Park
  { slug: "sacramento", name: "Sacramento", lat: 38.5816, lng: -121.4944, photo: "/site/courts/24-hour-fitness-downtown-sacramento.jpg" }, // 24 Hour Fitness Downtown Sacramento
  { slug: "austin", name: "Austin", lat: 30.2672, lng: -97.7431, photo: "/site/courts/cat-hollow-park.jpg" }, // Cat Hollow Park
  { slug: "san-antonio", name: "San Antonio", lat: 29.4241, lng: -98.4936 },
  { slug: "minneapolis", name: "Minneapolis", lat: 44.9778, lng: -93.265, photo: "/site/courts/phelps-field-park.jpg" }, // Phelps Field Park
  { slug: "raleigh-durham", name: "Raleigh-Durham", lat: 35.85, lng: -78.75, photo: "/site/courts/roberts-park.jpg" }, // Roberts Park
  { slug: "charlotte", name: "Charlotte", lat: 35.2271, lng: -80.8431 },
  { slug: "las-vegas", name: "Las Vegas", lat: 36.1699, lng: -115.1398 },
  { slug: "des-moines", name: "Des Moines", lat: 41.5868, lng: -93.625, photo: "/site/courts/columbus-park.jpg" }, // Columbus Park
  { slug: "st-louis", name: "St. Louis", lat: 38.627, lng: -90.1994, photo: "/site/courts/tower-grove-park.jpg" }, // Tower Grove Park
  { slug: "indianapolis", name: "Indianapolis", lat: 39.7684, lng: -86.1581, photo: "/site/courts/john-ed-park.jpg" }, // John Ed Park
  { slug: "jacksonville", name: "Jacksonville", lat: 30.3322, lng: -81.6557 },
  { slug: "nashville", name: "Nashville", lat: 36.1627, lng: -86.7816 },
  { slug: "memphis", name: "Memphis", lat: 35.1495, lng: -90.049 },
  { slug: "louisville", name: "Louisville", lat: 38.2527, lng: -85.7585 },
  { slug: "salt-lake-city", name: "Salt Lake City", lat: 40.7608, lng: -111.891, photo: "/site/courts/liberty-park.jpg" }, // Liberty Park
];

export const AREA_TXT = {
  indexTitle: "Browse courts by area",
  other: "Other areas",
  count: (n: number) => `${n} courts`,
  areaTitle: (name: string) => `${name} basketball courts`,
  otherTitle: "Basketball courts in other areas",
  // Search-result description only; the page itself shows just the count.
  areaLead: (title: string, n: number) => `${title}: ${n} places to play pickup. Get the full court info in the G.O.A.T.S app.`,
  allAreas: "All areas",
  more: "More courts",
};

export type AreaGroup = { area: Area; courts: Court[] };

function miles(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = Math.PI / 180;
  const x = Math.sin(((bLat - aLat) * r) / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(((bLng - aLng) * r) / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

// Every court lands in exactly one place: an area with a tile, or `other`.
// Areas come back biggest first.
export function groupByArea(courts: Court[]): { areas: AreaGroup[]; other: Court[] } {
  const by = new Map<string, Court[]>();
  const other: Court[] = [];
  for (const c of courts) {
    let best: Area | null = null;
    let bestMiles = AREA_RADIUS_MILES;
    if (c.latitude && c.longitude) {
      for (const a of AREAS) {
        const d = miles(c.latitude, c.longitude, a.lat, a.lng);
        if (d <= bestMiles) {
          best = a;
          bestMiles = d;
        }
      }
    }
    if (!best) other.push(c);
    else by.set(best.slug, [...(by.get(best.slug) ?? []), c]);
  }
  const areas: AreaGroup[] = [];
  for (const a of AREAS) {
    const list = by.get(a.slug) ?? [];
    if (list.length >= AREA_MIN_COURTS) areas.push({ area: a, courts: list });
    else other.push(...list);
  }
  areas.sort((x, y) => y.courts.length - x.courts.length || x.area.name.localeCompare(y.area.name));
  return { areas, other };
}

// The area page a court is listed on (its own area, or "Other areas"), for
// the court page's search-engine breadcrumb. Null for a court not in the list.
export function areaFor(court: Pick<Court, "id">, courts: Court[]): { slug: string; name: string } | null {
  const { areas, other } = groupByArea(courts);
  const g = areas.find((x) => x.courts.some((c) => c.id === court.id));
  if (g) return { slug: g.area.slug, name: g.area.name };
  return other.some((c) => c.id === court.id) ? { slug: OTHER_SLUG, name: AREA_TXT.other } : null;
}

// "City, ST" for a court, for the headings inside an area page. From the
// stored city when there is one, else the end of the address.
export function cityOf(c: Court): { city: string; state: string } {
  if (c.geoCity && c.geoState) return { city: c.geoCity, state: c.geoState };
  const parts = String(c.address ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (/^(usa|united states)$/i.test(parts[parts.length - 1] ?? "")) parts.pop();
  const state = /^([A-Z]{2})\b/.exec(parts[parts.length - 1] ?? "")?.[1] ?? "";
  return { city: parts.length >= 3 ? parts[parts.length - 2] : "", state };
}

// Courts split under headings, biggest group first, courts by name. Only a
// town (or state) with SECTION_MIN_COURTS or more gets its own heading; the
// rest share one list at the end, so a page is never a run of big headings
// over one or two courts each (Avi, 2026-11-27). When nothing is big enough
// the page is one list with no heading (title "").
export const SECTION_MIN_COURTS = 8;

// `town` is the town page's address, when the heading is a town that has one.
export type Section = { title: string; courts: Court[]; town?: string };

export function sections(courts: Court[], by: "city" | "state"): Section[] {
  const map = new Map<string, Court[]>();
  for (const c of courts) {
    const { city, state } = cityOf(c);
    const title = by === "state" ? state || "" : city && state ? `${city}, ${state}` : "";
    map.set(title, [...(map.get(title) ?? []), c]);
  }
  const byName = (list: Court[]) => [...list].sort((a, b) => a.name.localeCompare(b.name));
  const big: Section[] = [];
  const rest: Court[] = [];
  for (const [title, list] of map) {
    if (title && list.length >= SECTION_MIN_COURTS) {
      // An area with the same address as the town ("washington-dc") is the
      // page already open, so its heading is not a link.
      const slug = by === "city" ? list.find((c) => c.locationSlug)?.locationSlug : undefined;
      big.push({ title, courts: byName(list), town: AREAS.some((a) => a.slug === slug) ? undefined : slug });
    }
    else rest.push(...list);
  }
  big.sort((a, b) => b.courts.length - a.courts.length || a.title.localeCompare(b.title));
  if (rest.length) big.push({ title: big.length ? AREA_TXT.more : "", courts: byName(rest) });
  return big;
}
