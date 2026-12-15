"use client";

// Plan: what this court costs, the one button for each part, and taking the
// court down. Billing itself (card, receipts, cancel) is Stripe's page.
// A court can always come off the app, paid or not, and a listing can always
// be deleted (Avi, 2026-12-09). A claimed court is G.O.A.T.S's own, so its
// owner can stop managing it but not remove it.

import { useState } from "react";
import Link from "next/link";
import { box, card, cardTitle, courtStatus, useCourt, useBackFromAway } from "@/components/owners/CourtShell";
import { primaryLink, quietLink } from "@/components/owners/links";
import { LISTING_PRICE, TXT } from "@/lib/listings/config";
import { OWN, TOOLS_PRICE } from "@/lib/owners/config";
import { listingState, openPortal, ownerListingAction, shortDate, startCheckout } from "@/lib/listings/status";
import { leaveCourt, toolsState } from "@/lib/owners/status";

const D = OWN.dash;
const small = "h-10 px-4 text-[15px] shrink-0 disabled:opacity-50";
const danger = "inline-flex h-10 shrink-0 items-center justify-center rounded-control border border-coral-dark/40 px-4 text-[15px] font-bold text-coral-dark transition-colors duration-150 hover:bg-coral-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark disabled:opacity-50";
const row = "flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5";

export default function PlanPage() {
  const { home, reload } = useCourt();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  const st = home.listing ? listingState(home.listing, Date.now()) : null;
  const ts = toolsState(home.tools, Date.now());
  const status = courtStatus(home);

  useBackFromAway(() => setBusy(false));
  async function leaveFor(get: () => Promise<{ url: string }>) {
    setBusy(true);
    setFailed(false);
    try {
      window.location.assign((await get()).url);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  async function act(fn: () => Promise<unknown>, then?: () => void) {
    setBusy(true);
    setFailed(false);
    try {
      await fn();
      if (then) then(); else await reload();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      setAsking(false);
    }
  }
  const portal = (label: string, strong = false) => (
    <button type="button" disabled={busy} onClick={() => leaveFor(() => openPortal({}))} className={`${strong ? primaryLink : quietLink} ${small}`}>{label}</button>
  );

  const toolsLine =
    ts.kind === "on" ? (ts.date ? D.toolsOn(shortDate(ts.date)) : D.toolsOnNoDate)
    : ts.kind === "ending" ? (ts.date ? D.toolsEnding(shortDate(ts.date)) : D.toolsOnNoDate)
    : ts.kind === "pastDue" ? D.toolsPastDue(shortDate(ts.date))
    : D.toolsOff;
  const toolsPaid = ts.kind !== "off"; // on, ending or past due
  const open = home.listing && !home.listing.admin; // a listing that is still the owner's to change
  const confirm = (ask: string, yes: string, run: () => void) => (
    <span className="flex flex-wrap items-center gap-3 sm:shrink-0 sm:flex-nowrap" role="group" aria-label={ask}>
      <span className="text-[14px] font-medium text-ink sm:whitespace-nowrap">{ask}</span>
      <button type="button" disabled={busy} className={danger} onClick={run}>{yes}</button>
      <button type="button" className={`${quietLink} ${small}`} onClick={() => setAsking(false)}>{D.delNo}</button>
    </span>
  );

  return (
    <div>
      <section className={card}>
        <h2 className={cardTitle}>{D.planTitle}</h2>
        <div className={`${box} mt-4 divide-y divide-line`}>
          <div className={row}>
            <div>
              <p className="text-[16px] font-bold text-ink">{D.planListing}{home.listing ? `, ${LISTING_PRICE.label}` : ""}</p>
              <p className={`mt-0.5 text-[15px] ${status.warn ? "text-coral-dark" : "text-text-secondary"}`}>{home.listing ? status.text : D.planFree}</p>
            </div>
            {home.listing && st && (
              st.kind === "off" ? (
                <button type="button" disabled={busy} onClick={() => leaveFor(() => startCheckout({ listingId: home.listing!.id }))} className={`${primaryLink} ${small}`}>{TXT.my.again}</button>
              ) : st.kind === "pastDue" ? portal(TXT.my.card, true)
              : st.kind === "ending" ? portal(TXT.my.keep)
              : st.kind === "live" || st.kind === "hidden" ? portal(TXT.my.plan)
              : null
            )}
          </div>
          <div className={row}>
            <div>
              <p className="text-[16px] font-bold text-ink">{D.planTools}, {TOOLS_PRICE.label}</p>
              <p className={`mt-0.5 text-[15px] ${ts.kind === "pastDue" ? "text-coral-dark" : "text-text-secondary"}`}>{toolsLine}</p>
              {toolsPaid && home.listing && <p className="mt-0.5 text-[14px] text-text-secondary">{D.toolsWithListing}</p>}
            </div>
            {ts.kind === "off" ? (
              <Link href={`/my-courts/c/${home.courtId}/announcements`} className={`${quietLink} ${small}`}>{D.addTools}</Link>
            ) : ts.kind === "pastDue" ? portal(TXT.my.card, true)
            : portal(TXT.my.plan)}
          </div>
        </div>
      </section>

      {(open || !home.listing) && (
        <section className={card}>
          <h2 className={cardTitle}>{D.removeTitle}</h2>
          <div className={`${box} mt-4 divide-y divide-line`}>
            {open && st && st.kind !== "off" && (
              <div className={row}>
                <div className="max-w-[36em]">
                  <p className="text-[16px] font-bold text-ink">{home.listing!.hidden ? D.show : D.hide}</p>
                  <p className="mt-0.5 text-[15px] text-text-secondary">{home.listing!.hidden ? D.showBody : D.hideBody}{toolsPaid ? ` ${D.hideTools}` : ""}</p>
                </div>
                <button type="button" disabled={busy} className={`${home.listing!.hidden ? primaryLink : quietLink} ${small}`} onClick={() => act(() => ownerListingAction({ listingId: home.listing!.id, action: home.listing!.hidden ? "show" : "hide" }))}>
                  {home.listing!.hidden ? D.show : D.hide}
                </button>
              </div>
            )}
            {open ? (
              <div className={row}>
                <div className="max-w-[36em]">
                  <p className="text-[16px] font-bold text-ink">{D.del}</p>
                  <p className="mt-0.5 text-[15px] text-text-secondary">{D.delBody}{toolsPaid ? ` ${D.delTools}` : ""}</p>
                </div>
                {asking
                  ? confirm(D.delAsk, D.delYes, () => act(() => ownerListingAction({ listingId: home.listing!.id, action: "delete", confirm: true }), () => window.location.assign("/my-courts?all=1")))
                  : <button type="button" className={danger} onClick={() => setAsking(true)}>{D.del}</button>}
              </div>
            ) : (
              <div className={row}>
                <div className="max-w-[36em]">
                  <p className="text-[16px] font-bold text-ink">{D.leave}</p>
                  <p className="mt-0.5 text-[15px] text-text-secondary">{D.leaveBody}</p>
                </div>
                {asking
                  ? confirm(D.leaveAsk, D.leaveYes, () => act(() => leaveCourt({ courtId: home.courtId, confirm: true }), () => window.location.assign("/my-courts?all=1")))
                  : <button type="button" className={danger} onClick={() => setAsking(true)}>{D.leave}</button>}
              </div>
            )}
          </div>
        </section>
      )}
      {failed && <p role="alert" className="mt-4 text-[14px] text-coral-dark">{D.errAction}</p>}
    </div>
  );
}
