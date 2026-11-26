import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { PhotoHero, heroH1, heroLead } from "@/components/site/PhotoHero";
import { MineLink } from "@/components/site/MineLink";
import { Reveal } from "@/components/site/Reveal";
import { primaryLink, textLink } from "@/components/site/styles";
import { LISTING_PRICE, SITE_TXT } from "@/lib/listings/config";

// Facility listing page. Modelled on Airbnb's host page: what you get, who it
// is for, the price and one button, then what the result looks like. The
// walkthrough itself is /list. Eligibility sits above the first button on
// purpose, so nobody with a free pickup court starts the paid flow.

const T = SITE_TXT.list;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "https://www.goatssportsapp.com/list-a-court" },
};

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8";
const h2 = "text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance] sm:text-[40px]";

// Price, what happens, the button. The three always travel together.
function Offer({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-5 rounded-card border border-line-warm bg-white p-5 shadow-[0_10px_30px_-14px_rgba(26,26,26,0.35)] sm:flex-row sm:items-center sm:justify-between sm:p-6 ${className}`}>
      <div>
        <p className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[24px]">
          {LISTING_PRICE.label}
        </p>
        <p className="mt-1 text-[16px] text-text-secondary">{T.priceNote}</p>
      </div>
      <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:gap-6">
        <MineLink className={`${textLink} self-center text-[15px]`} />
        <Link href="/list" className={`${primaryLink} sm:order-last`}>{T.cta}</Link>
      </div>
    </div>
  );
}

export default function ListACourtPage() {
  return (
    <div className="bg-paper text-ink">
      <main>
        <PhotoHero current="list" src="/site/gym-wide.jpg" alt={T.photoAlt} position="object-[50%_55%]" scrim="bg-black/50">
          <h1 className={heroH1}>{T.h1}</h1>
          <p className={heroLead}>{T.lead}</p>
        </PhotoHero>

        {/* The offer hangs off the hero's lower edge; who it is for sits
            directly under it, before anything else. */}
        <section className={`${wrap} relative z-10 -mt-12 pb-14 lg:-mt-14 lg:pb-20`}>
          <Offer className="mx-auto max-w-[880px]" />
          <div className="mx-auto mt-6 max-w-[880px] px-1 [text-wrap:pretty]">
            <h2 className="sr-only">{T.eligTitle}</h2>
            <p className="text-[16px] leading-[1.5] text-ink">{T.eligPaid}</p>
            <p className="mt-1 text-[16px] leading-[1.5] text-text-secondary">{T.eligFree}</p>
          </div>
        </section>

        {/* What the listing is and what is in it. */}
        <section data-reveal>
          <div className={`${wrap} py-14 lg:py-24`}>
            <h2 className={`${h2} lg:text-[48px] lg:leading-[1.05]`}>{T.getTitle}</h2>
            <p className="mt-4 max-w-[36em] text-[18px] leading-[1.5] text-text-secondary [text-wrap:pretty] sm:text-[20px]">{T.getLead}</p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
              {T.gets.map((g) => (
                <li key={g.title} className="rounded-card border border-line-warm bg-white p-6">
                  <h3 className="text-[19px] font-bold leading-[1.25] text-ink">{g.title}</h3>
                  <p className="mt-1.5 text-[16px] leading-[1.5] text-text-secondary [text-wrap:pretty]">{g.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works: a real sequence, so it is numbered. A dark band, so
            it does not read as a repeat of the benefits above it. */}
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

        {/* Closing action: same offer, said once more, not the same card. */}
        <section data-reveal>
          <div className={`${wrap} flex flex-col items-center py-16 text-center lg:py-24`}>
            <h2 className={`${h2} lg:text-[48px]`}>{T.closeTitle}</h2>
            <p className="mt-3 text-[18px] text-text-secondary">
              {LISTING_PRICE.label}. {T.priceNote}
            </p>
            <Link href="/list" className={`${primaryLink} mt-7 h-14 px-8 text-[17px]`}>{T.cta}</Link>
          </div>
        </section>
      </main>
      <Footer />
      <Reveal />
    </div>
  );
}
