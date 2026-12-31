import { SiteNav } from "@/components/site/SiteNav";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import GetAppCta from "@/components/GetAppCta";
import { courtPath } from "@/lib/slug";
import {
  getCourtsForAreas,
  getCourtsForAreaLinks,
  getLocationGroups,
  getLocationBySlug,
  getNearbyCourts,
  type LocationGroup,
} from "@/lib/courts-data";
import { Court } from "@/lib/types";
import { US_STATE_NAMES } from "@/lib/us-states";
import { MOVED_TOWNS } from "@/lib/site/moved-towns";
import { AREAS, AREA_TXT, OTHER_SLUG, areaFor, groupByArea, sections } from "@/lib/site/metros";

const SITE = "https://www.goatssportsapp.com";

// 30 days for a town page; an edit to one of its courts refreshes it right away
// (/api/revalidate). Area pages read the 6h court list, so they stay fresher.
export const revalidate = 2592000;
export const dynamicParams = true;

export async function generateStaticParams() {
  const groups = await getLocationGroups();
  return groups.map((g) => ({ location: g.locationSlug }));
}

// This route serves three kinds of page: a big area ("new-york-city"), the
// "other areas" page, and a single town ("manhattan-ny"). Town addresses
// always end in a state, area addresses never do, so they cannot collide.
// The area pages are what /basketball-courts links to; town pages stay up for
// the links that already point at them.
type AreaPage = { slug: string; title: string; courts: Court[]; by: "city" | "state" };

async function getAreaPage(slug: string): Promise<AreaPage | null> {
  if (slug !== OTHER_SLUG && !AREAS.some((a) => a.slug === slug)) return null;
  const { areas, other } = groupByArea(await getCourtsForAreas());
  if (slug === OTHER_SLUG) return other.length ? { slug, title: AREA_TXT.otherTitle, courts: other, by: "state" } : null;
  const g = areas.find((x) => x.area.slug === slug);
  return g ? { slug, title: AREA_TXT.areaTitle(g.area.name), courts: g.courts, by: "city" } : null;
}

// Most towns hold one or two courts. Their pages also list the closest courts
// in the towns around them, so the page answers "where can I play near X"
// and is worth a search engine's (and a player's) visit (2026-12-31).
const SMALL_TOWN = 6;
const NEARBY = 10;

async function nearbyTowns(g: LocationGroup): Promise<(Court & { miles: number })[]> {
  if (g.courts.length >= SMALL_TOWN) return [];
  const at = g.courts.find((c) => c.latitude && c.longitude);
  if (!at) return [];
  const here = new Set(g.courts.map((c) => c.id));
  const near = await getNearbyCourts(at, NEARBY + g.courts.length);
  return near.filter((c) => !here.has(c.id) && c.miles <= 40).slice(0, NEARBY);
}

// A count is only worth saying once it is a real choice of courts.
function townLead(g: LocationGroup): string {
  return g.courts.length >= SMALL_TOWN
    ? `${g.courts.length} pickup basketball courts in ${g.city}, ${g.stateName}.`
    : `Where to play pickup basketball in and around ${g.city}, ${g.stateName}.`;
}

function headline(g: LocationGroup): string {
  return `Basketball Courts in ${g.city}, ${g.state}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ location: string }>;
}): Promise<Metadata> {
  const { location } = await params;
  const area = await getAreaPage(location);
  if (area) {
    const canonical = `${SITE}/basketball-courts/${area.slug}`;
    const description = AREA_TXT.areaLead(area.title, area.courts.length);
    return {
      title: { absolute: `${area.title} | G.O.A.T.S` },
      description,
      alternates: { canonical },
      openGraph: { title: area.title, description, url: canonical, type: "website" },
    };
  }
  const g = await getLocationBySlug(location);
  if (!g) return { title: "Basketball Courts" };

  const canonical = `${SITE}/basketball-courts/${g.locationSlug}`;
  const description = `${townLead(g)} Get the full court info in the G.O.A.T.S app.`.slice(0, 160);

  return {
    title: { absolute: `${headline(g)} | G.O.A.T.S` },
    description,
    alternates: { canonical },
    openGraph: {
      title: headline(g),
      description,
      url: canonical,
      type: "website",
    },
  };
}

function buildJsonLd(g: LocationGroup) {
  const canonical = `${SITE}/basketball-courts/${g.locationSlug}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonical,
    url: canonical,
    name: headline(g),
    breadcrumb: {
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
          name: `${g.city}, ${g.state}`,
          item: canonical,
        },
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: g.courts.length,
      itemListElement: g.courts.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        url: `${SITE}${courtPath(c)}`,
      })),
    },
  };
}

export default async function LocationHubPage({
  params,
}: {
  params: Promise<{ location: string }>;
}) {
  const { location } = await params;
  const area = await getAreaPage(location);
  if (area) return <AreaView area={area} />;
  const g = await getLocationBySlug(location);
  if (!g) {
    const moved = Object.hasOwn(MOVED_TOWNS, location) ? MOVED_TOWNS[location] : undefined;
    if (moved) permanentRedirect(`/basketball-courts/${moved}`);
    notFound();
  }
  const nearby = await nearbyTowns(g);
  const parent = areaFor(g.courts[0], await getCourtsForAreaLinks(g.courts[0]));

  return (
    <div className="bg-paper">
    <SiteNav current="courts" />
    <main className="mx-auto min-h-screen max-w-site px-5 py-8 sm:px-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(g)) }}
      />

      {/* Back to the previous page */}
      <BackButton fallback="/basketball-courts" label="Back" className="mb-4 text-sm" />

      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
        <Link href="/basketball-courts" className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal">
          Search by Area
        </Link>
        <span>/</span>
        {parent && parent.slug !== OTHER_SLUG && (
          <>
            <Link href={`/basketball-courts/${parent.slug}`} className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal">
              {parent.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-text-secondary">
          {g.city}, {g.state}
        </span>
      </nav>

      <h1 className="mb-2 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{headline(g)}</h1>
      <p className="mb-6 text-text-secondary">
        {townLead(g)} Get the full court info in the G.O.A.T.S app.
      </p>

      {/* Get the app CTA */}
      <GetAppCta className="mb-8" />

      <div className="grid gap-3 lg:grid-cols-2 3xl:grid-cols-3">
        {g.courts.map((court) => (
          <Link
            key={court.id}
            href={courtPath(court)}
            className="flex gap-4 rounded-card border border-line-warm bg-white p-4 transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
          >
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <h2 className="truncate text-base font-bold">{court.name}</h2>
              <p className="truncate text-sm text-text-secondary">{court.address}</p>
            </div>
          </Link>
        ))}
      </div>

      {nearby.length > 0 && (
        <section className="mt-10 sm:mt-12">
          <h2 className="text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-ink sm:text-[26px]">Courts near {g.city}</h2>
          <ul className="mt-2 grid lg:grid-cols-2 lg:gap-x-12 3xl:grid-cols-3 [&>li]:border-b [&>li]:border-line-warm">
            {nearby.map((c) => (
              <li key={c.id}>
                <Link href={courtPath(c)} className="group flex items-center gap-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-bold text-ink underline-offset-4 decoration-2 decoration-teal group-hover:underline">{c.name}</span>
                    <span className="block truncate text-sm text-text-secondary">{c.address}</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium text-ink">{c.miles.toFixed(1)} mi</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
    <Footer />
    </div>
  );
}

// A big area (courts under town headings) or "Other areas" (under states).
function AreaView({ area }: { area: AreaPage }) {
  const canonical = `${SITE}/basketball-courts/${area.slug}`;
  const groups = sections(area.courts, area.by);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonical,
    url: canonical,
    name: area.title,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: area.courts.length,
      itemListElement: area.courts.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${SITE}${courtPath(c)}` })),
    },
  };
  return (
    <div className="bg-paper">
    <SiteNav current="courts" />
    <main className="mx-auto min-h-screen max-w-site px-5 py-8 sm:px-8 lg:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <BackButton fallback="/basketball-courts" label="Back" className="mb-6 text-sm" />

      <h1 className="mb-2 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{area.title}</h1>
      {/* Just the count: the app card below already says the rest. No photo
          here: a banner of the area's tile photo was tried 2026-11-27 and Avi
          hated it. */}
      <p className="mb-6 text-text-secondary">{AREA_TXT.count(area.courts.length)}</p>

      <GetAppCta className="mb-8" />

      {groups.map((g) => (
        // Town (or state) headings: the same quiet heading as "Courts nearby"
        // on a court page, no rule under it. Avi tried a bigger heading with a
        // solid underline (2026-11-27) and chose consistency over emphasis.
        <section key={g.title} className="mb-10 sm:mb-12">
          {g.title && (
            <h2 className="text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-ink sm:text-[26px]">
              {g.town ? (
                <Link href={`/basketball-courts/${g.town}`} className="rounded underline-offset-4 decoration-2 decoration-teal hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">{g.title}</Link>
              ) : area.by === "state" ? US_STATE_NAMES[g.title] ?? g.title : g.title}
            </h2>
          )}
          <ul className={`grid lg:grid-cols-2 lg:gap-x-12 3xl:grid-cols-3 [&>li]:border-b [&>li]:border-line-warm ${g.title ? "mt-2" : "border-t border-line-warm"}`}>
            {g.courts.map((c) => (
              <li key={c.id}>
                <Link href={courtPath(c)} className="group block py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
                  <span className="block truncate text-[17px] font-bold text-ink underline-offset-4 decoration-2 decoration-teal group-hover:underline">{c.name}</span>
                  <span className="block truncate text-sm text-text-secondary">{c.address}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
    <Footer />
    </div>
  );
}
