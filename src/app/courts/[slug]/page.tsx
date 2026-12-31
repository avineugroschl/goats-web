import { SiteNav } from "@/components/site/SiteNav";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import { permanentRedirect, notFound } from "next/navigation";
import Link from "next/link";
import { Court } from "@/lib/types";
import { courtPath } from "@/lib/slug";
import { CourtMap } from "@/components/site/CourtMap";
import BackButton from "@/components/BackButton";
import { StoreBadges } from "@/components/site/StoreBadges";
import { SITE_TXT } from "@/lib/listings/config";
import { OWN } from "@/lib/owners/config";
import CourtFeedbackButton from "@/components/CourtFeedbackButton";
import { getCourtBySlug, getCourtByLegacyId, getCourtsForAreaLinks, getLocalPreviewCourt, getNearbyCourts } from "@/lib/courts-data";
import { areaFor } from "@/lib/site/metros";

const C = SITE_TXT.court;

const SITE = "https://www.goatssportsapp.com";

// Statically prerender every court at build; keep each page 30 days (an
// edit refreshes it right away through /api/revalidate) and
// render newly-added courts on first request (then cache) via dynamicParams.
export const revalidate = 2592000;
export const dynamicParams = true;

export async function generateStaticParams() {
  // Deliberately empty: dynamicParams + the 30-day revalidate above mean every
  // court page renders on first request and then stays cached, so build time
  // no longer scales with the court count (388 today, 5,000+ planned). The
  // cost is one ISR MISS per court per month, paid by that page's first visitor.
  return [];
}

// Court pages carry name, address, coordinates and three facts: how many
// baskets, indoor or outdoor, and public / membership / private (Avi,
// 2026-12-31, for search). Photos, the Take, hours, lights, the full/half
// court split and everything else stay app-only by design (data protection).
// The description feeds the meta tag, Open Graph, Twitter card and JSON-LD, so
// it must not leak anything beyond that.
type Facts = { baskets: string | null; setting: string | null; access: string | null };

function courtFacts(court: Court): Facts {
  const n = Number(court.baskets);
  return {
    baskets: n > 0 ? `${n} basket${n === 1 ? "" : "s"}` : null,
    setting: /^(indoor|outdoor)$/i.test(court.setting ?? "") ? court.setting : null,
    // Stored values carry notes ("Membership (or day pass)"); the first word
    // is the fact.
    access: /^(public|membership|private)\b/i.exec(court.accessType ?? "")?.[1] ?? null,
  };
}

function metaDescription(court: Court): string {
  const where = court.address ? ` at ${court.address}` : "";
  const f = courtFacts(court);
  const kind = f.setting ? `${f.setting.toLowerCase()} ` : "";
  const extra = [f.baskets, f.access?.toLowerCase()].filter(Boolean).join(", ");
  const start = `${court.name}, ${kind}pickup basketball court${where}.${extra ? ` ${extra.charAt(0).toUpperCase()}${extra.slice(1)}.` : ""}`;
  // The longest ending that fits what Google shows, so it never cuts mid-word.
  const ends = [
    " See who's checked in, hours and photos in the free G.O.A.T.S app.",
    " Get the full court info in the G.O.A.T.S app.",
    "",
  ];
  return (ends.map((e) => start + e).find((t) => t.length <= 160) ?? start).slice(0, 160);
}

// Worded the way people search: "Jaycee Park Basketball Court, Houston, TX".
// The town matters because many parks share a name (2026-12-31).
function pageTitle(court: Court): string {
  const what = /basketball|\bcourts?\b/i.test(court.name) ? court.name : `${court.name} Basketball Court`;
  return [what, court.geoCity, court.geoState].filter(Boolean).join(", ");
}

// Resolve the court for a given URL param. Returns the court, or triggers a
// 301 redirect from a legacy /courts/{id} URL to the canonical slug URL.
async function resolveCourt(slug: string): Promise<Court | null> {
  const bySlug = await getCourtBySlug(slug);
  if (bySlug) return bySlug;
  const legacy = await getCourtByLegacyId(slug);
  if (legacy?.slug && legacy.slug !== slug) {
    permanentRedirect(courtPath(legacy)); // old id URL → slug URL (301)
  }
  return legacy ?? (await getLocalPreviewCourt(slug)); // no slug yet (pre-backfill) — render at the id URL
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const court =
    (await getCourtBySlug(slug)) ?? (await getCourtByLegacyId(slug)) ?? (await getLocalPreviewCourt(slug));
  if (!court) return { title: "Court not found" };

  const canonical = `${SITE}${courtPath(court)}`;
  const description = metaDescription(court);
  const ogTitle = pageTitle(court);

  return {
    title: { absolute: `${ogTitle} | G.O.A.T.S` },
    description,
    alternates: { canonical },
    openGraph: {
      title: ogTitle,
      description,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: ogTitle,
      description,
    },
  };
}

function buildJsonLd(court: Court, area: { slug: string; name: string } | null) {
  const canonical = `${SITE}${courtPath(court)}`;
  const hasGeo = Boolean(court.latitude) && Boolean(court.longitude);

  const place: Record<string, unknown> = {
    "@type": "SportsActivityLocation",
    "@id": canonical,
    name: court.name,
    url: canonical,
    description: metaDescription(court),
    sport: "Basketball",
  };
  const f = courtFacts(court);
  if (f.access) place.publicAccess = f.access.toLowerCase() === "public";
  const features = [
    f.baskets && { "@type": "LocationFeatureSpecification", name: "Baskets", value: Number(court.baskets) },
    f.setting && { "@type": "LocationFeatureSpecification", name: `${f.setting} court`, value: true },
  ].filter(Boolean);
  if (features.length) place.amenityFeature = features;
  if (court.address) {
    place.address = {
      "@type": "PostalAddress",
      streetAddress: court.address,
      ...(court.geoCity ? { addressLocality: court.geoCity } : {}),
      ...(court.geoState ? { addressRegion: court.geoState } : {}),
      addressCountry: "US",
    };
  }
  if (hasGeo) {
    place.geo = {
      "@type": "GeoCoordinates",
      latitude: court.latitude,
      longitude: court.longitude,
    };
  }

  // The breadcrumb search engines read (Basketball Courts › Area › Court).
  // It points at the area pages, the ones /basketball-courts links to. There
  // is no visible breadcrumb on the page: with Back above it and the court
  // name below, it only added clutter (Avi, 2026-11-26).
  if (area) {
    const breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Basketball Courts", item: `${SITE}/basketball-courts` },
        { "@type": "ListItem", position: 2, name: area.name, item: `${SITE}/basketball-courts/${area.slug}` },
        { "@type": "ListItem", position: 3, name: court.name, item: canonical },
      ],
    };
    return { "@context": "https://schema.org", "@graph": [place, breadcrumb] };
  }

  return { "@context": "https://schema.org", ...place };
}

export default async function CourtDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const court = await resolveCourt(slug);
  if (!court) notFound();
  const nearby = await getNearbyCourts(court);
  const area = areaFor(court, await getCourtsForAreaLinks(court));
  const facts = Object.values(courtFacts(court)).filter(Boolean).join(" · ");

  return (
    <div className="bg-paper">
    <SiteNav current="courts" />
    <main className="mx-auto min-h-screen max-w-list px-5 py-8 sm:px-8 lg:py-12">
      {/* Structured data for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(court, area)) }}
      />

      {/* Back to where they came from: the court list, a city page or My
          courts. Arriving from outside the site, it goes to the court list. */}
      <BackButton fallback="/courts" label="Back" className="mb-6" />

      {/* Court Name & Address */}
      <div className="mb-6">
        <h1 className="mb-2 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{court.name}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="text-text-secondary">{court.address}</p>
          {Boolean(court.latitude) && Boolean(court.longitude) && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${court.latitude},${court.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-line-warm bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              Open in Maps
            </a>
          )}
        </div>
        {/* Same three facts, same order, as the home page's court cards. */}
        {facts && <p className="mt-2 text-[17px] font-medium text-ink">{facts}</p>}
        {/* Owners claim the court here. One quiet line right under the name
            and address (moved up from the bottom of the page, Avi 2026-12-09).
            Not shown on a court a business listed, or one that already has a
            verified owner. */}
        {!(court as { listingId?: string }).listingId && !(court as { ownerAccountId?: string }).ownerAccountId && (
          <p className="mt-3 text-[14px] text-text-secondary">
            {OWN.courtPage.q}{" "}
            <Link href={`/claim/${court.id}`} rel="nofollow" className="font-medium text-ink underline underline-offset-2 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
              {OWN.courtPage.link}
            </Link>
          </p>
        )}
      </div>

      {/* What the app has for this court. The details themselves stay in the
          app; this says what is waiting there. */}
      <section className="mb-8 rounded-card bg-surface-dark p-6 text-white sm:p-8">
        <h2 className="text-[24px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[30px]">{C.appTitle}</h2>
        {/* Fills down the first column, then the second (Avi's order), so
            it reads 1-2-3 then 4-5-6. One column on a phone. */}
        <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-3">
          {C.appItems.map((t) => (
            <li key={t} className="flex items-start gap-3 text-[16px] leading-[1.4] text-white/90 sm:text-[17px]">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-teal" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
              {t}
            </li>
          ))}
        </ul>
        <StoreBadges onDark className="mt-7" />
      </section>

      {/* Tell us about the court: about this court, so it sits right under the
          app block, above the map and the other courts (Avi, 2026-11-26). */}
      <div className="mb-4">
        <CourtFeedbackButton
          courtId={court.id}
          courtName={court.name}
          courtSlug={court.slug || court.id}
        />
      </div>

      {/* Where it is. Below the app block and kept small: a satellite view
          as the first big thing made the page read like a map scraper
          (Avi, 2026-11-26). */}
      {Boolean(court.latitude) && Boolean(court.longitude) && (
        <div className="mb-8">
          <CourtMap lat={court.latitude} lng={court.longitude} label={court.name} />
        </div>
      )}

      {/* Courts nearby */}
      {nearby.length > 0 && (
        <section className="mb-8">
          <h2 className="text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-ink sm:text-[26px]">{C.nearbyTitle}</h2>
          <ul className="mt-2 divide-y divide-line-warm border-b border-line-warm">
            {nearby.map((n) => (
              <li key={n.id}>
                <Link href={courtPath(n)} className="group flex items-center gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-bold text-ink underline-offset-4 decoration-2 decoration-teal group-hover:underline">{n.name}</span>
                    <span className="block truncate text-sm text-text-secondary">{n.address}</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium text-ink">{n.miles < 0.1 ? `${Math.round(n.miles * 5280)} ft` : `${n.miles.toFixed(1)} mi`}</span>
                </Link>
              </li>
            ))}
          </ul>
          {/* The way to the town's own page. Without it nothing on the site
              linked to town pages, only the sitemap (2026-12-31). */}
          {court.locationSlug && court.geoCity && court.geoState && (
            <p className="mt-5">
              <Link href={`/basketball-courts/${court.locationSlug}`} className="rounded text-[15px] font-bold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
                Basketball courts in {court.geoCity}, {court.geoState}
              </Link>
            </p>
          )}
        </section>
      )}

    </main>
    <Footer />
    </div>
  );
}
