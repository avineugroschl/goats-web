import { SiteNav } from "@/components/site/SiteNav";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import { permanentRedirect, notFound } from "next/navigation";
import Link from "next/link";
import { Court } from "@/lib/types";
import { courtPath } from "@/lib/slug";
import { CourtMap } from "@/components/site/CourtMap";
import { StoreBadges } from "@/components/site/StoreBadges";
import { SITE_TXT } from "@/lib/listings/config";
import CourtFeedbackButton from "@/components/CourtFeedbackButton";
import { getCourtBySlug, getCourtByLegacyId, getLocalPreviewCourt, getNearbyCourts } from "@/lib/courts-data";

const C = SITE_TXT.court;

const SITE = "https://www.goatssportsapp.com";

// Statically prerender every court at build; regenerate each page ~daily and
// render newly-added courts on first request (then cache) via dynamicParams.
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  // Deliberately empty: dynamicParams + the 24h revalidate above mean every
  // court page renders on first request and then stays cached, so build time
  // no longer scales with the court count (388 today, 5,000+ planned). The
  // cost is one ISR MISS per court per day, paid by that page's first visitor.
  return [];
}

// Court pages carry name, address and coordinates only: photos, the Take and
// every other court detail are app-only by design (data protection). The
// description feeds the meta tag, Open Graph, Twitter card and JSON-LD, so it
// must not promise or leak anything beyond that.
function metaDescription(court: Court): string {
  const where = court.address ? ` at ${court.address}` : "";
  return `${court.name}, pickup basketball court${where}. Get the full court info in the G.O.A.T.S app.`.slice(
    0,
    160
  );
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
  const area = court.geoCity ? ` in ${court.geoCity}` : "";
  const ogTitle = `${court.name} — Basketball Court${area}`;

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

function buildJsonLd(court: Court) {
  const canonical = `${SITE}${courtPath(court)}`;
  const hasGeo = court.latitude !== 0 && court.longitude !== 0;

  const place: Record<string, unknown> = {
    "@type": "SportsActivityLocation",
    "@id": canonical,
    name: court.name,
    url: canonical,
    description: metaDescription(court),
    sport: "Basketball",
  };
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

  // Add a breadcrumb (Basketball Courts › City › Court) when the court is
  // geocoded, tying the page into its hub.
  if (court.locationSlug && court.geoCity && court.geoState) {
    const breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Basketball Courts",
          item: `${SITE}/basketball-courts`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: `${court.geoCity}, ${court.geoState}`,
          item: `${SITE}/basketball-courts/${court.locationSlug}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: court.name,
          item: canonical,
        },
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

  return (
    <div className="bg-paper">
    <SiteNav current="courts" />
    <main className="mx-auto min-h-screen max-w-[880px] px-5 py-8 sm:px-8 lg:py-12">
      {/* Structured data for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(court)) }}
      />

      {/* Back to the main court list */}
      <Link
        href="/courts"
        className="mb-4 inline-flex items-center gap-2 text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back to courts
      </Link>

      {/* Breadcrumb (geocoded courts only) */}
      {court.locationSlug && court.geoCity && court.geoState && (
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
          <Link href="/basketball-courts" className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal">
            Search by Area
          </Link>
          <span>/</span>
          <Link
            href={`/basketball-courts/${court.locationSlug}`}
            className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal"
          >
            {court.geoCity}, {court.geoState}
          </Link>
          <span>/</span>
          <span className="truncate text-text-secondary">{court.name}</span>
        </nav>
      )}

      {/* Court Name & Address */}
      <div className="mb-6">
        <h1 className="mb-2 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{court.name}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="text-text-secondary">{court.address}</p>
          {court.latitude !== 0 && court.longitude !== 0 && (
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
      </div>

      {/* Where it is */}
      {court.latitude !== 0 && court.longitude !== 0 && (
        <div className="mb-6">
          <CourtMap lat={court.latitude} lng={court.longitude} label={court.name} />
        </div>
      )}

      {/* What the app has for this court. The details themselves stay in the
          app; this says what is waiting there. */}
      <section data-nav-dark className="mb-8 rounded-card bg-surface-dark p-6 text-white sm:p-8">
        <h2 className="text-[24px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[30px]">{C.appTitle}</h2>
        <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {C.appItems.map((t) => (
            <li key={t} className="flex items-start gap-3 text-[16px] leading-[1.4] text-white/90 sm:text-[17px]">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-teal" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
              {t}
            </li>
          ))}
        </ul>
        <StoreBadges onDark className="mt-7" />
      </section>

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
        </section>
      )}

      {/* Tell us about the court */}
      <CourtFeedbackButton
        courtId={court.id}
        courtName={court.name}
        courtSlug={court.slug || court.id}
      />
    </main>
    <Footer />
    </div>
  );
}
