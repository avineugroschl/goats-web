"use client";

// Who is signed in to a BUSINESS account (court owners, advertisers). This is
// what every listing screen and the account button in the top bar read. It is
// separate from lib/auth-context, which is the player pool and is only used
// by the admin page and the old operator portal. See lib/firebase.ts.
//
// It also finishes an emailed sign-in link: the link brings the person back
// to the page they were on, and this completes the sign-in there.

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { User, isSignInWithEmailLink, onAuthStateChanged, signInWithEmailLink } from "firebase/auth";
import { BUSINESS_READY, bizAuth } from "@/lib/firebase";
import { wakeOwnerPages } from "@/lib/owners/wake";

const EMAIL_KEY = "goatsBusinessSignInEmail";

// The email a link was sent to, kept on this device so the link can be
// finished without asking for it again.
export function rememberLinkEmail(email: string) {
  try { window.localStorage.setItem(EMAIL_KEY, email); } catch {}
}
function recallLinkEmail(): string {
  try { return window.localStorage.getItem(EMAIL_KEY) ?? ""; } catch { return ""; }
}
function forgetLinkEmail() {
  try { window.localStorage.removeItem(EMAIL_KEY); } catch {}
}

// Take the one-time sign-in details out of the address bar, keeping anything
// else that was there (which draft, and so on).
function cleanAddress() {
  const u = new URL(window.location.href);
  for (const k of ["apiKey", "oobCode", "mode", "lang", "tenantId", "continueUrl"]) u.searchParams.delete(k);
  window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
}

type LinkState =
  | "none" // no emailed link on this page
  | "finishing" // signing in from the link
  | "needsEmail" // link opened on a device that does not know the email
  | "wrongEmail" // ...and the email typed there was not the one it was sent to
  | "failed"; // link used already or too old

type Ctx = {
  user: User | null;
  loading: boolean;
  link: LinkState;
  finishLink: (email: string) => Promise<boolean>;
  dismissLink: () => void;
};

const BusinessAuthContext = createContext<Ctx>({
  user: null,
  loading: true,
  link: "none",
  finishLink: async () => false,
  dismissLink: () => {},
});

export function BusinessAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [known, setKnown] = useState(!BUSINESS_READY); // nothing to wait for when it is switched off
  const [link, setLink] = useState<LinkState>("none");

  const finishLink = useCallback(async (email: string): Promise<boolean> => {
    setLink("finishing");
    try {
      await signInWithEmailLink(bizAuth, email.trim(), window.location.href);
      forgetLinkEmail();
      cleanAddress();
      setLink("none");
      return true;
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      // A wrong email can be corrected; anything else means the link is spent.
      if (code === "auth/invalid-email") {
        setLink("wrongEmail");
      } else {
        forgetLinkEmail();
        cleanAddress();
        setLink("failed");
      }
      return false;
    }
  }, []);

  const dismissLink = useCallback(() => setLink("none"), []);

  useEffect(() => {
    if (!BUSINESS_READY) return;
    let first = true;
    const unsub = onAuthStateChanged(bizAuth, (u) => {
      setUser(u);
      setKnown(true);
      // A signed-in business account, on any page of the site: its owner
      // pages are likely next, so their server functions are woken now.
      if (u && !u.isAnonymous) wakeOwnerPages();
      if (!first) return;
      first = false;
      // An emailed link in the address is only acted on once we know nobody
      // is signed in. Someone already signed in who opens an old link just
      // has it tidied out of the address; otherwise signing out later would
      // bring up a stale "confirm your email" screen.
      if (!isSignInWithEmailLink(bizAuth, window.location.href)) return;
      if (u) return cleanAddress();
      const email = recallLinkEmail();
      if (email) void finishLink(email);
      else setLink("needsEmail");
    });
    return unsub;
  }, [finishLink]);

  return (
    <BusinessAuthContext.Provider value={{ user, loading: !known || link === "finishing", link, finishLink, dismissLink }}>
      {children}
    </BusinessAuthContext.Provider>
  );
}

export function useBusinessAuth() {
  return useContext(BusinessAuthContext);
}
