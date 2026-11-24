import { initializeApp, getApps } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "firebase/app-check";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

// Local test mode (npm run dev:local): every Firebase service points at the
// emulators started by local-listings.sh in the app repo, under a demo project
// id, so nothing done locally can reach real data. Ports match that repo's
// firebase.json.
export const USING_EMULATORS = process.env.NEXT_PUBLIC_EMULATORS === "1";

const firebaseConfig = {
  apiKey: "AIzaSyAw7GKyo_FxSL0EiapGNYJoOsfXF2Jvqf0",
  authDomain: "goat-db.firebaseapp.com",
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
  if (process.env.NEXT_PUBLIC_APPCHECK_DEBUG_TOKEN) {
    (
      self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string }
    ).FIREBASE_APPCHECK_DEBUG_TOKEN =
      process.env.NEXT_PUBLIC_APPCHECK_DEBUG_TOKEN;
  }
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

if (USING_EMULATORS) {
  const g = globalThis as unknown as { __goatsEmulatorsConnected?: boolean };
  if (!g.__goatsEmulatorsConnected) {
    g.__goatsEmulatorsConnected = true;
    connectAuthEmulator(auth, "http://127.0.0.1:9109", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8180);
    connectStorageEmulator(storage, "127.0.0.1", 9209);
    connectFunctionsEmulator(functions, "127.0.0.1", 5101);
  }
}
