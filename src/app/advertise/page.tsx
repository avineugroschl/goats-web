import type { Metadata } from "next";
import Image from "next/image";
import Footer from "@/components/Footer";
import { SiteNav, primaryLink } from "@/components/site/SiteNav";
import { SITE_TXT } from "@/lib/listings/config";
import { InquiryForm } from "./InquiryForm";

// Advertising page. For now it explains who it is for and takes an inquiry;
// there is no self-serve purchase yet (Avi, 2026-11-24).

const T = SITE_TXT.ad;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "https://www.goatssportsapp.com/advertise" },
};

const h2 = "text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[32px]";

export default function AdvertisePage() {
  return (
    <div className="bg-white">
      <SiteNav current="advertise" />
      <main>
        <section className="mx-auto grid max-w-[1120px] items-center gap-8 px-5 pb-14 pt-10 sm:px-8 md:grid-cols-[1.2fr_1fr] md:gap-12 md:pb-20 md:pt-16">
          <div>
            <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-ink [text-wrap:balance] sm:text-[56px]">{T.h1}</h1>
            <p className="mt-4 max-w-[30em] text-[18px] leading-[1.5] text-text-secondary">{T.lead}</p>
            <a href="#inquiry" className={`${primaryLink} mt-7 w-full sm:w-auto`}>{T.formTitle}</a>
          </div>
          <Image
            src="/site/ball-shadow.jpg"
            alt={T.photoAlt}
            width={1059}
            height={1600}
            priority
            sizes="(min-width: 768px) 40vw, 100vw"
            className="aspect-[4/3] w-full rounded-card object-cover object-[center_12%] md:aspect-[4/5]"
          />
        </section>

        <section className="bg-bg">
          <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-20">
            <h2 className={h2}>{T.whatTitle}</h2>
            <ul className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
              {T.whats.map((w) => (
                <li key={w.title} className="border-t-2 border-ink pt-4">
                  <h3 className="text-[19px] font-bold text-ink">{w.title}</h3>
                  <p className="mt-1.5 text-[16px] leading-[1.5] text-text-secondary">{w.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-10 max-w-[36em] text-[17px] leading-[1.5] text-ink">{T.rule}</p>
          </div>
        </section>

        <section id="inquiry" className="mx-auto max-w-[720px] scroll-mt-6 px-5 py-14 sm:px-8 md:py-20">
          <h2 className={h2}>{T.formTitle}</h2>
          <p className="mb-6 mt-2 text-[16px] text-text-secondary">{T.formLead}</p>
          <InquiryForm />
        </section>
      </main>
      <Footer />
    </div>
  );
}
