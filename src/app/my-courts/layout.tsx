import type { Metadata } from "next";

// Signed-in pages: kept out of search results (2026-12-14).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function MyCourtsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
