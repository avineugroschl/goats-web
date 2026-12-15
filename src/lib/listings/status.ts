"use client";

// Paid listings as the website sees them: read-only. Everything here is
// written by the server (functions/src/listings.ts in the app repo).

import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
// Two connections (see lib/firebase.ts): owners are business accounts, the
// admin page is a player-pool admin. Each call below uses the right one.
import { bizDb, bizFunctions, db, functions } from "@/lib/firebase";
import { ListingForm, ListingPhoto } from "./drafts";

export type Listing = {
  id: string;
  ownerId: string;
  ownerEmail: string;
  form: ListingForm;
  photo: ListingPhoto;
  courtId: string;
  admin: null | "removed" | "free";
  hidden?: boolean; // the owner's own switch: off the app, billing untouched
  ownerRemoved?: boolean; // the owner deleted it; never shown again
  refunded?: boolean;
  nearby: { id: string; name: string; meters: number }[];
  stripe: {
    status: string;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: number | null;
    pastDueSince: number | null;
  };
};

const COL = "court_listings";
const GRACE_MS = 7 * 24 * 60 * 60 * 1000; // must match GRACE_DAYS in functions/src/listings.ts

function fromDoc(id: string, d: Record<string, unknown>): Listing {
  return { id, ...(d as Omit<Listing, "id">), admin: (d.admin as Listing["admin"]) ?? null, nearby: (d.nearby as Listing["nearby"]) ?? [] };
}

export async function loadListing(id: string): Promise<Listing | null> {
  const snap = await getDoc(doc(bizDb, COL, id));
  return snap.exists() ? fromDoc(snap.id, snap.data()) : null;
}

export async function listListings(uid: string): Promise<Listing[]> {
  const snap = await getDocs(query(collection(bizDb, COL), where("ownerId", "==", uid)));
  return snap.docs.map((d) => fromDoc(d.id, d.data())).filter((l) => !l.ownerRemoved).sort((a, b) => a.form.name.localeCompare(b.form.name));
}

export async function listAllListings(): Promise<Listing[]> {
  const snap = await getDocs(collection(db, COL));
  return snap.docs.map((d) => fromDoc(d.id, d.data()));
}

export type ListingState =
  | { kind: "live"; date: Date | null }
  | { kind: "ending"; date: Date | null }
  | { kind: "pastDue"; date: Date }
  | { kind: "off" }
  | { kind: "hidden" } // paid for, but the owner has it off the app
  | { kind: "removed" }
  | { kind: "free" };

// The display form of the server's one visibility rule (`courtShouldBeLive`
// in functions/src/listings.ts). Derived from the Stripe mirror every time it
// is shown; never stored. Change the two together.
export function listingState(l: Pick<Listing, "admin" | "stripe" | "hidden">, nowMs: number): ListingState {
  if (l.admin === "removed") return { kind: "removed" };
  if (l.admin === "free") return { kind: "free" };
  const s = l.stripe;
  const end = s.currentPeriodEnd ? new Date(s.currentPeriodEnd) : null;
  const paid = s.status === "active" || s.status === "trialing" || (s.status === "past_due" && Boolean(s.pastDueSince) && nowMs < (s.pastDueSince ?? 0) + GRACE_MS);
  if (l.hidden && paid) return { kind: "hidden" };
  if (s.status === "active" || s.status === "trialing") {
    return s.cancelAtPeriodEnd ? { kind: "ending", date: end } : { kind: "live", date: end };
  }
  if (s.status === "past_due" && s.pastDueSince && nowMs < s.pastDueSince + GRACE_MS) {
    return { kind: "pastDue", date: new Date(s.pastDueSince + GRACE_MS) };
  }
  return { kind: "off" };
}

export const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

// ── Server calls ─────────────────────────────────────────────────────────

type Suggestion = { placeId: string; text: string };
export type NearbyCourt = { id: string; name: string; meters: number };

// Owner actions run as the business account; admin and public ones do not.
const call = <I, O>(name: string, as: "owner" | "player" = "owner") => async (input: I): Promise<O> =>
  (await httpsCallable<I, O>(as === "owner" ? bizFunctions : functions, name)(input)).data;

export const suggestAddress = call<{ input: string; token: string }, { suggestions: Suggestion[] }>("listingAddressSuggest");
export const resolveAddress = call<{ placeId: string; token: string }, { address: string; lat: number; lng: number; nearby: NearbyCourt[] }>("listingAddressResolve");
// The emailed sign-in link is sent by our own server (branded email).
export const sendSignInLink = call<{ email: string; path: string }, { ok: boolean }>("businessSignInLink");
export const startCheckout = call<{ listingId: string }, { url: string }>("listingCheckout");
export const openPortal = call<Record<string, never>, { url: string }>("listingPortal");
export const updateListing = call<{ listingId: string; form: ListingForm; photo: ListingPhoto }, { ok: boolean }>("listingUpdate");
export const ownerListingAction = call<{ listingId: string; action: "hide" | "show" | "delete"; confirm?: true }, { ok: boolean }>("listingOwnerAction");
export const adminListingAction = call<{ listingId: string; action: "remove" | "free" | "verify" | "unverify" }, { ok: boolean; refunded?: boolean; refundByHand?: boolean }>("listingAdmin", "player");
export const sendAdInquiry = call<{ name: string; email: string; message: string }, { ok: boolean }>("advertiseInquiry", "player");
