"use client";

// The download QR code, shown on desktop when someone asks for the app (the
// "Get the app" button in the top bar, or a store badge). Just a title and
// the code.

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { SITE_TXT } from "@/lib/listings/config";

const T = SITE_TXT.store;

export function QrModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  // Drawn at the end of the page, not where the button is. Opened from the
  // home page badges it used to sit inside the hero, whose contents rise in,
  // so there (and only there) the popup glided up. Now it appears the same
  // way from everywhere. (Found by Avi, 2026-11-27.)
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={T.qrTitle} className="relative w-full max-w-[340px] rounded-card bg-surface-dark px-8 pb-9 pt-10 text-center" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={SITE_TXT.nav.close}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-teal"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
        <p className="whitespace-nowrap text-[20px] font-bold leading-tight text-white">{T.qrTitle}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/qr-download.png" alt="" width={224} height={224} className="mx-auto mt-6 h-56 w-56 rounded-control" />
      </div>
    </div>,
    document.body
  );
}
