"use client";

// Sign-in for business accounts (court owners, advertisers). Shown before the
// walkthrough so nothing a person types is ever lost.
//
// Titles and the lines under them are centred (Avi, 2026-11-27); the email
// label and field stay left, where a form label belongs.
//
// Two ways in, no passwords: Google, or a link sent to the email. Either one
// proves the email is real, which is the point: every business account has a
// working email for receipts and renewal notices. These accounts are separate
// from the app's player accounts (see lib/firebase.ts).
//
// The emailed link brings the person back to the page they were on;
// lib/business-auth finishes the sign-in there. Opened on a different device,
// it asks for the email once more (the "confirm" screen below).

import { useEffect, useState } from "react";
import { SiteNav } from "@/components/site/SiteNav";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { sendSignInLink } from "@/lib/listings/status";
import { BUSINESS_READY, USING_EMULATORS, bizAuth } from "@/lib/firebase";
import { rememberLinkEmail, useBusinessAuth } from "@/lib/business-auth";
import { TXT } from "@/lib/listings/config";
import { validEmail } from "@/lib/validate";
import { wakeOwnerPages } from "@/lib/owners/wake";
import { Button, Field, inputClass } from "./ui";

const T = TXT.signIn;

export function SignIn({ title = T.title }: { title?: string }) {
  const { link, finishLink, dismissLink } = useBusinessAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Someone looking at this screen is about to sign in: wake the server
  // functions their next pages wait on while they do.
  useEffect(() => { wakeOwnerPages(); }, []);

  // Where the emailed link comes back to: this same page, so a person who was
  // starting a listing lands back on it.
  async function send(to: string) {
    setBusy(true);
    setError(null);
    try {
      await sendSignInLink({ email: to, path: window.location.pathname + window.location.search });
      rememberLinkEmail(to);
      return true;
    } catch (e) {
      const code = String((e as { code?: string }).code ?? "");
      setError(code.includes("invalid-argument") ? T.errEmail : code.includes("resource-exhausted") ? T.errTooMany : T.errOther);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validEmail(email)) return setError(T.errEmail);
    const to = email.trim();
    if (link === "needsEmail" || link === "wrongEmail") {
      // The page shows a spinner while this runs and this screen is rebuilt
      // afterwards, so a wrong email is reported through `link`, not here.
      await finishLink(to);
      return;
    }
    if (link === "failed") dismissLink();
    if (await send(to)) {
      setResent(false);
      setSentTo(to);
    }
  }

  async function google() {
    setBusy(true);
    setError(null);
    try {
      await signInWithPopup(bizAuth, new GoogleAuthProvider());
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      // Closing the Google window is not an error worth showing.
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") setError(T.errOther);
    } finally {
      setBusy(false);
    }
  }

  const linkClass =
    "rounded text-[14px] font-medium text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark disabled:opacity-50";
  const shell = (body: React.ReactNode) => (
    <div className="flex min-h-dvh flex-col bg-paper">
      <SiteNav />
      <div className="flex w-full flex-1 flex-col bg-white px-5 pb-8 sm:mx-auto sm:my-12 sm:max-w-[440px] sm:flex-none sm:rounded-card sm:border sm:border-line-warm sm:px-8">
        {body}
      </div>
    </div>
  );

  // Not switched on (the business pool does not exist on this project yet).
  if (!BUSINESS_READY) {
    return shell(
      <>
        <h1 className="mt-8 text-center text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance]">{title}</h1>
        <p className="mt-3 text-center text-[16px] text-text-secondary" role="status">{T.notReady}</p>
      </>
    );
  }

  // Link sent: nothing more to do on this screen but wait for the email.
  if (sentTo) {
    return shell(
      <>
        <h1 className="mt-8 text-center text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance]">{T.sentTitle}</h1>
        <p className="mt-3 text-center text-[16px] leading-[1.5] text-text-secondary [overflow-wrap:anywhere]" role="status">{T.sentLead(sentTo)}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <button
            type="button"
            className={linkClass}
            disabled={busy}
            onClick={async () => { if (await send(sentTo)) setResent(true); }}
          >
            {T.resend}
          </button>
          <button type="button" className={linkClass} onClick={() => { setSentTo(null); setResent(false); setError(null); }}>
            {T.otherEmail}
          </button>
        </div>
        <p className="mt-3 min-h-[20px] text-center text-[14px]" aria-live="polite">
          {error ? <span className="text-coral-dark">{error}</span> : resent ? <span className="text-teal-dark">{T.resent}</span> : null}
        </p>
        {/* Local test mode only: no email goes out, the link is in the test inbox. */}
        {USING_EMULATORS && (
          <a href="/dev/inbox" target="_blank" className="mt-6 block rounded-control border border-dashed border-coral px-4 py-3 text-center text-[14px] font-medium text-coral-dark">
            Local test: open the test inbox for the link
          </a>
        )}
      </>
    );
  }

  const confirming = link === "needsEmail" || link === "wrongEmail";
  return shell(
    <>
      <h1 className="mt-8 text-center text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance]">{confirming ? T.confirmTitle : title}</h1>
      {/* No price under the title: the page they came from already said it (Avi, 2026-11-28). */}
      {confirming && <p className="mt-2 text-center text-[15px] text-text-secondary">{T.confirmLead}</p>}
      {link === "failed" && <p className="mt-4 text-center text-[14px] text-coral-dark" role="alert">{T.expired}</p>}

      {!confirming && (
        <>
          <Button variant="quiet" busy={busy} onClick={google} className="mt-8 w-full">{T.google}</Button>
          <div className="my-5 flex items-center gap-3 text-[13px] text-text-secondary" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            {T.or}
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}

      <form onSubmit={submit} noValidate className={confirming ? "mt-8" : ""}>
        <Field label={T.email} error={error ?? (link === "wrongEmail" ? T.confirmWrong : undefined)}>
          {(id) => <input id={id} className={inputClass} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} />}
        </Field>
        <Button type="submit" busy={busy} className="mt-1 w-full">
          {confirming ? T.go : busy ? T.sending : T.sendLink}
        </Button>
      </form>
    </>
  );
}

// Small centred spinner for the moment before we know who is signed in.
export function PageLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-paper" role="status" aria-label="Loading">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-ink border-t-transparent motion-reduce:animate-none" />
    </div>
  );
}
