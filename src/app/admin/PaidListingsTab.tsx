"use client";

// Admin: paid listings (2026-11-24). Courts go live the moment the owner pays;
// this is where Avi looks at them afterwards and can pull one.
//   Remove    hide the court, cancel billing, refund the last charge
//   Make free keep the court as a regular free court and stop billing
//   Verified  the badge on the court (never given automatically)
// All actions run on the server (listingAdmin in functions/src/listings.ts).

import { useCallback, useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { FACILITY_KINDS } from "@/lib/listings/config";
import { Listing, adminListingAction, listAllListings, listingState, shortDate } from "@/lib/listings/status";

function stateLine(l: Listing): { text: string; cls: string } {
  const st = listingState(l, Date.now());
  switch (st.kind) {
    case "live": return { text: st.date ? `Live, paid to ${shortDate(st.date)}` : "Live", cls: "text-teal" };
    case "ending": return { text: st.date ? `Cancelled, live until ${shortDate(st.date)}` : "Cancelled", cls: "text-status-pending" };
    case "pastDue": return { text: `Payment failed, comes down ${shortDate(st.date)}`, cls: "text-status-rejected" };
    case "off": return { text: "Not listed (unpaid)", cls: "text-dash-text-muted" };
    case "hidden": return { text: "Hidden by the owner (still paying)", cls: "text-status-pending" };
    case "removed": return { text: l.ownerRemoved ? "Deleted by the owner" : l.refunded ? "Removed by you, refunded" : "Removed by you", cls: "text-dash-text-muted" };
    case "free": return { text: "Made free: regular court now", cls: "text-dash-text-muted" };
  }
}

export function PaidListingsTab() {
  const [rows, setRows] = useState<Listing[] | null>(null);
  const [verified, setVerified] = useState<Record<string, boolean>>({});
  const [asking, setAsking] = useState<{ id: string; action: "remove" | "free" } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const list = await listAllListings();
    list.sort((a, b) => a.form.name.localeCompare(b.form.name));
    setRows(list);
    // The verified badge lives on the court, its one owner; read it from there.
    const pairs = await Promise.all(
      list.map(async (l) => [l.id, (await getDoc(doc(db, "courts", l.courtId))).get("verified") === true] as const)
    );
    setVerified(Object.fromEntries(pairs));
  }, []);

  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    load().catch(() => setLoadFailed(true));
  }, [load]);

  async function run(l: Listing, action: "remove" | "free" | "verify" | "unverify") {
    setBusy(l.id);
    setAsking(null);
    try {
      const r = await adminListingAction({ listingId: l.id, action });
      if (action === "remove") {
        setNote((n) => ({
          ...n,
          [l.id]: r.refundByHand ? "Removed. The refund could NOT be made automatically: refund the last charge in Stripe." : r.refunded ? "Removed and refunded." : "Removed.",
        }));
      }
      await load();
    } catch {
      setNote((n) => ({ ...n, [l.id]: "That did not work. Try again." }));
    } finally {
      setBusy(null);
    }
  }

  if (!rows && loadFailed) return <p className="text-sm text-red-400">Paid listings did not load. Refresh the page.</p>;
  if (!rows) return <p className="text-sm text-dash-text-muted">Loading paid listings...</p>;
  if (rows.length === 0) return <p className="text-sm text-dash-text-muted">No paid listings yet.</p>;

  const btn = "rounded-lg border border-dash-border px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:border-teal/50 hover:text-white disabled:opacity-40";

  return (
    <ul className="space-y-3">
      {rows.map((l) => {
        const st = stateLine(l);
        const open = !l.admin;
        const kind = FACILITY_KINDS.find((k) => k.id === l.form.kind)?.label ?? l.form.kind;
        return (
          <li key={l.id} className="flex gap-4 rounded-2xl border border-dash-border bg-dash-surface p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <a href={l.photo.fullUrl} target="_blank" rel="noreferrer" className="shrink-0"><img src={l.photo.cardUrl} alt="" className="h-20 w-28 rounded-lg object-cover" /></a>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold text-white">
                {l.form.name}
                {verified[l.id] && <span className="ml-2 text-xs font-medium text-teal">Verified</span>}
              </p>
              <p className="truncate text-xs text-white/50">{l.form.address}</p>
              <p className="mt-0.5 text-xs text-white/50">
                {[kind, l.form.setting, `${l.form.hoops} hoops`, l.form.accessType].filter(Boolean).join(", ")}. Listed by {l.ownerEmail || l.ownerId}
              </p>
              {l.nearby.length > 0 && (
                <p className="mt-0.5 text-xs text-status-pending">
                  Said &quot;different court&quot; to: {l.nearby.map((n) => `${n.name} (${n.meters} m)`).join(", ")}
                </p>
              )}
              <p className="mt-1 text-xs text-white/60">{l.form.description}</p>
              <p className={`mt-2 text-xs font-bold ${st.cls}`}>{st.text}</p>

              {asking?.id === l.id ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-white">
                    {asking.action === "remove"
                      ? "Hide this court, cancel billing and refund the last charge?"
                      : "Keep this as a regular free court and stop billing?"}
                  </span>
                  <button className={btn} onClick={() => run(l, asking.action)}>Yes</button>
                  <button className={btn} onClick={() => setAsking(null)}>No</button>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a className={btn} href={`/courts/${l.courtId}`} target="_blank" rel="noreferrer">Open</a>
                  {open && <button className={btn} disabled={busy === l.id} onClick={() => run(l, verified[l.id] ? "unverify" : "verify")}>{verified[l.id] ? "Remove verified" : "Mark verified"}</button>}
                  {open && <button className={btn} disabled={busy === l.id} onClick={() => setAsking({ id: l.id, action: "free" })}>Make free</button>}
                  {open && <button className={`${btn} hover:border-status-rejected/60`} disabled={busy === l.id} onClick={() => setAsking({ id: l.id, action: "remove" })}>Remove</button>}
                </div>
              )}
              {note[l.id] && <p className="mt-2 text-xs text-white">{note[l.id]}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
