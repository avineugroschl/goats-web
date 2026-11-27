import type { ReactNode } from "react";

// Icon, short title, one sentence: the Nextdoor for Business pattern the two
// business pages are modelled on (2026-11-27). Shared so the facility page and
// the advertising page read as one family. `icons` holds the inner SVG of a
// 24px line icon for each item, in the same order as `items`.
export function IconPoints({
  items,
  icons,
  className = "",
  spread = false,
}: {
  items: readonly { title: string; body: string }[];
  icons: ReactNode[];
  className?: string;
  // Three across from md up: first item left, middle centred, last right
  // (advertising page; short items otherwise hug the left of their column).
  spread?: boolean;
}) {
  const place = spread ? "md:[&:nth-child(2)]:justify-center md:[&:nth-child(3)]:justify-end" : "";
  return (
    <ul className={`grid gap-8 ${className}`}>
      {items.map((it, i) => (
        <li key={it.title} className={`flex gap-4 ${place}`}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-light text-teal-dark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {icons[i]}
            </svg>
          </span>
          <div>
            <h3 className="text-[18px] font-bold leading-[1.25] text-ink [text-wrap:balance]">{it.title}</h3>
            <p className="mt-1 text-[16px] leading-[1.5] text-text-secondary [text-wrap:pretty]">{it.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
