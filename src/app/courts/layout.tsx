import type { Metadata } from "next";

// /courts is a client page, so its title, description and canonical live
// here (2026-12-14; it used to inherit the home page's).
export const metadata: Metadata = {
  title: "Find basketball courts near you",
  description: "Search pickup basketball courts by city or address and see who's checked in right now.",
  alternates: { canonical: "https://www.goatssportsapp.com/courts" },
};

export default function CourtsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
