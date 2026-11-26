"use client";

// "My courts", shown only to someone signed in to a listing account. Signed
// out, the way in is the account icon in the top bar.

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { SITE_TXT } from "@/lib/listings/config";

export function MineLink({ className = "", as: Tag = "span" }: { className?: string; as?: "span" | "li" }) {
  const { user } = useAuth();
  if (!user || user.isAnonymous) return null;
  return (
    <Tag>
      <Link href="/my-courts" className={className}>{SITE_TXT.nav.mine}</Link>
    </Tag>
  );
}
