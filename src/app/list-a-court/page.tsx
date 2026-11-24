import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import { SiteNav, primaryLink } from "@/components/site/SiteNav";
import { LISTING_PRICE, SITE_TXT } from "@/lib/listings/config";

// Sales page for paid listings. Modelled on Airbnb's host page: one promise,
// the price, three steps, one button. The walkthrough itself is /list.

const T = SITE_TXT.list;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "https://www.goatssportsapp.com/list-a-court" },
};

const h2 = "text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[32px]";

export default function ListACourtPage() {
  return (
    <div className="bg-white">
      <SiteNav current="list" />
      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1120px] items-center gap-8 px-5 pb-14 pt-10 sm:px-8 md:grid-cols-[1fr_1.1fr] md:gap-12 md:pb-20 md:pt-16">
          <div>
            <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-ink [text-wrap:balance] sm:text-[56px]">{T.h1}</h1>
            <p className="mt-4 max-w-[30em] text-[18px] leading-[1.5] text-text-secondary">{T.lead}</p>
            <p className="mt-7 text-[22px] font-bold text-ink">
              {LISTING_PRICE.label} <span className="text-[16px] font-medium text-text-secondary">{LISTING_PRICE.per}</span>
            </p>
            <p className="mt-1 text-[15px] text-text-secondary">{T.priceNote}</p>
            <Link href="/list" className={`${primaryLink} mt-6 w-full sm:w-auto`}>{T.cta}</Link>
          </div>
          <Image
            src="/site/gym-wide.jpg"
            alt={T.photoAlt}
            width={1600}
            height={987}
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
            className="aspect-[4/3] w-full rounded-card object-cover"
          />
        </section>

        {/* How it works: a real sequence, so it is numbered */}
        <section className="bg-bg">
          <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-20">
            <h2 className={h2}>{T.stepsTitle}</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
              {T.steps.map((s, i) => (
                <li key={s.title}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[15px] font-bold text-white" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-4 text-[19px] font-bold text-ink">{s.title}</h3>
                  <p className="mt-1.5 text-[16px] leading-[1.5] text-text-secondary">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What players see */}
        <section className="mx-auto grid max-w-[1120px] items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <h2 className={h2}>{T.getTitle}</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {T.gets.map((g) => (
                <li key={g} className="py-4 text-[17px] leading-[1.45] text-ink">{g}</li>
              ))}
            </ul>
          </div>
          <Image
            src="/screenshot-court-detail-new.png"
            alt={T.shotAlt}
            width={1206}
            height={2622}
            sizes="(min-width: 768px) 320px, 70vw"
            className="mx-auto w-[70%] max-w-[320px] rounded-[28px] border border-line"
          />
        </section>

        {/* Questions */}
        <section className="bg-bg">
          <div className="mx-auto max-w-[720px] px-5 py-14 sm:px-8 md:py-20">
            <h2 className={h2}>{T.faqTitle}</h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {T.faq.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded text-[17px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="text-[22px] font-normal leading-none text-text-secondary transition-transform duration-150 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-2 max-w-[38em] text-[16px] leading-[1.55] text-text-secondary">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Close */}
        <section className="bg-ink">
          <div className="mx-auto flex max-w-[1120px] flex-col items-start gap-5 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-white sm:text-[32px]">{T.closeTitle}</h2>
              <p className="mt-1 text-[16px] text-white/70">{LISTING_PRICE.label} {LISTING_PRICE.per}. {T.priceNote}</p>
            </div>
            <Link href="/list" className={`${primaryLink} w-full md:w-auto`}>{T.cta}</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
