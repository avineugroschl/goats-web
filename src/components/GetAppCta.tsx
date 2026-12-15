"use client";

import { useState } from "react";
import Image from "next/image";
import { QrModal } from "@/components/site/QrModal";
import { APP_CONFIG, getDeviceType, buildStoreUrl } from "@/lib/app-config";
import { trackStoreClick } from "@/lib/analytics";

// The "Get the G.O.A.T.S App" card that appears on the courts list, court
// details, and location hub pages. On desktop it pops the download QR (same
// code the home-page store badges show); on mobile it deep-links to the smart
// /download redirect so the visitor lands in the right store.
export default function GetAppCta({ className }: { className?: string }) {
  const [showQr, setShowQr] = useState(false);

  function handleClick() {
    if (getDeviceType() === "desktop") {
      trackStoreClick("smart_link", "qr_modal");
      setShowQr(true);
    } else {
      const url = buildStoreUrl(APP_CONFIG.smartLinkUrl, {
        utm_source: "website",
        utm_medium: "cta",
      });
      trackStoreClick("smart_link", "get_app_cta", url);
      window.location.href = url;
    }
  }

  return (
    <>
      <div
        className={`flex flex-col gap-4 rounded-card bg-surface-dark p-5 text-white sm:flex-row sm:items-center ${className ?? ""}`}
      >
        <Image
          src="/app-icon.png"
          alt="G.O.A.T.S"
          width={48}
          height={48}
          className="h-12 w-12 flex-shrink-0 rounded-xl"
        />
        {/* Heading plus one line of subtext. Tried as a single line on
            2026-11-27; Avi preferred it with the subtext. */}
        <div className="flex-1">
          <p className="text-[17px] font-bold text-white">
            See who&apos;s playing and much more
          </p>
          <p className="text-sm text-white/75">
            Get an alert when players check in at your favorite courts
          </p>
        </div>
        <button
          onClick={handleClick}
          className="flex-shrink-0 rounded-control bg-teal px-6 py-3 text-center font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Get the G.O.A.T.S App
        </button>
      </div>

      {/* The same QR popup as the top bar and the home page badges. */}
      <QrModal open={showQr} onClose={() => setShowQr(false)} />
    </>
  );
}
