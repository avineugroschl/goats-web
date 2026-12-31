import type { Metadata } from "next";
import Image from "next/image";
import Footer from "@/components/Footer";
import { CourtRow } from "@/components/site/CourtRow";
import { FeatureScroller } from "@/components/site/FeatureScroller";
import { Reveal } from "@/components/site/Reveal";
import { PhotoHero, heroH1, heroLead } from "@/components/site/PhotoHero";
import { StoreBadges } from "@/components/site/StoreBadges";
import { SITE_TXT } from "@/lib/listings/config";
import { HOME_COURTS } from "@/lib/site/courts";

// Home page: for a basketball player deciding whether to download the app.
// Modelled on the AllTrails home page: a full-bleed photograph with the top
// bar over it and the headline centred, a row of real places, then the app
// shown in use. The download is the only action it pushes. See DESIGN.md.

const T = SITE_TXT.home;
const wrap = "mx-auto max-w-site px-5 sm:px-8";
const h2 = "text-[30px] font-bold leading-[1.1] tracking-[-0.02em] [text-wrap:balance] sm:text-[40px]";

// One line icon per point, in the order of T.pitch: a bolt (spontaneous),
// players, a tick (simple).
const PITCH_ICONS = [
  <path key="bolt" d="M13 3L5 13.500h6L10 21l8.500-11h-6L13 3z" />,
  <g key="players"><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.900 1.500 5.500 4.500" /><circle cx="17" cy="9" r="2.4" /><path d="M16 14.600c2.400.200 4 1.500 4.600 4" /></g>,
  <g key="simple"><circle cx="12" cy="12" r="9" /><path d="M8 12.500l2.800 2.800L16 9.500" /></g>,
];

// The root layout no longer sets a canonical for every page (2026-12-14).
export const metadata: Metadata = { alternates: { canonical: "https://www.goatssportsapp.com" } };

export default function Home() {
  return (
    <div className="bg-paper text-ink">
      <main>
        <PhotoHero current="home" src="/site/hero-pickup.jpg" alt={T.heroAlt} position="object-[50%_55%]">
          <h1 className={heroH1}>{T.h1}</h1>
          <p className={`${heroLead} max-w-[34em] sm:text-[19px] 3xl:text-[23px]`}>{T.lead}</p>
          <StoreBadges onDark className="mt-7 justify-center" />
        </PhotoHero>

        {/* Real courts, as the app lists them. A showcase, not a doorway:
            the web directory has little to offer, so nothing here links to it. */}
        <CourtRow title={T.courtsTitle} courts={HOME_COURTS} prev={T.rowPrev} next={T.rowNext} />

        {/* The app in use: a pinned phone whose screen changes per feature. */}
        <section className="border-t border-line-warm">
          <div className={`${wrap} py-14 lg:pb-20 lg:pt-24`}>
            <h2 className={`${h2} mx-auto max-w-[16em] text-center text-ink lg:text-[52px] lg:leading-[1.05] 3xl:text-[60px]`} data-reveal>{T.featuresTitle}</h2>
            <div className="mt-12 lg:mt-20">
              <FeatureScroller features={T.features} />
            </div>
          </div>
        </section>

        {/* What makes the app different: three points, each with an icon.
            After the phones, so the icons do not sit in a grid under the
            court photos. */}
        <section aria-label={T.pitchLabel} data-reveal>
          <ul className={`${wrap} grid gap-10 pb-16 pt-10 text-center sm:grid-cols-3 sm:gap-8 lg:pb-24 lg:pt-20`}>
            {T.pitch.map((pt, i) => (
              <li key={pt.title} className="flex flex-col items-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-light text-teal-dark">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {PITCH_ICONS[i]}
                  </svg>
                </span>
                <h3 className="mt-4 text-[21px] font-bold leading-[1.2] text-ink">{pt.title}</h3>
                <p className="mt-1.5 max-w-[17em] text-[17px] leading-[1.45] text-text-secondary [text-wrap:pretty]">{pt.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Notifications and the download, together. */}
        <section className="bg-surface-dark text-white">
          <div className={`${wrap} flex flex-col items-center py-16 text-center lg:py-24`} data-reveal>
            <Image src="/app-icon.png" alt={T.iconAlt} width={176} height={176} className="h-[84px] w-[84px] rounded-[20px]" />
            <h2 className={`${h2} mt-7 max-w-[16em] lg:text-[48px]`}>{T.favTitle}</h2>
            <StoreBadges onDark className="mt-8 justify-center" />
            <p className="mt-5 text-[15px] text-white/70">{T.closeTitle}</p>
          </div>
        </section>
      </main>
      <Footer />
      <Reveal />
    </div>
  );
}
