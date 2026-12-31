import { SiteNav } from "@/components/site/SiteNav";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import Image from "next/image";
import { getCourtsForAreas } from "@/lib/courts-data";
import { AREA_TXT, OTHER_PHOTO, OTHER_SLUG, groupByArea } from "@/lib/site/metros";

const SITE = "https://www.goatssportsapp.com";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: "Basketball Courts by Area | G.O.A.T.S" },
  description:
    "Browse pickup basketball courts by area. Find a court near you and get the full court info in the G.O.A.T.S app.",
  alternates: { canonical: `${SITE}/basketball-courts` },
  openGraph: {
    title: "Basketball Courts by Area",
    description:
      "Browse pickup basketball courts by area. Find a court near you on G.O.A.T.S.",
    url: `${SITE}/basketball-courts`,
    type: "website",
  },
};

const T = AREA_TXT;

// A few big areas as tiles, biggest first, then one "Other areas" tile for
// everything else (see lib/site/metros). It used to list every town, and
// hundreds of them hold a single court.
export default async function BasketballCourtsIndex() {
  const { areas, other } = groupByArea(await getCourtsForAreas());
  const tiles = [
    ...areas.map((g) => ({ slug: g.area.slug, name: g.area.name, photo: g.area.photo, focus: g.area.focus, n: g.courts.length })),
    ...(other.length > 0 ? [{ slug: OTHER_SLUG, name: T.other, photo: OTHER_PHOTO, focus: undefined, n: other.length }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE}/basketball-courts`,
    url: `${SITE}/basketball-courts`,
    name: "Basketball Courts by Area",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tiles.length,
      itemListElement: tiles.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.slug === OTHER_SLUG ? T.otherTitle : T.areaTitle(t.name),
        url: `${SITE}/basketball-courts/${t.slug}`,
      })),
    },
  };

  return (
    <div className="bg-paper">
    <SiteNav current="courts" />
    <main className="mx-auto min-h-screen max-w-site px-5 py-8 sm:px-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <BackButton fallback="/courts" label="Back" className="mb-6 text-sm" />

      <h1 className="mb-8 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{T.indexTitle}</h1>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5">
        {tiles.map((t, i) => (
          <li key={t.slug}>
            <Link
              href={`/basketball-courts/${t.slug}`}
              className="group relative flex aspect-[4/3] items-end overflow-hidden rounded-card bg-surface-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
            >
              {t.photo && (
                <>
                  <Image
                    src={t.photo}
                    alt=""
                    fill
                    priority={i < 3}
                    sizes="(min-width: 2000px) 420px, (min-width: 1024px) 352px, 50vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                    style={t.focus ? { objectPosition: t.focus } : undefined}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden="true" />
                </>
              )}
              <span className="relative block p-4 sm:p-5">
                <span className="block text-[18px] font-bold leading-[1.15] text-white underline-offset-4 decoration-2 decoration-teal group-hover:underline sm:text-[22px]">{t.name}</span>
                <span className="mt-1 block text-[14px] text-white/85">{T.count(t.n)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
    <Footer />
    </div>
  );
}
