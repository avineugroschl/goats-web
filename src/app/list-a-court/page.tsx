import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { IconPoints } from "@/components/site/IconPoints";
import { PhotoHero, heroH1 } from "@/components/site/PhotoHero";
import { MineLink } from "@/components/site/MineLink";
import { Reveal } from "@/components/site/Reveal";
import { primaryLink, textLink } from "@/components/site/styles";
import { LISTING_PRICE, SITE_TXT } from "@/lib/listings/config";

// Facility listing page. Modelled on Nextdoor's "Create your Business Page"
// (2026-11-27): a short headline and one button over the photo, then a card
// of icon items saying what a listing does, how it works, questions, and the
// same button again. Hero wording is Avi's ("List your gym. Get more
// players.", no subtext, button like the advertising page). The walkthrough
// itself is /list. Eligibility sits under the card on purpose, so nobody with
// a free pickup court starts the paid flow.

const T = SITE_TXT.list;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "https://www.goatssportsapp.com/list-a-court" },
};

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8";
const h2 = "text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance] sm:text-[40px]";
const priceLine = `${LISTING_PRICE.label}. ${T.priceNote}`;

// One line icon per item, in the order of T.gets: a map pin (found nearby),
// a photo (what you offer), a calendar (bookings), players (check-ins).
const GET_ICONS = [
  <g key="pin"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></g>,
  <g key="photo"><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.7" /><path d="M20.5 16l-5-5-9 8" /></g>,
  <g key="calendar"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></g>,
  <g key="players"><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" /><circle cx="17" cy="9" r="2.4" /><path d="M16 14.6c2.4.2 4 1.5 4.6 4" /></g>,
];

export default function ListACourtPage() {
  return (
    <div className="bg-paper text-ink">
      <main>
        <PhotoHero current="list" src="/site/gym-wide.jpg" alt={T.photoAlt} position="object-[50%_55%]" scrim="bg-black/50">
          <h1 className={heroH1}>{T.h1}</h1>
          <Link href="/list" className={`${primaryLink} mt-7`}>{T.cta}</Link>
          <p className="mt-3 text-[15px] text-white/85 [text-wrap:balance]">{priceLine}</p>
        </PhotoHero>

        {/* What a listing does, in a card hanging off the hero's lower edge.
            Who it is for sits directly under it, before anything else. */}
        <section className={`${wrap} relative z-10 -mt-12 pb-14 lg:-mt-14 lg:pb-20`}>
          <div className="mx-auto max-w-[880px] rounded-card border border-line-warm bg-white p-6 shadow-[0_10px_30px_-14px_rgba(26,26,26,0.35)] sm:p-8">
            <h2 className="sr-only">{T.getTitle}</h2>
            <IconPoints items={T.gets} icons={GET_ICONS} className="sm:grid-cols-2 sm:gap-x-10" />
          </div>
          <div className="mx-auto mt-6 max-w-[880px] px-1 [text-wrap:pretty]">
            <h2 className="sr-only">{T.eligTitle}</h2>
            <p className="text-[16px] leading-[1.5] text-ink">{T.eligPaid}</p>
            <p className="mt-1 text-[16px] leading-[1.5] text-text-secondary">{T.eligFree}</p>
          </div>
        </section>

        {/* How it works: a real sequence, so it is numbered. */}
        <section data-nav-dark className="bg-surface-dark text-white">
          <div className={`${wrap} py-14 lg:py-20`}>
            <h2 className="text-[30px] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[40px]">{T.stepsTitle}</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10 lg:mt-12">
              {T.steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal text-[18px] font-bold tabular-nums text-ink" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3 className="text-[19px] font-bold leading-[1.25]">{s.title}</h3>
                    <p className="mt-1.5 text-[16px] leading-[1.5] text-white/75">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Questions */}
        <section>
          <div className="mx-auto max-w-[720px] px-5 py-14 sm:px-8 lg:py-20">
            <h2 className={h2}>{T.faqTitle}</h2>
            <div className="mt-6 divide-y divide-line-warm border-y border-line-warm">
              {T.faq.map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded py-3 text-[17px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="text-[24px] font-normal leading-none text-text-secondary transition-transform duration-150 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span>
                  </summary>
                  <p className="max-w-[38em] pb-5 text-[16px] leading-[1.55] text-text-secondary">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing action: the same button as the hero. "My courts" sits
            beside it for owners who are already signed in. */}
        <section data-reveal>
          <div className={`${wrap} flex flex-col items-center py-16 text-center lg:py-24`}>
            <h2 className={`${h2} lg:text-[48px]`}>{T.closeTitle}</h2>
            <p className="mt-3 text-[18px] text-text-secondary [text-wrap:balance]">{priceLine}</p>
            <div className="mt-7 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
              <Link href="/list" className={`${primaryLink} h-14 px-8 text-[17px]`}>{T.cta}</Link>
              <MineLink className={`${textLink} text-[15px]`} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Reveal />
    </div>
  );
}
