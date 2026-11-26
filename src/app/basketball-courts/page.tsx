import { SiteNav } from "@/components/site/SiteNav";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import { getLocationGroups } from "@/lib/courts-data";

const SITE = "https://www.goatssportsapp.com";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: "Basketball Courts by City | G.O.A.T.S" },
  description:
    "Browse pickup basketball courts by city and borough. Find a court near you and get the full court info in the G.O.A.T.S app.",
  alternates: { canonical: `${SITE}/basketball-courts` },
  openGraph: {
    title: "Basketball Courts by City",
    description:
      "Browse pickup basketball courts by city and borough. Find a court near you on G.O.A.T.S.",
    url: `${SITE}/basketball-courts`,
    type: "website",
  },
};

export default async function BasketballCourtsIndex() {
  const groups = await getLocationGroups();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE}/basketball-courts`,
    url: `${SITE}/basketball-courts`,
    name: "Basketball Courts by City",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: groups.length,
      itemListElement: groups.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `Basketball Courts in ${g.city}, ${g.state}`,
        url: `${SITE}/basketball-courts/${g.locationSlug}`,
      })),
    },
  };

  return (
    <div className="bg-paper">
    <SiteNav current="courts" />
    <main className="mx-auto min-h-screen max-w-[880px] px-5 py-8 sm:px-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Back to the previous page + browse the full court list */}
      <div className="mb-6 flex items-center justify-between text-sm">
        <BackButton fallback="/courts" label="Back" />
        <Link href="/courts" className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal">
          Browse all courts &rarr;
        </Link>
      </div>

      <h1 className="mb-2 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">Basketball Courts by City</h1>
      <p className="mb-8 text-text-secondary">
        Find pickup basketball courts near you. Browse by city and borough,
        then get the full court info in the G.O.A.T.S app.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {groups.map((g) => (
          <Link
            key={g.locationSlug}
            href={`/basketball-courts/${g.locationSlug}`}
            className="flex items-center justify-between rounded-card border border-line-warm bg-white p-4 transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
          >
            <span className="font-semibold">
              {g.city}, {g.state}
            </span>
            <span className="text-sm text-text-secondary">
              {g.courts.length} court{g.courts.length !== 1 ? "s" : ""}
            </span>
          </Link>
        ))}
      </div>
    </main>
    <Footer />
    </div>
  );
}
