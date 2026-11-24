"use client";

// Sign-in for the paid listing flow. Shown before the walkthrough so nothing
// a person types is ever lost. Same Firebase accounts as the apps.

import { useState } from "react";
import Link from "next/link";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { LISTING_PRICE, TXT } from "@/lib/listings/config";
import { Button, Field, inputClass } from "./ui";

const T = TXT.signIn;

function messageFor(code: string): string {
  if (code === "auth/email-already-in-use") return T.errTaken;
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(code)) return T.errWrong;
  if (code === "auth/invalid-email") return T.errEmail;
  if (code === "auth/weak-password") return T.errPassword;
  return T.errOther;
}

export function SignIn({ title = T.title, showPrice = true }: { title?: string; showPrice?: boolean }) {
  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setNote(null);
    try {
      await fn();
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      // Closing the Google window is not an error worth showing.
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setNote({ text: messageFor(code), bad: true });
      }
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setNote({ text: T.errEmail, bad: true });
    if (password.length < 6) return setNote({ text: T.errPassword, bad: true });
    run(() =>
      mode === "create"
        ? createUserWithEmailAndPassword(auth, email.trim(), password)
        : signInWithEmailAndPassword(auth, email.trim(), password)
    );
  }

  function forgot() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setNote({ text: T.errEmail, bad: true });
    run(async () => {
      await sendPasswordResetEmail(auth, email.trim());
      setNote({ text: T.resetSent, bad: false });
    });
  }

  const link =
    "rounded text-[14px] font-medium text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

  return (
    <div className="flex min-h-dvh flex-col bg-bg sm:items-center sm:justify-center sm:py-10">
      <div className="flex w-full flex-1 flex-col bg-white px-5 pb-8 pt-4 sm:max-w-[440px] sm:flex-none sm:rounded-card sm:border sm:border-line sm:px-8 sm:pt-6">
        <Link href="/" className="wordmark text-[18px] text-ink">G.O.A.T.S</Link>
        <h1 className="mt-10 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{title}</h1>
        {showPrice && (
          <p className="mt-2 text-[15px] text-text-secondary">
            {LISTING_PRICE.label} {LISTING_PRICE.per}
          </p>
        )}

        <Button variant="quiet" busy={busy} onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))} className="mt-8 w-full">
          {T.google}
        </Button>

        <div className="my-5 flex items-center gap-3 text-[13px] text-text-secondary" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          {T.or}
          <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={submit} noValidate>
          <Field label={T.email}>
            {(id) => <input id={id} className={inputClass} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Field label={T.password} error={note?.bad ? note.text : undefined}>
            {(id) => <input id={id} className={inputClass} type="password" autoComplete={mode === "create" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />}
          </Field>
          {note && !note.bad && <p className="mb-3 text-[14px] text-teal-dark" role="status">{note.text}</p>}
          <Button type="submit" busy={busy} className="mt-1 w-full">{T.go}</Button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <button type="button" className={link} onClick={() => { setMode(mode === "create" ? "signin" : "create"); setNote(null); }}>
            {mode === "create" ? T.toSignIn : T.toCreate}
          </button>
          {mode === "signin" && (
            <button type="button" className={link} onClick={forgot}>{T.forgot}</button>
          )}
        </div>
      </div>
    </div>
  );
}

// Small centred spinner for the moment before we know who is signed in.
export function PageLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg" role="status" aria-label="Loading">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-ink border-t-transparent motion-reduce:animate-none" />
    </div>
  );
}
