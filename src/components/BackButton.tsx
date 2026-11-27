"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

// Back arrow that returns to the page the visitor was on, when that page was
// on this site. Someone who arrives straight from a search result (or opens a
// shared link) has no page of ours behind them, so "Back" takes them to the
// given parent page instead of throwing them off the site. (Before
// 2026-11-26 it checked only that the tab had any history at all, which a
// visitor from Google always has, so Back sent them back to Google.)

// Pages moved between inside the site since this tab loaded it. Only used
// where the browser cannot tell us directly (see cameFromThisSite).
let movesInSite = 0;

// Mounted once in the root layout, so every page change is counted.
export function TrackSiteMoves() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else movesInSite++;
  }, [path]);
  return null;
}

function cameFromThisSite(): boolean {
  // Where supported, the browser lists this tab's pages on this site only;
  // any position past the first means one of ours is behind this one.
  const nav = (window as unknown as { navigation?: { currentEntry?: { index?: number } } }).navigation;
  const index = nav?.currentEntry?.index;
  if (typeof index === "number" && index >= 0) return index > 0;
  return movesInSite > 0;
}

export default function BackButton({
  fallback = "/",
  label = "Back",
  className = "",
}: {
  fallback?: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (cameFromThisSite()) router.back();
        else router.push(fallback);
      }}
      className={`inline-flex items-center gap-2 rounded text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark ${className}`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      {label}
    </button>
  );
}
