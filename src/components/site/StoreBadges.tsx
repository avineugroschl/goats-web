"use client";

// The two official store badges, at the same height, with the real store
// links. On a phone a tap goes straight to the store. On a desktop it opens
// the download QR code (same behaviour as before) and the links stay available
// inside it and by keyboard or right-click.

import { useState } from "react";
import { QrModal } from "@/components/site/QrModal";
import { APP_CONFIG, buildStoreUrl, getDeviceType } from "@/lib/app-config";
import { trackStoreClick, type StoreLinkScreen } from "@/lib/analytics";
import { SITE_TXT } from "@/lib/listings/config";

const T = SITE_TXT.store;
const utm = { utm_source: "website", utm_medium: "badge" };
const APP_STORE = buildStoreUrl(APP_CONFIG.appStoreUrl, utm);
const PLAY = buildStoreUrl(APP_CONFIG.playStoreUrl, utm);

export function StoreBadges({
  className = "",
  onDark = false,
  links,
  screen = "home_badge",
}: {
  className?: string;
  onDark?: boolean;
  /** Store links to use in place of the site's usual ones (the QR and
   *  referral pages carry their own tracking details on them). */
  links?: { appStore: string; play: string };
  /** Which surface a phone tap is counted under. */
  screen?: StoreLinkScreen;
}) {
  const [qr, setQr] = useState(false);
  const appStore = links?.appStore ?? APP_STORE;
  const play = links?.play ?? PLAY;
  function tap(e: React.MouseEvent, store: "app_store" | "play_store", url: string) {
    // Let modified clicks (new tab and so on) through as ordinary links.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (getDeviceType() === "desktop") {
      e.preventDefault();
      trackStoreClick(store, "qr_modal");
      setQr(true);
    } else {
      trackStoreClick(store, screen, url);
    }
  }

  const badge = `block rounded-[9px] transition-opacity duration-150 hover:opacity-85 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 ${onDark ? "focus-visible:outline-teal" : "focus-visible:outline-teal-dark"}`;
  const img = "block h-[46px] w-auto sm:h-[52px]";
  return (
    <>
      <div className={`flex flex-wrap items-center gap-3 ${className}`}>
        <a href={appStore} className={badge} onClick={(e) => tap(e, "app_store", appStore)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/badge-app-store.svg" alt={T.appStoreAlt} width={156} height={52} className={img} draggable={false} />
        </a>
        <a href={play} className={badge} onClick={(e) => tap(e, "play_store", play)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/badge-google-play.svg" alt={T.playAlt} width={175} height={52} className={img} draggable={false} />
        </a>
      </div>

      <QrModal open={qr} onClose={() => setQr(false)} />
    </>
  );
}
