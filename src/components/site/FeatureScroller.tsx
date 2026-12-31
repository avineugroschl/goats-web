"use client";

// The app in use (the Strava / AllTrails pattern). On desktop one phone stays
// pinned while you scroll past each feature, and its screen changes to match.
// On phones and tablets each feature simply has its own phone. With no script
// the desktop phone shows the first screen and all the text is there.

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Phone } from "@/components/site/Phone";

type Feature = { title: string; body: string; shot: string; alt: string };

export function FeatureScroller({ features }: { features: readonly Feature[] }) {
  const [at, setAt] = useState(0);
  const blocks = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // The feature whose text crosses the middle of the screen is the active one.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    blocks.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-2 lg:gap-16">
      <div className="flex flex-col gap-16 lg:gap-0">
        {features.map((f, i) => (
          <div
            key={f.title}
            data-i={i}
            ref={(el) => { blocks.current[i] = el; }}
            className={`flex flex-col items-center text-center transition-opacity duration-300 lg:min-h-[max(72vh,680px)] lg:items-start lg:justify-center lg:text-left ${at === i ? "" : "lg:opacity-35"}`}
          >
            <h3 className="text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px] lg:text-[48px] 3xl:text-[56px]">{f.title}</h3>
            <p className="mt-3 max-w-[24em] text-[17px] leading-[1.5] text-text-secondary [text-wrap:pretty] sm:text-[20px]">{f.body}</p>
            <Phone src={f.shot} alt={f.alt} className="mt-8 lg:hidden" />
          </div>
        ))}
      </div>

      {/* Desktop: the pinned phone. Screens are stacked and cross-fade. */}
      <div className="hidden lg:block">
        <div className="sticky top-[max(96px,calc(50vh-326px))] 3xl:top-[max(96px,calc(50vh-380px))] flex justify-center">
          <div className="relative w-[300px] rounded-[46px] 3xl:w-[350px] 3xl:rounded-[52px] bg-[#0b0b0b] p-[9px] shadow-[0_30px_60px_-28px_rgba(26,26,26,0.55)] ring-1 ring-black/10">
            <div className="relative aspect-[1206/2622] overflow-hidden rounded-[37px] 3xl:rounded-[43px]">
              {features.map((f, i) => (
                <Image
                  key={f.shot}
                  src={f.shot}
                  alt={at === i ? f.alt : ""}
                  aria-hidden={at === i ? undefined : true}
                  fill
                  sizes="(min-width: 2000px) 350px, 300px"
                  className={`object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${at === i ? "opacity-100" : "opacity-0"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
