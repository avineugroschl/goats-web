"use client";

// Admin: court owners (2026-11-28). Requests to claim a court or verify a
// paid listing wait here for Avi's phone check; approved owners are listed
// with when they last signed in and last edited, and can be removed (the
// court stays as it is). All actions run on the server (ownerAdmin in
// functions/src/owners.ts).

import { useCallback, useEffect, useState } from "react";
import { AdminOwnerRow, ownerAdminAct, ownerAdminList } from "@/lib/owners/status";

const ago = (ms: number | null) => {
  if (!ms) return "never";
  const days = Math.floor((Date.now() - ms) / 864e5);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
};

export function OwnersTab() {
  const [rows, setRows] = useState<AdminOwnerRow[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});
  // A reason typed before Decline goes into the owner's email (optional).
  const [reason, setReason] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setRows((await ownerAdminList({ action: "list" })).requests);
  }, []);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => { load().catch(() => setLoadFailed(true)); }, [load]);

  async function act(r: AdminOwnerRow, action: "approve" | "decline" | "remove") {
    setBusy(r.id);
    setAsking(null);
    try {
      await ownerAdminAct({ action, requestId: r.id, ...(action === "decline" && reason[r.id]?.trim() ? { reason: reason[r.id].trim() } : {}) });
      await load();
    } catch (e) {
      setNote((n) => ({ ...n, [r.id]: (e as Error).message || "That did not work. Try again." }));
    } finally {
      setBusy(null);
    }
  }

  if (!rows && loadFailed) return <p className="text-sm text-red-400">Owners did not load. Refresh the page.</p>;
  if (!rows) return <p className="text-sm text-dash-text-muted">Loading owners...</p>;
  const pending = rows.filter((r) => r.status === "pending");
  const owners = rows.filter((r) => r.status === "approved");
  const past = rows.filter((r) => r.status !== "pending" && r.status !== "approved").slice(0, 30);
  const btn = "rounded-lg border border-dash-border px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:border-teal/50 hover:text-white disabled:opacity-40";

  const head = (r: AdminOwnerRow) => (
    <>
      <p className="truncate text-base font-bold text-white">
        {r.courtName}
        <span className="ml-2 text-xs font-medium text-white/40">{r.kind === "claim" ? "Claim" : "Verify listing"}</span>
      </p>
      <p className="truncate text-xs text-white/50">{r.courtAddress}</p>
      <p className="mt-1 text-xs text-white/70">
        {r.contactName} ({r.role}) · {r.phone} · {r.contactEmail && r.contactEmail !== r.ownerEmail ? `${r.contactEmail} (signed in as ${r.ownerEmail})` : r.ownerEmail}
      </p>
      {r.note && <p className="mt-1 text-xs text-white/60">&ldquo;{r.note}&rdquo;</p>}
    </>
  );

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-1 text-sm font-bold uppercase tracking-wider text-white/60">Waiting for your call ({pending.length})</h2>
        <p className="mb-3 text-xs text-white/40">Call the venue&apos;s public number and ask for the person named. Approve only when they confirm.</p>
        {pending.length === 0 ? <p className="text-sm text-dash-text-muted">Nothing waiting.</p> : (
          <ul className="space-y-3">
            {pending.map((r) => (
              <li key={r.id} className="rounded-2xl border border-dash-border bg-dash-surface p-4">
                {head(r)}
                <p className="mt-1 text-xs text-white/40">Asked {ago(r.createdAt)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a className={btn} href={`/courts/${r.courtId}`} target="_blank" rel="noreferrer">Open court</a>
                  <button className={`${btn} hover:border-teal`} disabled={busy === r.id} onClick={() => act(r, "approve")}>Approve</button>
                  <button className={btn} disabled={busy === r.id} onClick={() => act(r, "decline")}>Decline</button>
                </div>
                <input
                  value={reason[r.id] ?? ""}
                  onChange={(e) => setReason((m) => ({ ...m, [r.id]: e.target.value }))}
                  maxLength={300}
                  placeholder="Reason for declining (optional, goes in their email)"
                  className="mt-2 w-full rounded-lg border border-dash-border bg-dash-bg px-3 py-2 text-xs text-white placeholder-white/30 outline-none focus:border-teal"
                />
                {note[r.id] && <p className="mt-2 text-xs text-status-rejected">{note[r.id]}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white/60">Verified owners ({owners.length})</h2>
        {owners.length === 0 ? <p className="text-sm text-dash-text-muted">No verified owners yet.</p> : (
          <ul className="space-y-3">
            {owners.map((r) => (
              <li key={r.id} className="rounded-2xl border border-dash-border bg-dash-surface p-4">
                {head(r)}
                <p className="mt-1 text-xs text-white/50">
                  Last signed in {r.lastSignIn ? ago(Date.parse(r.lastSignIn)) : "never"} · last edit {ago(r.lastEditAt)} · venue tools {r.tools ?? "never"}
                </p>
                {asking === r.id ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-white">Take them off this court? It stays as it is; any venue tools stop.</span>
                    <button className={btn} onClick={() => act(r, "remove")}>Yes</button>
                    <button className={btn} onClick={() => setAsking(null)}>No</button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a className={btn} href={`/courts/${r.courtId}`} target="_blank" rel="noreferrer">Open court</a>
                    <button className={`${btn} hover:border-status-rejected/60`} disabled={busy === r.id} onClick={() => setAsking(r.id)}>Remove owner</button>
                  </div>
                )}
                {note[r.id] && <p className="mt-2 text-xs text-status-rejected">{note[r.id]}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white/60">Past</h2>
          <ul className="space-y-1">
            {past.map((r) => (
              <li key={r.id} className="text-xs text-white/50">
                {r.courtName}: {r.status} {ago(r.decidedAt)} ({r.ownerEmail})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
