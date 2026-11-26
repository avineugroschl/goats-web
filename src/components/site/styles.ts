// Link styles shared by the public pages. Kept out of the client components
// so server pages can import the plain strings.

// The site's one primary action: brand teal, used once per view.
export const primaryLink =
  "inline-flex h-12 items-center justify-center rounded-control bg-teal px-6 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-[0.99]";

// Quiet text link used across the public pages.
export const textLink =
  "rounded text-[16px] font-bold text-ink underline decoration-2 underline-offset-4 decoration-ink/25 transition-colors duration-150 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
