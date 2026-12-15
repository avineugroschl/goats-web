"use client";

// The footer's way in to the business account: "My courts" when signed in,
// "Business sign in" when not. This is the one standing sign-in link on the
// site (Avi, 2026-12-14: no account icon in the top bar, so players are not
// led to a sign-in that is only for facilities).

import Link from "next/link";
import { useBusinessAuth } from "@/lib/business-auth";
import { SITE_TXT } from "@/lib/listings/config";

export function MineLink({ className = "", as: Tag = "span" }: { className?: string; as?: "span" | "li" }) {
  const { user, loading } = useBusinessAuth();
  if (loading) return null;
  const signedIn = Boolean(user && !user.isAnonymous);
  return (
    <Tag>
      <Link href="/my-courts" className={className}>{signedIn ? SITE_TXT.nav.mine : SITE_TXT.nav.bizSignIn}</Link>
    </Tag>
  );
}
