"use client";

// Local test inbox (2026-11-28). In local test mode nothing is emailed: every
// email the site would send, and every sign-in link, lands here instead.
// Only works with `npm run dev:local`; elsewhere it says so.

import { useEffect, useState } from "react";
import { USING_EMULATORS } from "@/lib/firebase";

type Item = { id: string; at: number; to: string; subject: string; text: string; link?: string };

export default function DevInbox() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!USING_EMULATORS) return;
    const load = () => fetch("/api/dev/inbox", { cache: "no-store" }).then((r) => r.json()).then((d) => setItems(d.items)).catch(() => setItems([]));
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  if (!USING_EMULATORS) {
    return <main className="mx-auto max-w-[720px] px-5 py-12 text-ink">The test inbox only works in local test mode.</main>;
  }
  const shown = (items ?? []).filter((i) => !filter || i.to.toLowerCase().includes(filter.toLowerCase()));

  return (
    <main className="min-h-dvh bg-paper">
      <div className="mx-auto max-w-[720px] px-5 py-10">
        <p className="text-[13px] font-bold text-coral-dark">Local test mode</p>
        <h1 className="mt-1 text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">Test inbox</h1>
        <p className="mt-2 text-[15px] leading-[1.5] text-text-secondary">
          Every email and sign-in link from this local copy of the site. Nothing here was really sent. Updates every few seconds.
        </p>
        <div className="mt-4 rounded-card border border-line-warm bg-white p-4 text-[14px] leading-[1.6] text-ink">
          <p className="font-bold">Test card for payments</p>
          <p>Number 4242 4242 4242 4242, any future date, any 3 digits, any ZIP.</p>
          <p className="text-text-secondary">Declined card: 4000 0000 0000 0341 (pays once, then fails at renewal).</p>
        </div>
        <input
          className="mt-6 h-11 w-full rounded-control border border-line bg-white px-3.5 text-[16px] text-ink outline-none focus:border-ink"
          placeholder="Filter by email address"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        {!items ? (
          <p className="mt-6 text-text-secondary">Loading</p>
        ) : shown.length === 0 ? (
          <p className="mt-6 text-text-secondary">Nothing yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line-warm rounded-card border border-line-warm bg-white">
            {shown.map((i) => (
              <li key={i.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-bold text-ink">{i.subject}</p>
                    <p className="truncate text-[13px] text-text-secondary">To {i.to}{i.link ? "" : ` · ${new Date(i.at).toLocaleString()}`}</p>
                  </div>
                  {i.link ? (
                    <a href={i.link} className="shrink-0 rounded-control bg-teal px-4 py-2 text-[14px] font-bold text-ink hover:bg-teal-dark">Open link</a>
                  ) : (
                    <button type="button" onClick={() => setOpen(open === i.id ? null : i.id)} className="shrink-0 rounded text-[14px] font-bold text-ink underline underline-offset-2">
                      {open === i.id ? "Hide" : "Read"}
                    </button>
                  )}
                </div>
                {open === i.id && <pre className="mt-3 whitespace-pre-wrap font-sans text-[14px] leading-[1.55] text-ink">{i.text}</pre>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
