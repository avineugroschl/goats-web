"use client";

// My courts: the owner's one page. Listed courts with their state and the one
// action that fits it, then unfinished drafts, then "Add a court". No
// dashboard, no settings.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { SiteNav } from "@/components/site/SiteNav";
import { MAX_DRAFTS, STEPS, TXT } from "@/lib/listings/config";
import { Draft, deleteDraft, listDrafts } from "@/lib/listings/drafts";
import { Listing, listListings, listingState, openPortal, shortDate, startCheckout } from "@/lib/listings/status";

const T = TXT.my;
const S = TXT.status;
const link =
  "rounded text-[14px] font-bold text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark disabled:opacity-50";

const resume =
  "inline-flex h-11 min-w-[132px] items-center justify-center rounded-control bg-teal px-5 text-[15px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-[0.99]";
const quietDelete =
  "h-11 rounded px-2 text-[14px] font-medium text-text-secondary underline-offset-2 transition-colors duration-150 hover:text-coral-dark hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

// One line of status and the actions that go with it, from the listing's state.
function describe(l: Listing): { text: string; tone: "ok" | "warn" | "off"; actions: ("edit" | "view" | "plan" | "keep" | "card" | "again")[] } {
  const st = listingState(l, Date.now());
  switch (st.kind) {
    case "live":
      return { text: st.date ? S.live(shortDate(st.date)) : S.liveNoDate, tone: "ok", actions: ["edit", "view", "plan"] };
    case "ending":
      return { text: st.date ? S.ending(shortDate(st.date)) : S.liveNoDate, tone: "ok", actions: ["edit", "view", "keep"] };
    case "pastDue":
      return { text: S.pastDue(shortDate(st.date)), tone: "warn", actions: ["card", "edit"] };
    case "off":
      return { text: S.off, tone: "off", actions: ["again"] };
    default:
      return { text: S.removed, tone: "off", actions: [] };
  }
}

export default function MyCourtsPage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [asking, setAsking] = useState<string | null>(null); // draft id awaiting delete confirmation
  const [busy, setBusy] = useState<string | null>(null); // listing id with a server call in flight
  const [failed, setFailed] = useState<string | null>(null);

  const refresh = useCallback(async (uid: string) => {
    const [d, l] = await Promise.all([listDrafts(uid).catch(() => []), listListings(uid).catch(() => [])]);
    setDrafts(d);
    setListings(l.filter((x) => x.admin !== "free")); // a court Avi made free is no longer the owner's to manage
  }, []);

  useEffect(() => {
    if (signedIn && user) refresh(user.uid);
  }, [signedIn, user, refresh]);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn title="Sign in to see your courts" showPrice={false} />;
  if (!drafts || !listings) return <PageLoading />;

  // Stripe's pages (billing portal, checkout) for one listing.
  async function leaveFor(id: string, get: () => Promise<{ url: string }>) {
    setBusy(id);
    setFailed(null);
    try {
      window.location.assign((await get()).url);
    } catch {
      setFailed(id);
      setBusy(null);
    }
  }

  const full = drafts.length >= MAX_DRAFTS;
  const tone = { ok: "text-teal-dark", warn: "text-coral-dark", off: "text-text-secondary" };

  return (
    <div className="min-h-dvh bg-paper">
      <SiteNav current="mine" />
      <main className="mx-auto max-w-[640px] px-5 pb-16 pt-8 sm:pt-12">
        <h1 className="mb-6 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">{T.title}</h1>

        {drafts.length === 0 && listings.length === 0 && <p className="mb-6 text-[16px] text-text-secondary">{T.empty}</p>}

        <ul className="flex flex-col gap-3">
          {listings.map((l) => {
            const d = describe(l);
            const portal = () => leaveFor(l.id, () => openPortal({}));
            return (
              <li key={l.id} className="flex gap-4 rounded-card border border-line-warm bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.photo.cardUrl} alt="" className="h-16 w-24 shrink-0 rounded-control object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-bold text-ink">{l.form.name}</p>
                  <p className={`mt-0.5 text-[14px] font-medium ${tone[d.tone]}`}>{d.text}</p>
                  {d.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                      {d.actions.map((a) =>
                        a === "edit" ? (
                          <Link key={a} className={link} href={`/list?edit=${l.id}`}>{T.edit}</Link>
                        ) : a === "view" ? (
                          <Link key={a} className={link} href={`/courts/${l.courtId}`}>{T.view}</Link>
                        ) : a === "again" ? (
                          <button key={a} type="button" className={link} disabled={busy === l.id} onClick={() => leaveFor(l.id, () => startCheckout({ listingId: l.id }))}>
                            {T.again}
                          </button>
                        ) : (
                          <button key={a} type="button" className={link} disabled={busy === l.id} onClick={portal}>
                            {a === "plan" ? T.plan : a === "keep" ? T.keep : T.card}
                          </button>
                        )
                      )}
                    </div>
                  )}
                  {failed === l.id && <p role="alert" className="mt-2 text-[13px] text-coral-dark">{T.errAction}</p>}
                </div>
              </li>
            );
          })}

          {drafts.map((d) => (
            <li key={d.id} className="flex gap-4 rounded-card border border-line-warm bg-white p-4">
              {d.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.photo.cardUrl} alt="" className="h-16 w-24 shrink-0 rounded-control object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold text-ink">{d.form.name.trim() || T.untitled}</p>
                <p className="mt-0.5 text-[14px] text-text-secondary">{T.draft(Math.min(d.step, STEPS.length - 1) + 1, STEPS.length)}</p>
                {asking === d.id ? (
                  <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label={T.removeAsk}>
                    <span className="text-[14px] text-ink">{T.removeAsk}</span>
                    <button type="button" className={link} onClick={async () => { await deleteDraft(d.id); setAsking(null); refresh(user.uid); }}>
                      {T.removeYes}
                    </button>
                    <button type="button" className={link} onClick={() => setAsking(null)}>{T.removeNo}</button>
                  </div>
                ) : (
                  // Continue is the action; Delete sits apart, at the far
                  // edge and quiet, so it is never hit by mistake.
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <Link className={resume} href={`/list?d=${d.id}`}>{T.resume}</Link>
                    <button type="button" className={quietDelete} onClick={() => setAsking(d.id)}>{T.remove}</button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          {full ? (
            <p className="text-[14px] text-text-secondary">{T.full}</p>
          ) : (
            <Link
              href="/list?new=1"
              className="inline-flex h-12 w-full items-center justify-center rounded-control border border-line px-5 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark sm:w-auto"
            >
              {T.add}
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
