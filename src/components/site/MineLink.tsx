"use client";

// "My courts", shown only to someone signed in to a business account. Signed
// out, the way in is the account icon in the top bar.

import Link from "next/link";
import { useBusinessAuth } from "@/lib/business-auth";
import { SITE_TXT } from "@/lib/listings/config";

export function MineLink({ className = "", as: Tag = "span" }: { className?: string; as?: "span" | "li" }) {
  const { user } = useBusinessAuth();
  if (!user || user.isAnonymous) return null;
  return (
    <Tag>
      <Link href="/my-courts" className={className}>{SITE_TXT.nav.mine}</Link>
    </Tag>
  );
}
