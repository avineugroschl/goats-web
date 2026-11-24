"use client";

// My courts: the owner's one page. Today it lists unfinished drafts; paid
// listings (status, renewal date, Edit, View, Manage plan) join when payment
// is wired in.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { MAX_DRAFTS, STEPS, TXT } from "@/lib/listings/config";
import { Draft, deleteDraft, listDrafts } from "@/lib/listings/drafts";

const T = TXT.my;
const link =
  "rounded text-[14px] font-bold text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

export default function MyCourtsPage() {
  const { user, loading } = useAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [asking, setAsking] = useState<string | null>(null); // draft id awaiting delete confirmation

  const refresh = useCallback(async (uid: string) => {
    setDrafts(await listDrafts(uid).catch(() => []));
  }, []);

  useEffect(() => {
    if (signedIn && user) refresh(user.uid);
  }, [signedIn, user, refresh]);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn title="Sign in to see your courts" showPrice={false} />;
  if (!drafts) return <PageLoading />;

  const full = drafts.length >= MAX_DRAFTS;

  return (
    <div className="min-h-dvh bg-bg">
      <header className="mx-auto flex max-w-[640px] items-center justify-between px-5 pt-4 sm:pt-8">
        <Link href="/" className="wordmark text-[18px] text-ink">G.O.A.T.S</Link>
        <button type="button" className={link} onClick={() => signOut(auth)}>{T.signOut}</button>
      </header>
      <main className="mx-auto max-w-[640px] px-5 pb-16 pt-8">
        <h1 className="mb-6 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{T.title}</h1>

        {drafts.length === 0 && <p className="mb-6 text-[16px] text-text-secondary">{T.empty}</p>}

        <ul className="flex flex-col gap-3">
          {drafts.map((d) => (
            <li key={d.id} className="flex gap-4 rounded-card border border-line bg-white p-4">
              {d.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.photo.cardUrl} alt="" className="h-16 w-24 shrink-0 rounded-control object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold text-ink">{d.form.name.trim() || T.untitled}</p>
                <p className="mt-0.5 text-[14px] text-text-secondary">{T.draft(Math.min(d.step, STEPS.length - 1) + 1, STEPS.length)}</p>
                {asking === d.id ? (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="text-[14px] text-ink">{T.removeAsk}</span>
                    <button type="button" className={link} onClick={async () => { await deleteDraft(d.id); setAsking(null); refresh(user.uid); }}>
                      {T.removeYes}
                    </button>
                    <button type="button" className={link} onClick={() => setAsking(null)}>{T.removeNo}</button>
                  </div>
                ) : (
                  <div className="mt-3 flex gap-4">
                    <Link className={link} href={`/list?d=${d.id}`}>{T.resume}</Link>
                    <button type="button" className={link} onClick={() => setAsking(d.id)}>{T.remove}</button>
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
