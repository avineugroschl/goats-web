import { NextResponse } from "next/server";

// Rough visitor location for the /courts page's starting sort, taken from the
// headers Vercel adds to every request (worked out from the IP address, city
// level). Nothing is stored. Off Vercel (local dev) the headers are missing
// and this answers 204, so the page keeps its NYC default.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const h = req.headers;
  const lat = Number(h.get("x-vercel-ip-latitude"));
  const lng = Number(h.get("x-vercel-ip-longitude"));
  const rawCity = h.get("x-vercel-ip-city");
  // The courts are all in the US, and so is the page's address search.
  const inUS = h.get("x-vercel-ip-country") === "US";
  if (!inUS || !rawCity || !Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) {
    return new NextResponse(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
  }
  let city = rawCity;
  try {
    city = decodeURIComponent(rawCity); // Vercel percent-encodes the name
  } catch {}
  return NextResponse.json({ lat, lng, city }, { headers: { "Cache-Control": "private, no-store" } });
}
