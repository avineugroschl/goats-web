// Link styles for the owner screens. A plain module (no "use client") so
// server pages can share them; same look as the listing flow's buttons.
export const primaryLink =
  "inline-flex h-12 items-center justify-center rounded-control bg-teal px-5 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
// "Get verified": teal like the other main buttons, with a black border so
// it is not a twin of the borderless "Get the app" pill in the top bar
// (Avi, 2026-12-09; an all-black version was tried and dropped).
export const darkLink =
  "inline-flex h-12 items-center justify-center gap-2 rounded-control border-2 border-ink bg-teal px-5 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
export const quietLink =
  "inline-flex h-12 items-center justify-center rounded-control border border-line px-5 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
export const textLink =
  "rounded text-[14px] font-bold text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark disabled:opacity-50";
