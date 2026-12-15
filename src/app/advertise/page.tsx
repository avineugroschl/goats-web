import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { IconPoints } from "@/components/site/IconPoints";
import { PhotoHero, heroH1, heroLead } from "@/components/site/PhotoHero";
import { Reveal } from "@/components/site/Reveal";
import { primaryLink, textLink } from "@/components/site/styles";
import { SITE_TXT } from "@/lib/listings/config";
import { InquiryForm } from "./InquiryForm";

// Advertising page. It explains who it is for and takes an inquiry; there is
// no self-serve purchase (Avi, 2026-11-24), so it only describes what exists
// and leads into a conversation. Modelled on Nextdoor's local ads page
// (2026-11-27): short headline, one line, one button, icon items, then the
// form, ending on a pointer to the facility listing page. Uses the same
// IconPoints as the facility page so the two read as one family.

const T = SITE_TXT.ad;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "https://www.goatssportsapp.com/advertise" },
  openGraph: { title: T.metaTitle, description: T.metaDescription, url: "https://www.goatssportsapp.com/advertise", images: [{ url: "/site/og.jpg", width: 1200, height: 630, alt: "Pickup basketball at an outdoor court" }] },
};

const wrap = "mx-auto max-w-[1344px] px-5 sm:px-8";
const h2 = "text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[30px]";

// One line icon per item, in the order of T.whats: a trophy (tournaments,
// leagues, runs), a stopwatch (trainers and camps), a tag (brands).
const WHAT_ICONS = [
  <g key="trophy"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z" /><path d="M8 6H5a3 3 0 0 0 3 3M16 6h3a3 3 0 0 1-3 3M12 13v4M8.5 20h7" /></g>,
  <g key="watch"><circle cx="12" cy="13" r="7" /><path d="M12 13V9.5M10 3h4" /></g>,
  <g key="tag"><path d="M3.5 12.5v-8a1 1 0 0 1 1-1h8l8 8-9 9-8-8z" /><circle cx="8" cy="8" r="1.5" /></g>,
];

export default function AdvertisePage() {
  return (
    <div className="bg-paper text-ink">
      <main>
        <PhotoHero current="advertise" src="/site/ball-shadow-wide.jpg" alt={T.photoAlt} position="object-[50%_30%] lg:object-[50%_38%]" scrim="bg-black/40">
          <h1 className={heroH1}>{T.h1}</h1>
          <p className={heroLead}>{T.lead}</p>
          <a href="#inquiry" className={`${primaryLink} mt-7`}>{T.cta}</a>
        </PhotoHero>

        {/* What you can promote: same heading size as the facility page's
            headings, same icon items as its card. */}
        <section data-reveal>
          <div className={`${wrap} py-14 lg:py-24`}>
            <h2 className="max-w-[16em] text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance] sm:text-[40px] lg:text-[48px] lg:leading-[1.05]">{T.whatTitle}</h2>
            <IconPoints items={T.whats} icons={WHAT_ICONS} spread className="mt-10 md:grid-cols-3 md:gap-10 lg:mt-12" />
          </div>
        </section>

        <section id="inquiry" className="scroll-mt-20">
          <div className="mx-auto max-w-[680px] px-5 pb-16 pt-2 sm:px-8 lg:pb-24 lg:pt-0">
            <h2 className={`${h2} mb-6 sm:text-[36px]`}>{T.formTitle}</h2>
            <InquiryForm />
            <p className="mt-8 text-[16px] text-text-secondary">
              {T.crossSellQ}{" "}
              <Link href="/list-a-court" className={`${textLink} text-[16px]`}>{T.crossSellLink}</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <Reveal />
    </div>
  );
}
