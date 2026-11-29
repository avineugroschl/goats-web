"use client";

// Delete a business account (2026-11-28). Says what will happen, asks for one
// tick, then the server does it all (businessDeleteAccount in the app repo's
// functions/src/accounts.ts) and removes the sign-in.

import { useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { bizAuth } from "@/lib/firebase";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { Button, Panel, panelLead, panelTitle } from "@/components/listing/ui";
import { primaryLink, quietLink } from "@/components/owners/links";
import { OWN } from "@/lib/owners/config";
import { deleteBusinessAccount } from "@/lib/owners/status";

const T = OWN.del;

export default function DeleteBusinessAccount() {
  const { user, loading } = useBusinessAuth();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);

  // Checked first: once deleted, the account is signed out.
  if (done) {
    return (
      <Panel>
        <h1 className={panelTitle}>{T.doneTitle}</h1>
        <p className={panelLead}>{T.doneLead}</p>
        <Link className={`${primaryLink} mt-8`} href="/">{T.home}</Link>
      </Panel>
    );
  }
  if (loading) return <PageLoading />;
  if (!user || user.isAnonymous) return <SignIn title="Sign in to see your courts" />;

  async function go() {
    if (!sure || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await deleteBusinessAccount({ confirm: true });
      setDone(true);
      await signOut(bizAuth).catch(() => undefined);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <Panel current="mine" width="wide">
      <h1 className={panelTitle}>{T.title}</h1>
      <p className={`${panelLead} [overflow-wrap:anywhere]`}>{T.lead(user.email ?? "")}</p>
      <ul className="mt-5 flex flex-col gap-3">
        {T.points.map((p) => (
          <li key={p} className="flex gap-3 text-[16px] leading-[1.5] text-ink">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden="true" />
            {p}
          </li>
        ))}
      </ul>
      <label className="mt-8 flex min-h-11 cursor-pointer items-center gap-3 text-[16px] text-ink">
        <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="h-5 w-5 accent-[#1A1A1A]" />
        {T.confirm}
      </label>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
        <Button busy={busy} dulled={!sure} onClick={go} className="sm:flex-1">{busy ? T.deleting : T.button}</Button>
        <Link href="/my-courts" className={`${quietLink} sm:flex-1`}>{T.keep}</Link>
      </div>
      <p className="mt-3 min-h-[20px] text-[14px] text-coral-dark" role="alert">{failed ? T.err : ""}</p>
    </Panel>
  );
}
