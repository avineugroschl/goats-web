"use client";

// The background wake-up (2026-12-21).
//
// The server functions behind the owner pages go to sleep when nobody has
// used them for a few minutes, and a sleeping one takes several seconds to
// answer its first call. So the screens that come BEFORE those pages (the
// sign-in screen, My courts, a court's dashboard) quietly wake the functions
// the next pages will wait on. By the time someone has signed in and picked
// a court, they are already awake.
//
// The ping is sent on its own, not through the Firebase SDK, so it carries no
// account and no database pass. The server answers it with "ok" and nothing
// else (wakeUp in functions/src/business.ts in the app repo). A function must
// handle the ping there before it is added to this list.

import { USING_EMULATORS } from "@/lib/firebase";

const FUNCTIONS = [
  "businessSignInLink", // sending the sign-in email
  "ownerCourtsBrief", // My courts
  "ownerCourtHome", // every dashboard page
  "ownerGallery", // the dashboard's Court page
  "venueToolsState", // Announcements, Schedule, Promo, Notifications
  "venueToolsStats", // Stats
];

// Local test mode talks to the emulator; otherwise the real project.
const BASE = USING_EMULATORS
  ? "http://127.0.0.1:5101/demo-goats/us-central1"
  : "https://us-central1-goat-db.cloudfunctions.net";

// A woken function stays awake for roughly 15 minutes. Asking again sooner
// would only be noise, so one round per browser tab every 8 minutes at most.
const EVERY_MS = 8 * 60 * 1000;
const KEY = "goatsWokeAt";

export function wakeOwnerPages() {
  if (typeof window === "undefined") return;
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < EVERY_MS) return;
    window.sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // No storage (private mode): ping anyway; it is harmless.
  }
  for (const name of FUNCTIONS) {
    // Nothing waits on the answer and a failure changes nothing.
    void fetch(`${BASE}/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: { wake: true } }),
      credentials: "omit",
    }).catch(() => undefined);
  }
}
