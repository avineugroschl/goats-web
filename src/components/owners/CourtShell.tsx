"use client";

// The frame around one court's dashboard (2026-12-09). The old operator
// dashboard's shape: the site's top bar, then the court's sections down the
// left with a court switcher above them (a scrolling tab row on a phone), and
// the section's page beside them.
//
// Look (Avi, same day, after a first pass built from floating rounded cards:
// "more functional and less pretty... clearer edges and borders and less
// floating stuff and cards for no reason"). This is a work surface, modelled
// on Stripe's dashboard: a white page edge to edge, a plain warm-grey side
// rail (`rail`, a step darker than the cream top bar) with a firm edge, and
// sections divided by plain rules. The rail stays neutral: charcoal "clashes
// big time" with the top bar and pale teal "looks gimmicky" (Avi, 2026-12-09,
// both tried and dropped). Colour is for actions, not surfaces. No shadows, no card
// wrappers; a box only where the thing is a real object (a table, a tile row,
// a notice).
//
// One owner of "who is this account to this court": the server's
// ownerCourtHome, loaded here once and handed to every section through
// useCourt(). Sections never work out access themselves; a section that is
// not open yet shows <Locked> with its one next action.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { SiteNav } from "@/components/site/SiteNav";
import { primaryLink } from "@/components/owners/links";
import { TXT } from "@/lib/listings/config";
import { OWN, STATS_ENABLED, TOOLS_PRICE } from "@/lib/owners/config";
import { listListings, listingState, shortDate } from "@/lib/listings/status";
import { CourtHome, listMyRequests, loadCourtHome, startTools } from "@/lib/owners/status";
import { wakeOwnerPages } from "@/lib/owners/wake";

const D = OWN.dash;
const S = TXT.status;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

// A section of a dashboard page: a ruled block, not a card.
export const card = "border-b border-line py-7 first:pt-0 last:border-b-0 last:pb-0";
export const cardTitle = "text-[19px] font-bold leading-[1.25] tracking-[-0.01em] text-ink";
export const cardLead = "mt-1 text-[15px] leading-[1.45] text-text-secondary";
// A bordered box for things that are objects: tables, notices, tile rows.
export const box = "rounded-[10px] border border-line";

type Ctx = { home: CourtHome; uid: string; reload: () => Promise<CourtHome | null> };
const CourtContext = createContext<Ctx | null>(null);
export function useCourt(): Ctx {
  const c = useContext(CourtContext);
  if (!c) throw new Error("useCourt outside CourtShell");
  return c;
}

type SectionId = keyof typeof D.nav;
type Needs = "none" | "verified" | "tools";
const ALL_SECTIONS: { id: SectionId; path: string; needs: Needs; icon: React.ReactNode }[] = [
  { id: "court", path: "", needs: "none", icon: <><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><path d="M9 22V12h6v10" /></> },
  { id: "schedule", path: "/schedule", needs: "verified", icon: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></> },
  { id: "stats", path: "/stats", needs: "tools", icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { id: "announcements", path: "/announcements", needs: "tools", icon: <><path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1z" /><path d="M15.5 8.5a5 5 0 010 7M18.5 6a8.500 8.500 0 010 12" /></> },
  { id: "promo", path: "/promo", needs: "tools", icon: <><path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z" /><circle cx="7.5" cy="7.500" r="1.5" /></> },
  { id: "notifications", path: "/notifications", needs: "tools", icon: <><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 01-3.4 0" /></> },
  { id: "plan", path: "/plan", needs: "none", icon: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></> },
];

const SECTIONS = ALL_SECTIONS.filter((s) => s.id !== "stats" || STATS_ENABLED);

const isOpen = (needs: Needs, h: CourtHome) => needs === "none" || (needs === "verified" ? h.verified : h.verified && Boolean(h.tools?.on));

const Lock = ({ className = "" }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V6.500a3 3 0 016 0V9" />
  </svg>
);

/** One line saying where the court stands, and whether it needs attention. */
export function courtStatus(h: CourtHome): { text: string; warn: boolean; live: boolean } {
  if (!h.listing) return { text: D.claimOwned, warn: false, live: true };
  const st = listingState(h.listing, Date.now());
  switch (st.kind) {
    case "live": return { text: st.date ? S.live(shortDate(st.date)) : S.liveNoDate, warn: false, live: true };
    case "ending": return { text: st.date ? S.ending(shortDate(st.date)) : S.liveNoDate, warn: false, live: true };
    case "pastDue": return { text: S.pastDue(shortDate(st.date)), warn: true, live: true };
    case "hidden": return { text: S.hidden, warn: false, live: false };
    case "off": return { text: S.off, warn: false, live: false };
    default: return { text: S.removed, warn: false, live: false };
  }
}

export function CourtShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const { courtId } = useParams<{ courtId: string }>();
  const pathname = usePathname() ?? "";
  const [home, setHome] = useState<CourtHome | "missing" | "failed" | null>(null);

  const reload = useCallback(async () => {
    try {
      const h = await loadCourtHome({ courtId });
      setHome(h);
      return h;
    } catch (e) {
      // "Not yours" is final. Anything else (network, a slow start) keeps the
      // page that was showing, or offers a retry (2026-12-14).
      const code = String((e as { code?: string })?.code ?? "");
      const gone = code.includes("permission-denied") || code.includes("not-found");
      setHome((was) => (gone ? "missing" : was && was !== "missing" && was !== "failed" ? was : "failed"));
      return null;
    }
  }, [courtId]);
  useEffect(() => {
    if (!signedIn) return;
    setHome(null);
    reload();
  }, [signedIn, reload]);
  // Someone working in the dashboard for a while: keep the functions behind
  // its other tabs awake (it asks at most once every few minutes).
  useEffect(() => { if (signedIn) wakeOwnerPages(); }, [signedIn, pathname]);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn title="Sign in to see your courts" />;
  if (!home) return <PageLoading />;

  const base = `/my-courts/c/${courtId}`;
  if (home === "missing" || home === "failed") {
    return (
      <div className="min-h-dvh bg-paper">
        <SiteNav current="mine" />
        <main className="mx-auto max-w-[1344px] px-5 pb-20 pt-6 sm:px-8">
          <p className="text-[16px] text-text-secondary">{home === "failed" ? D.loadFailed : D.missing}</p>
          {home === "failed"
            ? <button type="button" className={`${primaryLink} mt-6`} onClick={() => { setHome(null); reload(); }}>{D.retry}</button>
            : <Link href="/my-courts?all=1" className={`${primaryLink} mt-6`}>{D.back}</Link>}
        </main>
      </div>
    );
  }

  const st = courtStatus(home);
  const current = SECTIONS.find((s) => s.path && pathname.startsWith(base + s.path)) ?? SECTIONS[0];
  const link = (s: (typeof SECTIONS)[number], row: boolean) => {
    const on = s.id === current.id;
    const locked = !isOpen(s.needs, home);
    return (
      <Link
        key={s.id}
        href={base + s.path}
        aria-current={on ? "page" : undefined}
        className={
          row
            ? `relative flex h-10 items-center gap-3 rounded-[6px] px-3 text-[15px] transition-colors duration-150 ${on ? "bg-ink/[0.07] font-bold text-ink before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-teal" : "font-medium text-ink hover:bg-ink/[0.04]"} ${focus}`
            : `flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-1 text-[15px] font-medium ${on ? "border-teal font-bold text-ink" : "border-transparent text-text-secondary"} ${focus}`
        }
      >
        {row && (
          <svg className={on ? "text-ink" : "text-text-secondary"} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{s.icon}</svg>
        )}
        <span className={row ? "flex-1" : ""}>{D.nav[s.id]}</span>
        {locked && <Lock className="text-text-muted" />}
      </Link>
    );
  };

  return (
    <CourtContext.Provider value={{ home, uid: user.uid, reload }}>
      <div className="min-h-dvh bg-white">
        <SiteNav current="mine" />
        <div className="lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
          <aside className="border-b border-line bg-rail lg:sticky lg:top-16 lg:h-[calc(100dvh-64px)] lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r">
            <Switcher uid={user.uid} courtId={courtId} name={home.form.name} photo={home.photo.cardUrl} />
            <nav aria-label={home.form.name} className="hidden flex-col gap-0.5 p-3 lg:flex">
              {SECTIONS.map((s) => link(s, true))}
            </nav>
          </aside>

          <main className="min-w-0">
            <header className="border-b border-line px-5 py-5 sm:px-8 lg:py-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="text-[24px] font-bold leading-[1.15] tracking-[-0.02em] text-ink [overflow-wrap:anywhere] sm:text-[28px]">{home.form.name}</h1>
                {home.verified && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-teal-dark/30 bg-teal-light px-2 py-0.5 text-[13px] font-bold text-teal-dark">
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
                    {OWN.my.verified}
                  </span>
                )}
              </div>
              <p className={`mt-1 flex items-center gap-2 text-[15px] font-medium ${st.warn ? "text-coral-dark" : st.live ? "text-teal-dark" : "text-text-secondary"}`}>
                {st.live && !st.warn && <span className="h-2 w-2 rounded-full bg-teal" aria-hidden="true" />}
                {st.text}
              </p>
            </header>

            {/* Phone and tablet: the sections as one scrolling row. */}
            <nav aria-label={home.form.name} className="flex gap-5 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] sm:px-8 lg:hidden">
              {SECTIONS.map((s) => link(s, false))}
            </nav>

            <div className="max-w-[1040px] px-5 pb-24 pt-7 sm:px-8">{children}</div>
          </main>
        </div>
      </div>
    </CourtContext.Provider>
  );
}

// The court switcher: this court's photo and name; opens the account's other
// courts and the way back to all of them. The list is fetched on first open.
function Switcher({ uid, courtId, name, photo }: { uid: string; courtId: string; name: string; photo: string }) {
  const [open, setOpen] = useState(false);
  const [courts, setCourts] = useState<{ id: string; name: string }[] | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    if (!courts) {
      Promise.all([listListings(uid).catch(() => []), listMyRequests(uid).catch(() => [])]).then(([l, r]) => {
        const all = [
          ...l.filter((x) => x.admin !== "free").map((x) => ({ id: x.courtId, name: x.form.name })),
          ...r.filter((x) => x.kind === "claim" && x.status === "approved").map((x) => ({ id: x.courtId, name: x.courtName })),
        ];
        setCourts(all.filter((c, i) => all.findIndex((o) => o.id === c.id) === i));
      });
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open, courts, uid]);

  const row = `flex min-h-11 items-center rounded-control px-3 text-[15px] font-medium text-ink hover:bg-black/[0.05] ${focus}`;
  const others = (courts ?? []).filter((c) => c.id !== courtId);
  return (
    <div ref={box} className="relative border-line lg:border-b">
      <button
        type="button"
        aria-expanded={open}
        aria-label={D.switchCourt}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-ink/[0.04] lg:px-4 lg:py-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-dark`}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="h-10 w-14 shrink-0 rounded-[6px] object-cover" />
        ) : (
          <span className="h-10 w-14 shrink-0 rounded-[6px] bg-surface-variant" aria-hidden="true" />
        )}
        <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-ink">{name}</span>
        <svg className={`shrink-0 text-text-secondary transition-transform duration-150 ${open ? "rotate-180" : ""}`} width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 7.5l5 5 5-5" /></svg>
      </button>
      {open && (
        <div className="absolute inset-x-3 top-full z-30 -mt-1 rounded-[10px] border border-line bg-white p-1.5 shadow-[0_8px_24px_-8px_rgba(26,26,26,0.25)]">
          {others.map((c) => (
            <Link key={c.id} href={`/my-courts/c/${c.id}`} className={row} onClick={() => setOpen(false)}>
              <span className="truncate">{c.name}</span>
            </Link>
          ))}
          {others.length > 0 && <div className="my-1 border-t border-line-warm" />}
          <Link href="/my-courts?all=1" className={`${row} font-bold`} onClick={() => setOpen(false)}>{D.allCourts}</Link>
        </div>
      )}
    </div>
  );
}

/**
 * The two things that open venue tools, always shown together: get verified
 * (free), then add venue tools (paid). Each shows as done, waiting, or with
 * its one button, so it is never unclear that paying is part of it.
 */
export function UnlockSteps({ verifyOnly = false }: { verifyOnly?: boolean }) {
  const { home } = useCourt();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const live = courtStatus(home).live;

  useBackFromAway(() => setBusy(false));
  async function add() {
    setBusy(true);
    setFailed(false);
    try {
      window.location.assign((await startTools({ courtId: home.courtId })).url);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  const num = (n: number, done: boolean) => (
    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${done ? "bg-teal text-ink" : "border border-line text-ink"}`} aria-hidden="true">
      {done ? <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg> : n}
    </span>
  );
  const row = "flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between";
  const small = "h-10 shrink-0 px-4 text-[15px]";
  return (
    <div className={`${box} divide-y divide-line`}>
      <div className={row}>
        <div className="flex items-start gap-3">
          {num(1, home.verified)}
          <div>
            <p className="text-[15px] font-bold text-ink">{home.verified ? D.step1Done : D.step1}</p>
            {!home.verified && <p className="text-[14px] text-text-secondary">{home.pending ? D.step1Pending : D.step1Body}</p>}
          </div>
        </div>
        {!home.verified && !home.pending && home.listing && live && (
          <Link href={`/my-courts/verify?listing=${home.listing.id}`} className={`${primaryLink} ${small}`}>{OWN.my.getVerified}</Link>
        )}
      </div>
      {!verifyOnly && <div className={row}>
        <div className="flex items-start gap-3">
          {num(2, false)}
          <div>
            <p className="text-[15px] font-bold text-ink">{D.step2(TOOLS_PRICE.label)}</p>
            <p className="text-[14px] text-text-secondary">{!home.verified ? D.step2After : !home.published && !live ? D.lockOff : D.step2Body}</p>
          </div>
        </div>
        {home.verified && live && (
          <button type="button" disabled={busy} onClick={add} className={`${primaryLink} ${small} disabled:opacity-50`}>{busy ? D.adding : D.addTools}</button>
        )}
      </div>}
      {failed && <p role="alert" className="px-4 py-3 text-[14px] text-coral-dark">{D.errStart}</p>}
    </div>
  );
}

/**
 * What a venue-tools section shows while it is not open to this account:
 * what it is, and the two steps that open it. Returns null when open.
 */
/** A section's own data did not load: say so and offer another go. */
export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div>
      <p role="alert" className="text-[15px] text-text-secondary">{D.loadFailed}</p>
      <button type="button" className={`${primaryLink} mt-5`} onClick={onRetry}>{D.retry}</button>
    </div>
  );
}

/** Back from Stripe with the browser's Back button, the page can return
 *  exactly as it was left, "Opening payment" and all. Runs `reset` then. */
export function useBackFromAway(reset: () => void) {
  const fn = useRef(reset);
  fn.current = reset;
  useEffect(() => {
    const on = (e: PageTransitionEvent) => { if (e.persisted) fn.current(); };
    window.addEventListener("pageshow", on);
    return () => window.removeEventListener("pageshow", on);
  }, []);
}

export function Locked({ section }: { section: keyof typeof D.about }) {
  const { home } = useCourt();
  const needs = ALL_SECTIONS.find((s) => s.id === section)!.needs;
  if (isOpen(needs, home)) return null;
  const about = D.about[section];
  return (
    <section>
      <p className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-text-secondary"><Lock />{needs === "verified" ? D.lockVerified : D.lockTitle}</p>
      <h2 className="text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-ink">{about.title}</h2>
      <p className={`${cardLead} mb-6 max-w-[40em]`}>{about.body}</p>
      <UnlockSteps verifyOnly={needs === "verified"} />
    </section>
  );
}

/** True when the section is open to this account. */
export function useOpen(section: SectionId): boolean {
  const { home } = useCourt();
  return isOpen(ALL_SECTIONS.find((s) => s.id === section)!.needs, home);
}
/** True when venue tools are on for this court (verified AND paid). */
export function useTools(): boolean {
  const { home } = useCourt();
  return isOpen("tools", home);
}
