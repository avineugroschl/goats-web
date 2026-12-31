import Image from "next/image";
import { ReactNode } from "react";
import { SiteNav } from "@/components/site/SiteNav";

// The hero every landing page shares (home, facility, advertising): a
// full-bleed photograph with the top bar laid over it and the page's
// headline and action centred in white. One system, three photographs.

export function PhotoHero({
  current,
  src,
  alt,
  position, // object-position classes that keep the photo's subject in frame
  scrim = "bg-black/45",
  compact = false,
  onNavigate,
  children,
}: {
  current: "home" | "courts" | "list" | "advertise";
  src: string;
  alt: string;
  position: string;
  scrim?: string;
  compact?: boolean; // shorter, words at the bottom so the photo's subject shows above them
  onNavigate?: () => void;
  children: ReactNode;
}) {
  return (
    <>
    {/* Outside the section on purpose: the section is its own stacking layer
        (isolate), and a bar inside it ends up underneath later content. */}
    <SiteNav current={current} overlay onNavigate={onNavigate} />
    <section data-hero className="relative isolate overflow-hidden bg-surface-dark">
      <Image src={src} alt={alt} fill priority sizes="100vw" className={`hero-photo -z-10 object-cover ${position}`} />
      <div className={`absolute inset-0 -z-10 ${scrim}`} aria-hidden="true" />
      {/* Same height on every landing page; `compact` for the directory. */}
      <div className={`hero-rise mx-auto flex max-w-site flex-col items-center px-5 pt-[88px] text-center sm:px-8 lg:pt-[104px] ${compact ? "min-h-[400px] justify-end pb-10 lg:min-h-[460px] lg:pb-12 3xl:min-h-[560px]" : "min-h-[540px] justify-center pb-16 lg:min-h-[min(660px,76vh)] lg:pb-20 3xl:min-h-[min(860px,70vh)]"}`}>{children}</div>
    </section>
    </>
  );
}

// Headline and lead for every photo hero. One wide face (Archivo) on all of
// them, so the pages read as one site; see DESIGN.md.
export const heroH1 =
  "max-w-[15em] font-[family-name:var(--font-headline)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.01em] text-white [font-stretch:125%] [text-wrap:balance] sm:text-[42px] lg:text-[52px] 3xl:text-[68px]";
export const heroLead = "mt-4 max-w-[30em] text-[18px] leading-[1.45] text-white [text-wrap:balance] sm:text-[20px] 3xl:text-[23px]";
