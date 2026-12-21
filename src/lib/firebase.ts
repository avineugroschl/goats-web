import { initializeApp, getApps } from "firebase/app";
import {
  initializeAppCheck,
  CustomProvider,
} from "firebase/app-check";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import {
  getAuth,
  connectAuthEmulator,
  initializeAuth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  type Auth,
} from "firebase/auth";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

// Local test mode (npm run dev:local): every Firebase service points at the
// emulators started by local-listings.sh in the app repo, under a demo project
// id, so nothing done locally can reach real data. Ports match that repo's
// firebase.json.
export const USING_EMULATORS = process.env.NEXT_PUBLIC_EMULATORS === "1";

const firebaseConfig = {
  apiKey: "AIzaSyAw7GKyo_FxSL0EiapGNYJoOsfXF2Jvqf0",
  // Our own address, not goat-db.firebaseapp.com, so that is what Google's
  // sign-in window names. Works only together with the /__/auth/ rewrite in
  // next.config.ts and the redirect address listed in Google Cloud Console
  // (see the note there). 2026-12-20.
  authDomain: "www.goatssportsapp.com",
  databaseURL: "https://goat-db-default-rtdb.firebaseio.com",
  projectId: USING_EMULATORS ? "demo-goats" : "goat-db",
  storageBucket: "goat-db.firebasestorage.app",
  messagingSenderId: "107746273734",
  appId: "1:107746273734:web:1f60c66f2f3c476c5c6ac7",
  measurementId: "G-2DV6X1DCW0",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// App Check (reCAPTCHA Enterprise). The site key is public by design (it
// ships in this bundle either way), so it's hardcoded like the Firebase
// config above — env var kept as an optional override. Browser-only:
// reCAPTCHA can't run during SSR/build (server reads use the Admin SDK,
// which doesn't need App Check).
// For local dev after enforcement, set NEXT_PUBLIC_APPCHECK_DEBUG_TOKEN to a
// debug token registered in the console.
const recaptchaSiteKey =
  process.env.NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY ||
  "6LcJfYEtAAAAADldKp0PbFN3KUfufd1-Vw90dTOl";
if (typeof window !== "undefined" && recaptchaSiteKey && !USING_EMULATORS) {
  // No debug token here: a debug token in a public setting would be a pass
  // for anyone who read the page source.
  initializeAppCheck(app, { provider: serverPass(() => auth), isTokenAutoRefreshEnabled: false });
}

// Where the site's database pass comes from (2026-12-14). It used to be a bot
// check any visitor passed, so anyone could read the database from this
// site's browser console with a hand-made account. Now the site's server
// issues the pass (api/app-check), and only to the admin, old-portal
// operators and confirmed business accounts. A signed-out visitor never asks.
function serverPass(getAuthFor: () => Auth) {
  return new CustomProvider({
    getToken: async () => {
      const a = getAuthFor();
      await a.authStateReady();
      const user = a.currentUser;
      if (!user) throw new Error("No database pass while signed out");
      const r = await fetch("/api/app-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: await user.getIdToken() }),
      });
      if (!r.ok) throw new Error(`No database pass for this account (${r.status})`);
      return (await r.json()) as { token: string; expireTimeMillis: number };
    },
  });
}

// ── Business accounts ──────────────────────────────────────────────────────
// Court owners and advertisers sign in to a SEPARATE pool of users from the
// app's players: an Identity Platform "tenant" inside this same project
// (decided 2026-11-27). Same email, two unrelated accounts. Nothing a
// business does here can touch a player's sign-in, and the reverse.
//
// It gets its own Firebase app ("business") so its sign-in, database, storage
// and function calls all carry the business account, while everything else on
// the site (the admin page, the old operator portal) keeps using the player
// pool through `auth` / `db` / `functions` below, exactly as before.
//
// The tenant id comes from NEXT_PUBLIC_BUSINESS_TENANT_ID, set once the
// tenant exists on the real project (a go-live step). Locally the emulator
// uses "business-local". Until the id is set BUSINESS_READY is false and the
// sign-in screen says so: it must never fall back to the player pool.
export const BUSINESS_TENANT_ID = USING_EMULATORS
  ? "business-local"
  : process.env.NEXT_PUBLIC_BUSINESS_TENANT_ID ?? "";
export const BUSINESS_READY = Boolean(BUSINESS_TENANT_ID);

const bizApp = getApps().find((a) => a.name === "business") ?? initializeApp(firebaseConfig, "business");
if (typeof window !== "undefined" && recaptchaSiteKey && !USING_EMULATORS) {
  try {
    initializeAppCheck(bizApp, { provider: serverPass(() => bizAuth), isTokenAutoRefreshEnabled: false });
  } catch {
    // already set up for this app (dev hot reload)
  }
}
function makeBusinessAuth(): Auth {
  if (typeof window === "undefined") return getAuth(bizApp);
  try {
    // Signed-in state is kept in localStorage, not IndexedDB: iPhone Safari
    // can freeze a page mid-IndexedDB-write and lock every later page out of
    // it ("signed in, but shown the sign-in screen after a long wait").
    return initializeAuth(bizApp, {
      persistence: browserLocalPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(bizApp); // already made (dev hot reload)
  }
}
export const bizAuth = makeBusinessAuth();
// Not remembered across page loads by the SDK, so it is set here every time.
bizAuth.tenantId = BUSINESS_TENANT_ID || null;
export const bizDb = getFirestore(bizApp);
export const bizStorage = getStorage(bizApp);
export const bizFunctions = getFunctions(bizApp);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

if (USING_EMULATORS) {
  // Remembered per Firebase app, not as one global yes/no: the dev server
  // builds this file separately for different pages, each with its own app,
  // and a single global flag left every one after the first talking to the
  // real Firebase (refused: "permission denied on the service"). 2026-11-26.
  const g = globalThis as unknown as { __goatsEmulatorApps?: WeakSet<object> };
  g.__goatsEmulatorApps ??= new WeakSet();
  if (!g.__goatsEmulatorApps.has(app)) {
    g.__goatsEmulatorApps.add(app);
    connectAuthEmulator(auth, "http://127.0.0.1:9109", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8180);
    connectStorageEmulator(storage, "127.0.0.1", 9209);
    connectFunctionsEmulator(functions, "127.0.0.1", 5101);
  }
  if (!g.__goatsEmulatorApps.has(bizApp)) {
    g.__goatsEmulatorApps.add(bizApp);
    connectAuthEmulator(bizAuth, "http://127.0.0.1:9109", { disableWarnings: true });
    connectFirestoreEmulator(bizDb, "127.0.0.1", 8180);
    connectStorageEmulator(bizStorage, "127.0.0.1", 9209);
    connectFunctionsEmulator(bizFunctions, "127.0.0.1", 5101);
  }
}
