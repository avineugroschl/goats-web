"use client";

// Venue tools for one court (2026-11-28): $20 a month, verified owners only.
// Off: what you get, the price, one button to Stripe. On: stats first (what
// an owner checks most), then the status line, the deal and a message to the
// players who saved the court. Everything is read and written through the
// server (owners.ts); the court doc fields are the apps' existing ones
// (operatorBanner, promo, courts/{id}/notifications).

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { SiteNav } from "@/components/site/SiteNav";
import { IconPoints } from "@/components/site/IconPoints";
import { Button, ChipGroup, CountedText, Field, inputClass } from "@/components/listing/ui";
import { textLink } from "@/components/owners/links";
import { DEAL_MAX, MESSAGE_MAX, OWN, STATUS_DAYS, STATUS_MAX, TOOLS_PRICE } from "@/lib/owners/config";
import { shortDate, openPortal } from "@/lib/listings/status";
import { ToolsPage, loadToolsPage, messagePlayers, setTools, slotLabel, startTools, toolsState } from "@/lib/owners/status";

const T = OWN.tools;

const ICONS = [
  <path key="s" d="M4 6h16M4 12h10M4 18h7" />,
  <><path key="d1" d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z" /><circle key="d2" cx="7.5" cy="7.5" r="1.5" /></>,
  <><path key="m1" d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path key="m2" d="M13.7 21a2 2 0 01-3.4 0" /></>,
  <path key="c" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
];

const card = "rounded-card border border-line-warm bg-white p-5 sm:p-6";
const h2 = "text-[20px] font-bold leading-[1.2] tracking-[-0.01em] text-ink";

export default function ToolsPageView() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [courtId, setCourtId] = useState<string | null>(null);
  const [page, setPage] = useState<ToolsPage | null>(null);
  const [denied, setDenied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startFailed, setStartFailed] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const load = useCallback(async (id: string) => {
    try {
      setPage(await loadToolsPage({ courtId: id }));
    } catch {
      setDenied(true);
    }
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    const q = new URLSearchParams(window.location.search);
    const id = q.get("court");
    if (!id) return void window.location.replace("/my-courts");
    setCourtId(id);
    setWelcome(q.get("on") === "1");
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    // Back from Stripe, the payment webhook can land a moment after the
    // browser does: look again for a few seconds before showing "off".
    const look = async () => {
      const p = await loadToolsPage({ courtId: id }).catch(() => null);
      if (!p) return setDenied(true);
      if (q.get("on") === "1" && !p.tools?.on && ++tries < 15) { timer = setTimeout(look, 1500); return; }
      setPage(p);
    };
    look();
    return () => clearTimeout(timer);
  }, [signedIn]);

  if (loading) return <PageLoading />;
  if (!signedIn) return <SignIn title="Sign in to see your courts" />;

  const shell = (body: React.ReactNode) => (
    <div className="min-h-dvh bg-paper">
      <SiteNav current="mine" />
      <main className="mx-auto max-w-[640px] px-5 pb-16 pt-6 sm:pt-10">
        <Link href="/my-courts" className="mb-6 inline-flex items-center gap-1 rounded py-2 text-[13px] font-bold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
          My courts
        </Link>
        {body}
      </main>
    </div>
  );

  if (denied) return shell(<p className="text-[16px] text-text-secondary">{T.notVerified}</p>);
  if (!page || !courtId) return <PageLoading />;

  const st = toolsState(page.tools, Date.now());
  const head = (
    <div className="mb-6 flex items-center gap-4">
      {page.court.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={page.court.photo} alt="" className="h-16 w-24 shrink-0 rounded-control object-cover" />
      )}
      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium text-text-secondary">{page.court.name}</p>
        <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">{T.title}</h1>
      </div>
    </div>
  );

  // ── Off: what you get and the price ──
  if (!page.tools?.on) {
    async function start() {
      setStarting(true);
      setStartFailed(false);
      try {
        window.location.assign((await startTools({ courtId: courtId! })).url);
      } catch {
        setStartFailed(true);
        setStarting(false);
      }
    }
    return shell(
      <>
        {head}
        <section className={card}>
          <IconPoints items={T.items} icons={ICONS} className="gap-6" />
        </section>
        <section className="mt-4 rounded-card bg-ink p-5 text-white sm:p-6">
          <p className="text-[24px] font-bold leading-tight">{TOOLS_PRICE.label}</p>
          <p className="mt-1 text-[15px] text-white/70">{T.cancelAny}</p>
          {page.court.published ? (
            <Button variant="accent" busy={starting} onClick={start} className="mt-5 w-full">{starting ? T.adding : T.add}</Button>
          ) : (
            <p className="mt-4 text-[15px] text-white/80">{T.notShowing}</p>
          )}
          {startFailed && <p role="alert" className="mt-3 text-[14px] text-coral">{T.errStart}</p>}
        </section>
      </>
    );
  }

  // ── On ──
  const planLine =
    st.kind === "on" ? (st.date ? T.on(shortDate(st.date)) : OWN.my.toolsOn)
    : st.kind === "ending" ? (st.date ? T.ending(shortDate(st.date)) : OWN.my.toolsOn)
    : st.kind === "pastDue" ? T.pastDue(shortDate(st.date)) : "";
  const reload = () => load(courtId);
  const left = page.pushesLeft ?? 0;

  return shell(
    <>
      {head}
      {welcome && (
        <p role="status" className="mb-4 rounded-card bg-teal-light px-4 py-3 text-[15px] font-medium text-ink">{T.welcome}</p>
      )}
      <p className={`-mt-2 mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] font-medium ${st.kind === "pastDue" ? "text-coral-dark" : "text-teal-dark"}`}>
        {planLine}
        <PlanLink />
      </p>

      <div className="flex flex-col gap-4">
        {page.stats && <Stats s={page.stats} />}
        <StatusCard courtId={courtId} now={page.status ?? null} left={left} onDone={reload} />
        <DealCard courtId={courtId} now={page.deal ?? null} left={left} onDone={reload} />
        <MessageCard courtId={courtId} saved={page.stats?.savedBy ?? 0} left={left} nextAt={page.nextPushAt ?? null} onDone={reload} />
      </div>
    </>
  );
}

function PlanLink() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <button
        type="button"
        className={textLink}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setFailed(false);
          try { window.location.assign((await openPortal({})).url); } catch { setFailed(true); setBusy(false); }
        }}
      >
        {T.plan}
      </button>
      {failed && <span role="alert" className="text-[13px] text-coral-dark">{T.errAction}</span>}
    </>
  );
}

function Stats({ s }: { s: NonNullable<ToolsPage["stats"]> }) {
  const tiles = [
    { label: T.hereNow, value: s.hereNow },
    { label: T.week, value: s.checkInsWeek },
    { label: T.saved, value: s.savedBy },
    s.views !== null ? { label: T.views, value: s.views } : { label: T.month, value: s.checkInsMonth },
  ];
  const peak = Math.max(1, ...s.days.map((d) => d.count));
  const fmt = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return (
    <section className={card} aria-labelledby="stats-h">
      <h2 id="stats-h" className={h2}>{T.statsTitle}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-control bg-paper px-4 py-3">
            <dt className="text-[13px] leading-[1.3] text-text-secondary">{t.label}</dt>
            <dd className="mt-1 text-[28px] font-bold leading-none tabular-nums text-ink">{t.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-[13px] text-text-secondary">{T.chartLabel}</p>
      <div className="mt-2 flex h-20 items-end gap-1" role="img" aria-label={`${T.chartLabel}: ${s.days.map((d) => d.count).join(", ")}`}>
        {s.days.map((d) => (
          <div key={d.day} className="flex h-full flex-1 items-end" title={`${fmt(d.day)}: ${d.count}`}>
            <div className="w-full rounded-t-[3px] bg-teal" style={{ height: d.count ? `${Math.max(6, (d.count / peak) * 100)}%` : "2px", opacity: d.count ? 1 : 0.35 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[12px] text-text-muted" aria-hidden="true">
        <span>{fmt(s.days[0].day)}</span>
        <span>{fmt(s.days[s.days.length - 1].day)}</span>
      </div>

      <h3 className="mt-6 text-[15px] font-bold text-ink">{T.busiestTitle}</h3>
      {s.busiest.length ? (
        <ol className="mt-2 flex flex-wrap gap-2">
          {s.busiest.map((b) => (
            <li key={`${b.weekday}${b.hour}`} className="rounded-full border border-line-warm px-3 py-1.5 text-[14px] font-medium text-ink">
              {slotLabel(b.weekday, b.hour)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-1 text-[14px] text-text-secondary">{T.busiestNone}</p>
      )}
    </section>
  );
}

// "Notify players" box shared by the status line and the deal. Off and
// explained when today's notifications are used up.
function NotifyBox({ on, setOn, left }: { on: boolean; setOn: (v: boolean) => void; left: number }) {
  if (left <= 0) return <p className="mt-3 text-[13px] text-text-secondary">{T.notifyNone}</p>;
  return (
    <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-ink">
      <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="h-5 w-5 accent-[#1A1A1A]" />
      {T.notify}
    </label>
  );
}

function useAction(onDone: () => void) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function run(fn: () => Promise<string>) {
    setBusy(true);
    setMsg(null);
    try {
      const text = await fn();
      setMsg({ ok: true, text });
      onDone();
    } catch {
      setMsg({ ok: false, text: T.errAction });
    } finally {
      setBusy(false);
    }
  }
  const line = (
    <p className="mt-3 min-h-[20px] text-[14px]" role="status">
      {msg && <span className={msg.ok ? "text-teal-dark" : "text-coral-dark"}>{msg.text}</span>}
    </p>
  );
  return { busy, run, line, clear: () => setMsg(null) };
}

function StatusCard({ courtId, now, left, onDone }: { courtId: string; now: { text: string; expiresAt: number | null } | null; left: number; onDone: () => void }) {
  const [text, setText] = useState(now?.text ?? "");
  const [days, setDays] = useState<string>("7");
  const [notify, setNotify] = useState(true);
  const a = useAction(onDone);
  const changed = text.trim() !== (now?.text ?? "");
  return (
    <section className={card} aria-labelledby="status-h">
      <h2 id="status-h" className={h2}>{T.statusTitle}</h2>
      {now && (
        <p className="mt-1 text-[14px] text-teal-dark">
          {T.statusNow}{now.expiresAt ? `. ${T.statusUntil(shortDate(new Date(now.expiresAt)))}` : ""}
        </p>
      )}
      <div className="mt-4">
        <Field label={T.statusLabel}>
          {(id) => <CountedText id={id} rows={2} max={STATUS_MAX} value={text} placeholder={T.statusPh} onChange={(v) => { setText(v); a.clear(); }} />}
        </Field>
        <Field label={T.statusFor}>
          {() => <ChipGroup options={STATUS_DAYS} value={days} onChange={setDays} />}
        </Field>
      </div>
      {changed && <NotifyBox on={notify} setOn={setNotify} left={left} />}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          variant="primary"
          busy={a.busy}
          dulled={!text.trim()}
          onClick={() => text.trim() && a.run(async () => {
            const r = await setTools({ courtId, notify: notify && left > 0, status: { text: text.trim(), days: Number(days) } });
            return r.pushed ? T.postedPushed : T.posted;
          })}
        >
          {a.busy ? T.posting : now ? T.update : T.post}
        </Button>
        {now && (
          <Button variant="quiet" onClick={() => a.run(async () => { await setTools({ courtId, notify: false, status: null }); setText(""); return T.removed; })}>
            {T.remove}
          </Button>
        )}
      </div>
      {a.line}
    </section>
  );
}

function DealCard({ courtId, now, left, onDone }: { courtId: string; now: { text: string } | null; left: number; onDone: () => void }) {
  const [text, setText] = useState(now?.text ?? "");
  const [notify, setNotify] = useState(true);
  const a = useAction(onDone);
  const changed = text.trim() !== (now?.text ?? "");
  return (
    <section className={card} aria-labelledby="deal-h">
      <h2 id="deal-h" className={h2}>{T.dealTitle}</h2>
      {now && <p className="mt-1 text-[14px] text-teal-dark">{T.dealNow}</p>}
      <div className="mt-4">
        <Field label={T.dealLabel}>
          {(id) => <input id={id} className={inputClass} maxLength={DEAL_MAX} value={text} placeholder={T.dealPh} onChange={(e) => { setText(e.target.value); a.clear(); }} />}
        </Field>
      </div>
      {changed && <NotifyBox on={notify} setOn={setNotify} left={left} />}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          busy={a.busy}
          dulled={!text.trim()}
          onClick={() => text.trim() && a.run(async () => {
            const r = await setTools({ courtId, notify: notify && left > 0, deal: { text: text.trim() } });
            return r.pushed ? T.postedPushed : T.posted;
          })}
        >
          {a.busy ? T.posting : now ? T.update : T.post}
        </Button>
        {now && (
          <Button variant="quiet" onClick={() => a.run(async () => { await setTools({ courtId, notify: false, deal: null }); setText(""); return T.removed; })}>
            {T.remove}
          </Button>
        )}
      </div>
      {a.line}
    </section>
  );
}

function MessageCard({ courtId, saved, left, nextAt, onDone }: { courtId: string; saved: number; left: number; nextAt: number | null; onDone: () => void }) {
  const [text, setText] = useState("");
  const a = useAction(onDone);
  const when = nextAt ? new Date(nextAt).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" }) : "";
  return (
    <section className={card} aria-labelledby="msg-h">
      <h2 id="msg-h" className={h2}>{T.messageTitle}</h2>
      <p className="mt-1 text-[14px] text-text-secondary">{saved > 0 ? T.messageTo(saved) : T.messageToNone}</p>
      <div className="mt-4">
        <Field label={T.messageLabel}>
          {(id) => <CountedText id={id} rows={3} max={MESSAGE_MAX} value={text} placeholder={T.messagePh} onChange={(v) => { setText(v); a.clear(); }} />}
        </Field>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          variant="accent"
          busy={a.busy}
          dulled={!text.trim() || left <= 0}
          onClick={() => text.trim() && left > 0 && a.run(async () => { await messagePlayers({ courtId, message: text.trim() }); setText(""); return T.sent; })}
        >
          {a.busy ? T.sending : T.send}
        </Button>
        <span className="text-[13px] text-text-secondary">{left > 0 ? T.left(left) : T.noneLeft(when)}</span>
      </div>
      {a.line}
    </section>
  );
}
