"use client";

// My courts: every court this account runs (paid listings and claimed
// courts) as a tile, then open requests and unfinished drafts. A tile opens
// the court's dashboard (/my-courts/c/<courtId>). An account with exactly one
// court and nothing else waiting goes straight to that dashboard.

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { SiteNav } from "@/components/site/SiteNav";
import { LIST_AS_FORM, MAX_DRAFTS, STEPS, TXT } from "@/lib/listings/config";
import { OWN } from "@/lib/owners/config";
import { Draft, deleteDraft, listDrafts } from "@/lib/listings/drafts";
import { Listing, listListings, listingState, shortDate } from "@/lib/listings/status";
import { CourtBrief, OwnerRequest, ToolsMirror, courtsBrief, listMyRequests, listMyTools, toolsState, withdrawRequest } from "@/lib/owners/status";
import { textLink as link } from "@/components/owners/links";

const T = TXT.my;
const S = TXT.status;
const O = OWN.my;

const toneClass = { ok: "text-teal-dark", warn: "text-coral-dark", off: "text-text-secondary" };
type Tone = keyof typeof toneClass;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
const tileButton = `inline-flex h-11 items-center justify-center rounded-control px-5 text-[15px] font-bold text-ink transition-colors duration-150 active:scale-[0.99] ${focus}`;
const quietDelete =
  `h-11 rounded px-2 text-[14px] font-medium text-text-secondary underline-offset-2 transition-colors duration-150 hover:text-coral-dark hover:underline ${focus}`;

// One line of status from the listing's state. `needs` marks a court whose
// owner has something to do (a failed card, or it is no longer listed).
function describe(l: Listing): { text: string; tone: Tone; needs: boolean } {
  const st = listingState(l, Date.now());
  switch (st.kind) {
    case "live":
      return { text: st.date ? S.live(shortDate(st.date)) : S.liveNoDate, tone: "ok", needs: false };
    case "ending":
      return { text: st.date ? S.ending(shortDate(st.date)) : S.liveNoDate, tone: "ok", needs: false };
    case "pastDue":
      return { text: S.pastDue(shortDate(st.date)), tone: "warn", needs: true };
    case "hidden":
      return { text: S.hidden, tone: "off", needs: false };
    case "off":
      return { text: S.off, tone: "off", needs: true };
    default:
      return { text: S.removed, tone: "off", needs: false };
  }
}

// The venue tools line under a court, when they are on (or failing).
function toolsLine(t: ToolsMirror | undefined): { text: string; tone: Tone } | null {
  const st = toolsState(t, Date.now());
  if (st.kind === "on" || st.kind === "ending") return { text: O.toolsOn, tone: "ok" };
  if (st.kind === "pastDue") return { text: O.toolsPastDue(shortDate(st.date)), tone: "warn" };
  return null;
}

// A court as a row in one bordered list: photo, name, where it stands, and
// the one thing to do (2026-12-09, Avi: My courts is a working page, "more
// functional and less pretty", clear edges, no floating cards). Everything
// about a court lives on its own dashboard.
function Tile({
  photo, name, badge, lines, children,
}: {
  photo?: string | null;
  name: string;
  badge?: boolean;
  lines: { text: string; tone: Tone }[];
  children?: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="h-16 w-24 shrink-0 rounded-[8px] border border-line object-cover" />
        ) : (
          // No photo to show (a claim not yet approved, a draft without one):
          // the crowned goat, small, so the box reads as meant (Avi, 2026-12-14).
          <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-[8px] border border-line bg-rail" aria-hidden="true">
            <Image src="/app-icon.png" alt="" width={72} height={72} className="h-9 w-9 rounded-[8px]" />
          </span>
        )}
        <div className="min-w-0">
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="line-clamp-2 text-[18px] font-bold leading-[1.2] tracking-[-0.01em] text-ink [overflow-wrap:anywhere]">{name}</span>
            {badge && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-teal-dark/30 bg-teal-light px-1.5 py-0.5 text-[12px] font-bold text-teal-dark">
                <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
                {O.verified}
              </span>
            )}
          </p>
          {lines.map((l) => (
            <p key={l.text} className={`mt-0.5 text-[15px] font-medium ${toneClass[l.tone]}`}>{l.text}</p>
          ))}
        </div>
      </div>
      <div className="shrink-0 sm:min-w-[200px] sm:text-right">{children}</div>
    </li>
  );
}

type Owned = CourtBrief;

export default function MyCourtsPage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [requests, setRequests] = useState<OwnerRequest[]>([]);
  const [tools, setTools] = useState<Record<string, ToolsMirror>>({});
  const [courts, setCourts] = useState<Record<string, Owned>>({});
  // False while the server's court details are still on their way. The page
  // shows without them; they add the verified badge and any claimed courts.
  const [briefed, setBriefed] = useState(false);
  const router = useRouter();
  const [asking, setAsking] = useState<string | null>(null); // draft or request id awaiting confirmation

  const refresh = useCallback(async (uid: string) => {
    // The courts this account runs or asked for: the verified badge, the
    // name, and the photo only where it already runs the court. Asked from
    // the server; a business account cannot read court records itself.
    // Asked for at the same moment as the account's own records below, not
    // after them: that server piece can take seconds to wake, and nothing
    // here waits for it unless it has to (2026-12-20, My courts sat on its
    // loading screen for 10 to 20 seconds).
    const brief = courtsBrief({}).then((b) => b.courts).catch(() => ({} as Record<string, Owned>));
    const [d, l, r, t] = await Promise.all([
      listDrafts(uid).catch(() => []),
      listListings(uid).catch(() => []),
      listMyRequests(uid).catch(() => []),
      listMyTools(uid).catch(() => ({})),
    ]);
    const mineListings = l.filter((x) => x.admin !== "free"); // a court Avi made free is no longer the owner's to manage
    const listedIds = mineListings.map((x) => x.courtId);
    const approvedClaims = r.filter((x) => x.kind === "claim" && x.status === "approved");
    // One court and nothing else to show: its dashboard is the page they want.
    // "?all=1" (the dashboard's "All courts" link) keeps them here.
    const waiting = d.length > 0 || r.some((x) => x.kind === "claim" && x.status === "pending");
    const stay = waiting || new URLSearchParams(window.location.search).get("all") === "1";
    // Opened inside the site (no full reload), so the dashboard starts
    // loading at once with the sign-in and database pass already in hand.
    const openOnly = (ids: string[]) => {
      const only = [...new Set(ids)];
      if (stay || only.length !== 1) return false;
      router.replace(`/my-courts/c/${only[0]}`);
      return true;
    };
    // With no approved claim the courts are exactly the listings, so the
    // answer is known without the server's.
    if (approvedClaims.length === 0 && openOnly(listedIds)) return;
    const show = () => {
      setDrafts(d);
      setListings(mineListings);
      setRequests(r);
      setTools(t);
    };
    // Shown now unless the server's answer could still send this account to
    // a single court's dashboard (a list that flashes and leaves is worse
    // than a moment more of loading).
    const now = stay || approvedClaims.length === 0;
    if (now) show();
    const byId = await brief;
    if (openOnly([...listedIds, ...approvedClaims.filter((x) => byId[x.courtId]?.mine).map((x) => x.courtId)])) return;
    if (!now) show();
    setCourts(byId);
    setBriefed(true);
  }, [router]);

  useEffect(() => {
    if (signedIn && user) refresh(user.uid);
  }, [signedIn, user, refresh]);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn title="Sign in to see your courts" />;
  if (!drafts || !listings) return <PageLoading />;
  const uid = user.uid;

  const isOwner = (courtId: string) => courts[courtId]?.mine === true;
  const pendingFor = (courtId: string) => requests.find((r) => r.courtId === courtId && r.status === "pending");
  const claimed = requests.filter((r) => r.kind === "claim" && r.status === "approved" && isOwner(r.courtId));
  const pendingClaims = requests.filter((r) => r.kind === "claim" && r.status === "pending");
  const full = drafts.length >= MAX_DRAFTS;
  const rows = drafts.length + listings.length + claimed.length + pendingClaims.length;
  // Claimed courts are only known once the server has answered. If they are
  // all this account could have, keep loading: never "nothing here yet"
  // above a list that is about to fill.
  if (rows === 0 && !briefed && requests.some((r) => r.kind === "claim" && r.status === "approved")) return <PageLoading />;
  const nothing = rows === 0;
  const manage = (href: string, urgent = false) => (
    <Link href={href} className={`${tileButton} w-full sm:w-auto ${urgent ? "bg-teal hover:bg-teal-dark" : "border border-line hover:bg-surface-variant"}`}>{OWN.dash.manage}</Link>
  );

  return (
    <div className="min-h-dvh bg-white">
      <SiteNav current="mine" />
      <main className="mx-auto max-w-[1344px] px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        {/* Add a court sits right beside the title (as "Add listing" does on
            the Lshana Haba'ah site), in black so it is not one more teal
            button competing with the rows' own actions. */}
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <h1 className="text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]">{T.title}</h1>
          {!full && (
            <Link href="/list?new=1" className={`inline-flex h-10 items-center gap-1.5 rounded-control bg-ink px-4 text-[15px] font-bold text-white transition-colors duration-150 hover:bg-black ${focus}`}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>
              {T.add}
            </Link>
          )}
        </div>

        {nothing && <p className="mb-6 text-[16px] text-text-secondary">{T.empty}</p>}
        {full && <p className="mb-6 text-[14px] text-text-secondary">{T.full}</p>}

        <ul className={`divide-y divide-line rounded-[10px] border-line ${nothing ? "" : "border"}`}>
          {listings.map((l) => {
            const d = describe(l);
            const owner = isOwner(l.courtId);
            const lines = [{ text: d.text, tone: d.tone }];
            const tl = owner ? toolsLine(tools[l.courtId]) : null;
            if (tl) lines.push(tl);
            if (pendingFor(l.courtId) && d.tone !== "off") lines.push({ text: O.verifyPending, tone: "off" });
            return (
              <Tile key={l.id} photo={l.photo.cardUrl} name={l.form.name} badge={owner} lines={lines}>
                {manage(`/my-courts/c/${l.courtId}`, d.needs)}
              </Tile>
            );
          })}

          {claimed.map((r) => {
            const c = courts[r.courtId];
            const lines: { text: string; tone: Tone }[] = [{ text: O.claimOwned, tone: "ok" }];
            const tl = toolsLine(tools[r.courtId]);
            if (tl) lines.push(tl);
            return (
              <Tile key={r.id} photo={c?.photo} name={c?.name || r.courtName} badge lines={lines}>
                {manage(`/my-courts/c/${r.courtId}`)}
              </Tile>
            );
          })}

          {pendingClaims.map((r) => (
            // No photo until Avi approves: the app's cover photos are not for
            // the site, and anyone can send a request (Avi, 2026-12-14).
            <Tile key={r.id} photo={null} name={r.courtName} lines={[{ text: O.claimPending, tone: "off" }]}>
              {asking === r.id ? (
                <div className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label={O.cancelAsk}>
                  <span className="text-[14px] text-ink">{O.cancelAsk}</span>
                  <button type="button" className={link} onClick={async () => { await withdrawRequest({ requestId: r.id }).catch(() => null); setAsking(null); refresh(uid); }}>
                    {O.cancelYes}
                  </button>
                  <button type="button" className={link} onClick={() => setAsking(null)}>{O.cancelNo}</button>
                </div>
              ) : (
                <button type="button" className={`${link} min-h-11`} onClick={() => setAsking(r.id)}>{O.cancelRequest}</button>
              )}
            </Tile>
          ))}

          {drafts.map((d) => (
            <Tile key={d.id} photo={d.photo?.cardUrl} name={d.form.name.trim() || T.untitled} lines={[{ text: LIST_AS_FORM ? T.draftPlain : T.draft(Math.min(d.step, STEPS.length - 1) + 1, STEPS.length), tone: "off" }]}>
              {asking === d.id ? (
                <div className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label={T.removeAsk}>
                  <span className="text-[14px] text-ink">{T.removeAsk}</span>
                  <button type="button" className={link} onClick={async () => { await deleteDraft(d.id).catch(() => null); setAsking(null); refresh(uid); }}>
                    {T.removeYes}
                  </button>
                  <button type="button" className={link} onClick={() => setAsking(null)}>{T.removeNo}</button>
                </div>
              ) : (
                // Continue is the action; Delete sits apart, at the far edge
                // and quiet, so it is never hit by mistake.
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <Link className={`${tileButton} min-w-[132px] bg-teal hover:bg-teal-dark`} href={`/list?d=${d.id}`}>{T.resume}</Link>
                  <button type="button" className={quietDelete} onClick={() => setAsking(d.id)}>{T.remove}</button>
                </div>
              )}
            </Tile>
          ))}
        </ul>

      </main>
    </div>
  );
}
