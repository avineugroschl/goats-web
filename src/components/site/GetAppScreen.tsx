"use client";

// What a QR scan or a shared link shows (/download and /r/<code>).
//
// Those pages send a phone straight on to its store. The browser tab they
// leave behind used to be a spinner on a dark page that never stopped, which
// looked like something had gone wrong (Avi, 2026-12-20: "looks suspicious").
// Now the tab holds a real page: who this is, and both store buttons. It is
// also what someone sees when an in-app browser blocks the automatic jump,
// so there is always something to tap.

import Image from "next/image";
import Link from "next/link";
import { StoreBadges } from "@/components/site/StoreBadges";
import type { StoreLinkScreen } from "@/lib/analytics";
import { SITE_TXT } from "@/lib/listings/config";

const T = SITE_TXT.store;

export function GetAppScreen({
  links,
  screen,
}: {
  links?: { appStore: string; play: string };
  screen: StoreLinkScreen;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface-dark px-6 py-16 text-center">
      <Image src="/app-icon.png" alt="" width={192} height={192} priority className="h-20 w-20 rounded-[18px]" />
      <h1 className="mt-7 text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">{T.getTitle}</h1>
      <p className="mt-3 max-w-[340px] text-[16px] leading-[1.5] text-white/75 [text-wrap:pretty]">{T.getLead}</p>
      <StoreBadges onDark links={links} screen={screen} className="mt-8 justify-center" />
      <Link
        href="/"
        className="mt-10 rounded text-[15px] font-medium text-white/75 underline decoration-white/30 underline-offset-4 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
      >
        {T.getSite}
      </Link>
    </main>
  );
}
