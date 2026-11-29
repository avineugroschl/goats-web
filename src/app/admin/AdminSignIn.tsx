"use client";

// Sign-in for /admin itself (2026-11-28). Before this, /admin sent a
// signed-out visitor to the home page and the only way in was the old
// operator sign-in page (/operator), which is being retired. Admins are
// PLAYER accounts with users/{uid}.isAdmin (the app's own sign-in: email and
// password, or Google), never business accounts.

import { useState } from "react";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

const box = "w-full rounded-lg border border-dash-border bg-dash-bg px-3.5 py-3 text-[15px] text-white outline-none focus:border-teal/60";
const btn = "w-full rounded-lg px-4 py-3 text-[15px] font-bold transition-colors disabled:opacity-50";

export function AdminSignIn({ notAdmin = false }: { notAdmin?: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setError(code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found") ? "Wrong email or password." : "That did not work. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-dash-bg px-5">
      <div className="w-full max-w-[380px] rounded-2xl border border-dash-border bg-dash-surface p-7">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app-icon.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="wordmark text-sm text-white">G.O.A.T.S</span>
          <span className="rounded bg-coral/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-coral">Admin</span>
        </div>
        {notAdmin ? (
          <>
            <p className="mt-6 text-[15px] text-white/80">This account is not an admin.</p>
            <button className={`${btn} mt-5 border border-dash-border text-white/80 hover:border-teal/50`} onClick={() => signOut(auth)}>Sign out</button>
          </>
        ) : (
          <form
            className="mt-6 flex flex-col gap-3"
            onSubmit={(e) => { e.preventDefault(); run(() => signInWithEmailAndPassword(auth, email.trim(), password)); }}
          >
            <button type="button" disabled={busy} className={`${btn} border border-dash-border text-white hover:border-teal/50`} onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))}>
              Continue with Google
            </button>
            <p className="my-1 text-center text-xs text-white/30">or</p>
            <input className={box} type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={box} type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" disabled={busy} className={`${btn} bg-teal text-dash-bg hover:bg-teal-dark`}>{busy ? "Signing in" : "Sign in"}</button>
            <p className="min-h-[20px] text-sm text-coral" role="alert">{error ?? ""}</p>
          </form>
        )}
      </div>
    </main>
  );
}
