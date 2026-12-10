"use client";

import { useState } from "react";
import { OWN } from "@/lib/owners/config";

const D = OWN.dash;

// One action's busy state and the line under its buttons.
export function useAction(onDone: () => void) {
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
      setMsg({ ok: false, text: D.errAction });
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

// "Also send a notification" under a banner or promo. Off and explained when
// today's notifications are used up.
export function NotifyBox({ on, setOn, left }: { on: boolean; setOn: (v: boolean) => void; left: number }) {
  if (left <= 0) return <p className="mt-3 text-[13px] text-text-secondary">{D.notifyNone}</p>;
  return (
    <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-ink">
      <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="h-5 w-5 accent-[#1A1A1A]" />
      {D.notify}
    </label>
  );
}

