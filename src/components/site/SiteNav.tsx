"use client";

// The one top bar, on every screen (public pages, sign-in, the listing
// walkthrough, My courts). Modelled on AllTrails: logo at left; at right the
// links, a "Get the app" pill and the account. The layout never changes
// between screens. It stays at the top of the screen as you scroll.
// `overlay` only changes its colours at the very top of a hero photograph.
//
// Account: always a round button at the far end. Signed out it is a person
// icon that goes to sign-in (/my-courts). Signed in it shows the account's
// initial and opens a small menu: the email and Sign out (the BUSINESS
// account, the one that owns listings; see lib/business-auth). That menu is
// the one place to sign out. Signed in, "My courts" is its own link in the
// bar (2026-12-09), not a row in that menu.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "firebase/auth";
import { bizAuth } from "@/lib/firebase";
import { useBusinessAuth } from "@/lib/business-auth";
import { SITE_TXT } from "@/lib/listings/config";
import { getDeviceType } from "@/lib/app-config";
import { trackStoreClick } from "@/lib/analytics";
import { QrModal } from "@/components/site/QrModal";

const T = SITE_TXT.nav;
type Page = "home" | "courts" | "list" | "advertise" | "mine";

const LINKS: { href: string; label: string; page: Page }[] = [
  { href: "/courts", label: T.courts, page: "courts" },
  { href: "/list-a-court", label: T.list, page: "list" },
  { href: "/advertise", label: T.advertise, page: "advertise" },
];

export function SiteNav({
  current,
  overlay = false,
  onNavigate,
}: {
  current?: Page;
  overlay?: boolean; // white-on-photo colours (home hero); same layout
  onNavigate?: () => void; // lets a page save its scroll position before leaving
}) {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const email = user?.email ?? "";
  const [menu, setMenu] = useState(false); // phone menu
  const [account, setAccount] = useState(false); // desktop account menu
  const [qr, setQr] = useState(false);
  const panelId = useId();
  const accountId = useId();
  const accountRef = useRef<HTMLDivElement>(null);

  // The bar has two looks only (Avi, 2026-12-09: it should not keep changing
  // colour). Clear at the very top of a hero photograph; solid cream from the
  // first scroll onward and on every other page. Same layout in both.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  const light = overlay && !scrolled && !menu; // white type on the photograph

  useEffect(() => {
    if (!menu && !account) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setAccount(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (account && accountRef.current && !accountRef.current.contains(e.target as Node)) setAccount(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [menu, account]);

  const leave = () => {
    setMenu(false);
    setAccount(false);
    onNavigate?.();
  };
  // "Get the app": the QR code on a desktop, straight to the store on a phone
  // (/download is the existing smart link, so it also works without script).
  const getApp = (e: React.MouseEvent) => {
    leave();
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (getDeviceType() === "desktop") {
      e.preventDefault();
      trackStoreClick("smart_link", "qr_modal");
      setQr(true);
    }
  };
  const out = () => {
    leave();
    signOut(bizAuth);
  };

  const ring = light ? "focus-visible:outline-white" : "focus-visible:outline-teal-dark";
  const focus = `focus-visible:outline-2 focus-visible:outline-offset-2 ${ring}`;
  const tone = light ? "text-white" : "text-ink";
  const deskLink = `rounded px-1 py-2 text-[15px] font-medium ${tone} underline-offset-[6px] decoration-2 decoration-teal transition-colors duration-150 hover:underline aria-[current=page]:underline ${focus}`;
  const rowLink =
    "flex min-h-12 w-full items-center rounded-control px-3 text-left text-[16px] font-medium text-ink hover:bg-black/[0.05] aria-[current=page]:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-dark";
  const pill =
    "inline-flex h-10 items-center rounded-full bg-teal px-4 text-[15px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 " +
    (light ? "focus-visible:outline-white" : "focus-visible:outline-ink");

  return (
    <header
      // The solid bar's hairline is a shadow, not a border: a transparent
      // border let the photo-state gradient show through as a dark line.
      className={`z-50 transition-[background-color,box-shadow] duration-200 ${overlay ? "fixed inset-x-0 top-0" : "sticky top-0"} ${
        light ? "bg-gradient-to-b from-black/60 to-transparent" : "bg-paper shadow-[0_1px_0_var(--color-line-warm)]"
      }`}
    >
      <nav className="flex h-14 items-center justify-between gap-4 px-5 sm:px-8 lg:h-16 lg:px-10" aria-label="Main">
        {/* The crowned goat and the wordmark are one home link. */}
        <Link href="/" onClick={leave} className={`flex shrink-0 items-center gap-2 rounded-[10px] ${focus}`} aria-current={current === "home" ? "page" : undefined} aria-label="G.O.A.T.S home">
          <Image src="/app-icon.png" alt="" width={64} height={64} className="h-7 w-7 rounded-[7px] lg:h-8 lg:w-8 lg:rounded-[8px]" />
          <span className={`wordmark text-[17px] leading-none lg:text-[20px] ${tone}`}>G.O.A.T.S</span>
        </Link>

        {/* Desktop: links, Get the app, account. Same on every screen. */}
        <div className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={leave} className={deskLink} aria-current={current === l.page ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <a href="/download" onClick={getApp} className={pill}>{T.app}</a>
          {/* Signed in, My courts is a button of its own, right of "Get the
              app": always a plain outline, never filled (Avi, 2026-12-09), so
              the teal pill stays the bar's one filled action and it never
              looks like the black account button. Tried and dropped the same
              day (2026-12-09): filled black, a teal tint, and coral. */}
          {signedIn && (
            <Link
              href="/my-courts"
              onClick={leave}
              aria-current={current === "mine" ? "page" : undefined}
              className={`-ml-4 inline-flex h-10 items-center rounded-full border px-4 text-[15px] font-bold transition-colors duration-150 ${light ? "border-white/70 text-white hover:bg-white/15" : "border-ink/70 text-ink hover:border-ink hover:bg-ink/[0.06] aria-[current=page]:border-ink"} ${focus}`}
            >
              {T.mine}
            </Link>
          )}
          {/* Fixed-width slot so the bar does not shift when the account loads. */}
          <div ref={accountRef} className={`relative flex w-10 justify-end ${signedIn ? "-ml-4" : ""}`}>
            {loading ? null : signedIn ? (
              <>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={account}
                  aria-controls={accountId}
                  aria-label={T.account}
                  onClick={() => setAccount((o) => !o)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-bold uppercase ${light ? "bg-white text-ink" : "bg-ink text-white"} ${focus}`}
                >
                  {email.charAt(0) || "G"}
                </button>
                <div id={accountId} role="menu" hidden={!account} className="absolute right-0 top-full mt-2 w-[260px] rounded-card border border-line-warm bg-white p-2 shadow-[0_16px_40px_-12px_rgba(26,26,26,0.3)]">
                  <p className="truncate px-3 pb-2 pt-1.5 text-[13px] text-text-secondary">{email}</p>
                  <button role="menuitem" type="button" onClick={out} className={rowLink}>{T.signOut}</button>
                  {/* The one way to delete a business account lives with the
                      account, not loose on My courts (Avi, 2026-12-09). */}
                  <Link role="menuitem" href="/my-courts/delete" onClick={leave} className={`${rowLink} mt-1 min-h-10 border-t border-line-warm text-[14px] font-normal text-text-secondary`}>{T.deleteAccount}</Link>
                </div>
              </>
            ) : (
              // Signed out: the same round slot, with a person icon (as AllTrails
              // does), so the account never reads as one more link in the row.
              <Link
                href="/my-courts"
                onClick={leave}
                aria-label={T.signIn}
                title={T.signIn}
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-150 ${light ? "border-white/70 text-white hover:bg-white/15" : "border-line-warm text-ink hover:border-ink"} ${focus}`}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <circle cx="10" cy="7.2" r="3.2" />
                  <path d="M3.8 16.6c.9-2.7 3.3-4.2 6.2-4.2s5.300 1.5 6.200 4.200" />
                </svg>
              </Link>
            )}
          </div>
        </div>

        {/* Phone and tablet: one menu button. */}
        <button
          type="button"
          className={`-mr-2 flex h-11 items-center gap-2 rounded-control px-2 text-[15px] font-medium lg:hidden ${tone} ${focus}`}
          aria-expanded={menu}
          aria-controls={panelId}
          onClick={() => setMenu((o) => !o)}
        >
          {menu ? T.close : T.menu}
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            {menu ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6.5h14M3 13.5h14" />}
          </svg>
        </button>
      </nav>

      <div id={panelId} hidden={!menu} className="absolute inset-x-0 top-full border-b border-line-warm bg-paper px-2 pb-3 pt-1 shadow-[0_12px_24px_-16px_rgba(26,26,26,0.35)] lg:hidden">
        {signedIn && (
          <Link href="/my-courts" onClick={leave} className={rowLink} aria-current={current === "mine" ? "page" : undefined}>{T.mine}</Link>
        )}
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={leave} className={rowLink} aria-current={current === l.page ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
        <a href="/download" onClick={getApp} className={rowLink}>{T.app}</a>
        <div className="mt-1 border-t border-line-warm pt-1">
          {signedIn ? (
            <>
              <p className="truncate px-3 pb-1 pt-2 text-[13px] text-text-secondary">{email}</p>
              <button type="button" onClick={out} className={rowLink}>{T.signOut}</button>
              <Link href="/my-courts/delete" onClick={leave} className={`${rowLink} text-[14px] font-normal text-text-secondary`}>{T.deleteAccount}</Link>
            </>
          ) : (
            <Link href="/my-courts" onClick={leave} className={rowLink}>{T.signIn}</Link>
          )}
        </div>
      </div>
      <QrModal open={qr} onClose={() => setQr(false)} />
    </header>
  );
}
