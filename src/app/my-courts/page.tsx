"use client";

// My courts: the owner's one page. Every court this account runs (paid
// listings and claimed courts) with its state and the actions that fit it,
// then open requests, then unfinished drafts, then "Add a court". No
// dashboard, no settings: venue tools have their own page per court.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { bizDb } from "@/lib/firebase";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { SiteNav } from "@/components/site/SiteNav";
import { MAX_DRAFTS, STEPS, TXT } from "@/lib/listings/config";
import { OWN } from "@/lib/owners/config";
import { Draft, deleteDraft, listDrafts } from "@/lib/listings/drafts";
import { Listing, listListings, listingState, openPortal, shortDate, startCheckout } from "@/lib/listings/status";
import { OwnerRequest, ToolsMirror, listMyRequests, listMyTools, toolsState, withdrawRequest } from "@/lib/owners/status";
import { textLink as link } from "@/components/owners/links";

const T = TXT.my;
const S = TXT.status;
const O = OWN.my;

const resume =
  "inline-flex h-11 min-w-[132px] items-center justify-center rounded-control bg-teal px-5 text-[15px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-[0.99]";
const quietDelete =
  "h-11 rounded px-2 text-[14px] font-medium text-text-secondary underline-offset-2 transition-colors duration-150 hover:text-coral-dark hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
const toneClass = { ok: "text-teal-dark", warn: "text-coral-dark", off: "text-text-secondary" };

type Action = { key: string; label: string; href?: string; run?: () => void };
type Tone = keyof typeof toneClass;

// One line of status and the actions that go with it, from the listing's state.
function describe(l: Listing): { text: string; tone: Tone; actions: ("edit" | "view" | "plan" | "keep" | "card" | "again")[] } {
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

// The venue tools line under a court, when they are on (or failing).
function toolsLine(t: ToolsMirror | undefined): { text: string; tone: Tone } | null {
  const st = toolsState(t, Date.now());
  if (st.kind === "on" || st.kind === "ending") return { text: O.toolsOn, tone: "ok" };
  if (st.kind === "pastDue") return { text: OWN.tools.pastDue(shortDate(st.date)), tone: "warn" };
  return null;
}

function Row({
  photo, name, badge, lines, actions, busy, failed, children,
}: {
  photo?: string | null;
  name: string;
  badge?: boolean;
  lines: { text: string; tone: Tone }[];
  actions: Action[];
  busy?: boolean;
  failed?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex gap-4 rounded-card border border-line-warm bg-white p-4">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-16 w-24 shrink-0 rounded-control object-cover" />
      ) : (
        <span className="h-16 w-24 shrink-0 rounded-control bg-surface-variant" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="line-clamp-2 text-[17px] font-bold leading-[1.25] text-ink">{name}</span>
          {badge && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-light px-2 py-0.5 text-[12px] font-bold text-teal-dark">
              <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
              {O.verified}
            </span>
          )}
        </p>
        {lines.map((l) => (
          <p key={l.text} className={`mt-0.5 text-[14px] font-medium ${toneClass[l.tone]}`}>{l.text}</p>
        ))}
        {children}
        {actions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {actions.map((a) =>
              a.href ? (
                <Link key={a.key} className={link} href={a.href}>{a.label}</Link>
              ) : (
                <button key={a.key} type="button" className={link} disabled={busy} onClick={a.run}>{a.label}</button>
              )
            )}
          </div>
        )}
        {failed && <p role="alert" className="mt-2 text-[13px] text-coral-dark">{T.errAction}</p>}
      </div>
    </li>
  );
}

type Owned = { courtId: string; name: string; photo: string | null; ownerAccountId: string | null };

export default function MyCourtsPage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [requests, setRequests] = useState<OwnerRequest[]>([]);
  const [tools, setTools] = useState<Record<string, ToolsMirror>>({});
  const [courts, setCourts] = useState<Record<string, Owned>>({});
  const [asking, setAsking] = useState<string | null>(null); // draft or request id awaiting confirmation
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const refresh = useCallback(async (uid: string) => {
    const [d, l, r, t] = await Promise.all([
      listDrafts(uid).catch(() => []),
      listListings(uid).catch(() => []),
      listMyRequests(uid).catch(() => []),
      listMyTools(uid).catch(() => ({})),
    ]);
    const mineListings = l.filter((x) => x.admin !== "free"); // a court Avi made free is no longer the owner's to manage
    // The court docs this account runs or asked for: the verified badge
    // (`ownerAccountId`, the one owner field) and the current photo and name.
    const ids = [...new Set([...mineListings.map((x) => x.courtId), ...r.filter((x) => x.status === "approved" || x.status === "pending").map((x) => x.courtId)])];
    const docs = await Promise.all(ids.map((id) => getDoc(doc(bizDb, "courts", id)).catch(() => null)));
    const byId: Record<string, Owned> = {};
    docs.forEach((s, i) => {
      if (!s?.exists()) return;
      byId[ids[i]] = {
        courtId: ids[i],
        name: String(s.get("name") || ""),
        photo: (s.get("photoUrlCard") as string) || (s.get("photoUrl") as string) || null,
        ownerAccountId: (s.get("ownerAccountId") as string) || null,
      };
    });
    setDrafts(d);
    setListings(mineListings);
    setRequests(r);
    setTools(t);
    setCourts(byId);
  }, []);

  useEffect(() => {
    if (signedIn && user) refresh(user.uid);
  }, [signedIn, user, refresh]);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn title="Sign in to see your courts" />;
  if (!drafts || !listings) return <PageLoading />;
  const uid = user.uid;

  // Stripe's pages (billing portal, checkout) for one court.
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

  const isOwner = (courtId: string) => courts[courtId]?.ownerAccountId === uid;
  const pendingFor = (courtId: string) => requests.find((r) => r.courtId === courtId && r.status === "pending");
  const claimed = requests.filter((r) => r.kind === "claim" && r.status === "approved" && isOwner(r.courtId));
  const pendingClaims = requests.filter((r) => r.kind === "claim" && r.status === "pending");
  const full = drafts.length >= MAX_DRAFTS;
  const nothing = drafts.length === 0 && listings.length === 0 && claimed.length === 0 && pendingClaims.length === 0;

  const cancelControls = (r: OwnerRequest) =>
    asking === r.id ? (
      <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label={O.cancelAsk}>
        <span className="text-[14px] text-ink">{O.cancelAsk}</span>
        <button type="button" className={link} onClick={async () => { await withdrawRequest({ requestId: r.id }).catch(() => null); setAsking(null); refresh(uid); }}>
          {O.cancelYes}
        </button>
        <button type="button" className={link} onClick={() => setAsking(null)}>{O.cancelNo}</button>
      </div>
    ) : null;

  return (
    <div className="min-h-dvh bg-paper">
      <SiteNav current="mine" />
      <main className="mx-auto max-w-[640px] px-5 pb-16 pt-8 sm:pt-12">
        <h1 className="mb-6 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">{T.title}</h1>

        {nothing && <p className="mb-6 text-[16px] text-text-secondary">{T.empty}</p>}

        <ul className="flex flex-col gap-3">
          {listings.map((l) => {
            const d = describe(l);
            const owner = isOwner(l.courtId);
            const pending = pendingFor(l.courtId);
            const live = d.tone !== "off";
            const actions: Action[] = d.actions.map((a) =>
              a === "edit" ? { key: a, label: T.edit, href: `/list?edit=${l.id}` }
              : a === "view" ? { key: a, label: T.view, href: `/courts/${l.courtId}` }
              : a === "again" ? { key: a, label: T.again, run: () => leaveFor(l.id, () => startCheckout({ listingId: l.id })) }
              : { key: a, label: a === "plan" ? T.plan : a === "keep" ? T.keep : T.card, run: () => leaveFor(l.id, () => openPortal({})) }
            );
            if (live && owner) actions.push({ key: "tools", label: O.tools, href: `/my-courts/tools?court=${l.courtId}` });
            if (live && !owner && !pending) actions.push({ key: "verify", label: O.getVerified, href: `/my-courts/verify?listing=${l.id}` });
            const lines = [{ text: d.text, tone: d.tone }];
            const tl = owner ? toolsLine(tools[l.courtId]) : null;
            if (tl) lines.push(tl);
            if (pending && live) lines.push({ text: O.verifyPending, tone: "off" });
            return (
              <Row key={l.id} photo={l.photo.cardUrl} name={l.form.name} badge={owner} lines={lines} actions={asking === pending?.id ? [] : pending && live ? [...actions, { key: "cancel", label: O.cancelRequest, run: () => setAsking(pending.id) }] : actions} busy={busy === l.id} failed={failed === l.id}>
                {pending && cancelControls(pending)}
              </Row>
            );
          })}

          {claimed.map((r) => {
            const c = courts[r.courtId];
            const lines: { text: string; tone: Tone }[] = [{ text: O.claimOwned, tone: "ok" }];
            const tl = toolsLine(tools[r.courtId]);
            if (tl) lines.push(tl);
            return (
              <Row
                key={r.id}
                photo={c?.photo}
                name={c?.name || r.courtName}
                badge
                lines={lines}
                actions={[
                  { key: "edit", label: O.editDetails, href: `/my-courts/court?court=${r.courtId}` },
                  { key: "view", label: T.view, href: `/courts/${r.courtId}` },
                  { key: "tools", label: O.tools, href: `/my-courts/tools?court=${r.courtId}` },
                ]}
              />
            );
          })}

          {pendingClaims.map((r) => (
            <Row
              key={r.id}
              photo={courts[r.courtId]?.photo}
              name={r.courtName}
              lines={[{ text: O.claimPending, tone: "off" }]}
              actions={asking === r.id ? [] : [{ key: "cancel", label: O.cancelRequest, run: () => setAsking(r.id) }]}
            >
              {cancelControls(r)}
            </Row>
          ))}

          {drafts.map((d) => (
            <li key={d.id} className="flex gap-4 rounded-card border border-line-warm bg-white p-4">
              {d.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.photo.cardUrl} alt="" className="h-16 w-24 shrink-0 rounded-control object-cover" />
              ) : (
                <span className="h-16 w-24 shrink-0 rounded-control bg-surface-variant" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold text-ink">{d.form.name.trim() || T.untitled}</p>
                <p className="mt-0.5 text-[14px] text-text-secondary">{T.draft(Math.min(d.step, STEPS.length - 1) + 1, STEPS.length)}</p>
                {asking === d.id ? (
                  <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label={T.removeAsk}>
                    <span className="text-[14px] text-ink">{T.removeAsk}</span>
                    <button type="button" className={link} onClick={async () => { await deleteDraft(d.id); setAsking(null); refresh(uid); }}>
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

        {/* Out of the way on purpose: the one way to delete a business
            account (2026-11-28). */}
        <p className="mt-16 border-t border-line-warm pt-6">
          <Link href="/my-courts/delete" className="rounded text-[14px] text-text-secondary underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
            {OWN.del.link}
          </Link>
        </p>
      </main>
    </div>
  );
}
