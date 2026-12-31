"use client";

// A row of real court cards you can page through (AllTrails' "Local
// favorites" row): swipe or scroll it, or use the arrows on desktop.

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SiteCourt } from "@/lib/site/courts";

export function CourtRow({ title, courts, prev, next }: { title: string; courts: readonly SiteCourt[]; prev: string; next: string }) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const page = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: calm ? "auto" : "smooth" });
  };
  const arrow =
    "flex h-11 w-11 items-center justify-center rounded-full border border-line-warm bg-white text-ink transition-[border-color,opacity] duration-150 hover:border-ink disabled:opacity-35 disabled:hover:border-line-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

  return (
    <section className="mx-auto max-w-site px-5 pb-12 pt-10 sm:px-8 lg:pb-20 lg:pt-12">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-[22px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[30px]">{title}</h2>
        <div className="hidden gap-2 lg:flex">
          <button type="button" className={arrow} aria-label={prev} disabled={edge.start} onClick={() => page(-1)}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" /></svg>
          </button>
          <button type="button" className={arrow} aria-label={next} disabled={edge.end} onClick={() => page(1)}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.5 4.5L13 10l-5.5 5.5" /></svg>
          </button>
        </div>
      </div>
      <ul ref={row} className="-mx-5 mt-5 flex snap-x scroll-pl-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-pl-8 sm:px-8 lg:mx-0 lg:scroll-pl-0 lg:gap-5 lg:px-0 [&::-webkit-scrollbar]:hidden">
        {courts.map((c) => (
          <li key={c.id} className="group w-[264px] shrink-0 snap-start lg:w-[calc((100%-60px)/4)] 3xl:w-[calc((100%-80px)/5)]">
            <div className="overflow-hidden rounded-card bg-surface-variant">
              <Image
                src={c.photo}
                alt={c.alt}
                width={c.width}
                height={c.height}
                sizes="(min-width: 2000px) 420px, (min-width: 1024px) 320px, 264px"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none"
                style={{ objectPosition: c.focus }}
              />
            </div>
            <p className="mt-3 truncate text-[17px] font-bold leading-[1.25] text-ink">{c.name}</p>
            <p className="text-[14px] leading-[1.4] text-text-secondary">{c.area}</p>
            <p className="text-[14px] leading-[1.4] text-text-secondary">{c.details.join(" · ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
