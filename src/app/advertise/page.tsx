import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { PhotoHero, heroH1, heroLead } from "@/components/site/PhotoHero";
import { Reveal } from "@/components/site/Reveal";
import { primaryLink } from "@/components/site/styles";
import { SITE_TXT } from "@/lib/listings/config";
import { InquiryForm } from "./InquiryForm";

// Advertising page. It explains who it is for and takes an inquiry; there is
// no self-serve purchase (Avi, 2026-11-24), so it only describes what exists
// and leads into a conversation.

const T = SITE_TXT.ad;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "https://www.goatssportsapp.com/advertise" },
};

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8";
const h2 = "text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[30px]";

export default function AdvertisePage() {
  return (
    <div className="bg-paper text-ink">
      <main>
        <PhotoHero current="advertise" src="/site/ball-shadow-wide.jpg" alt={T.photoAlt} position="object-[50%_30%] lg:object-[50%_38%]" scrim="bg-black/40">
          <h1 className={heroH1}>{T.h1}</h1>
          <p className={heroLead}>{T.lead}</p>
          <a href="#inquiry" className={`${primaryLink} mt-7`}>{T.cta}</a>
        </PhotoHero>

        {/* Why advertise, and what with. */}
        <section data-reveal>
          <div className={`${wrap} py-14 lg:py-24`}>
            <h2 className="max-w-[16em] text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance] sm:text-[40px] lg:text-[52px] lg:leading-[1.05]">{T.whyTitle}</h2>
            <p className="mt-4 max-w-[34em] text-[18px] leading-[1.5] text-text-secondary [text-wrap:pretty] sm:text-[20px]">{T.whyBody}</p>
            <h3 className="sr-only">{T.whatTitle}</h3>
            <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10 lg:mt-14">
              {T.whats.map((w) => (
                <li key={w.title} className="border-t-2 border-ink pt-5">
                  <p className="text-[21px] font-bold leading-[1.2] text-ink">{w.title}</p>
                  <p className="mt-2 text-[17px] leading-[1.5] text-text-secondary">{w.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="inquiry" className="scroll-mt-20">
          <div className="mx-auto max-w-[680px] px-5 pb-16 pt-2 sm:px-8 lg:pb-24 lg:pt-0">
            <h2 className={`${h2} mb-6 sm:text-[36px]`}>{T.formTitle}</h2>
            <InquiryForm />
          </div>
        </section>
      </main>
      <Footer />
      <Reveal />
    </div>
  );
}
