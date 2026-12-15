"use client";

// Court owners as the website sees them. Everything is written by the server
// (functions/src/owners.ts in the app repo); this file reads and calls.

import { collection, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { bizDb, bizFunctions, functions } from "@/lib/firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { bizStorage } from "@/lib/firebase";
import { processCourtGalleryImage } from "@/lib/processImage";
import type { ListingForm, ListingPhoto } from "@/lib/listings/drafts";

export type OwnerRequest = {
  id: string;
  kind: "claim" | "verify";
  courtId: string;
  courtName: string;
  courtAddress: string;
  listingId: string | null;
  status: "pending" | "approved" | "declined" | "withdrawn" | "removed";
};

export type ToolsMirror = {
  admin: null | "ended";
  stripe: { status: string; cancelAtPeriodEnd: boolean; currentPeriodEnd: number | null; pastDueSince: number | null };
};

const GRACE_MS = 7 * 24 * 60 * 60 * 1000; // owners.ts GRACE_MS

// The display twin of `toolsActive` in owners.ts. Change the two together.
export type ToolsState =
  | { kind: "on"; date: Date | null }
  | { kind: "ending"; date: Date | null }
  | { kind: "pastDue"; date: Date }
  | { kind: "off" };
export function toolsState(t: ToolsMirror | null | undefined, nowMs: number): ToolsState {
  if (!t || t.admin) return { kind: "off" };
  const s = t.stripe;
  const end = s.currentPeriodEnd ? new Date(s.currentPeriodEnd) : null;
  if (s.status === "active" || s.status === "trialing") return s.cancelAtPeriodEnd ? { kind: "ending", date: end } : { kind: "on", date: end };
  if (s.status === "past_due" && s.pastDueSince && nowMs < s.pastDueSince + GRACE_MS) return { kind: "pastDue", date: new Date(s.pastDueSince + GRACE_MS) };
  return { kind: "off" };
}

/** The signed-in account's requests (claims and verifications), newest first. */
export async function listMyRequests(uid: string): Promise<OwnerRequest[]> {
  const snap = await getDocs(query(collection(bizDb, "owner_requests"), where("ownerId", "==", uid)));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<OwnerRequest, "id">), createdMs: (d.get("createdAt")?.toMillis?.() as number) ?? 0 }))
    .sort((a, b) => b.createdMs - a.createdMs);
}

/** Venue tools the signed-in account pays for, by court id. */
export async function listMyTools(uid: string): Promise<Record<string, ToolsMirror>> {
  const snap = await getDocs(query(collection(bizDb, "venue_tools"), where("ownerId", "==", uid)));
  return Object.fromEntries(snap.docs.map((d) => [d.id, d.data() as ToolsMirror]));
}

// What the court dashboard's frame knows about one court (ownerCourtHome).
// The server decides who this account is to the court; pages never work it
// out themselves.
export type CourtHome = {
  courtId: string;
  role: "lister" | "claimer";
  verified: boolean;
  pending: boolean; // a verification (or claim) request is waiting on Avi
  published: boolean;
  form: ListingForm;
  photo: ListingPhoto;
  descriptionMax: number;
  listing: { id: string; admin: null | "removed" | "free"; hidden: boolean; stripe: ToolsMirror["stripe"] } | null;
  tools: (ToolsMirror & { on: boolean }) | null;
};

// The day-by-day schedule, in the shape the apps already read off a court.
export type Hours = { open: string; close: string }; // "06:00", "22:00"
export type Week = Record<string, Hours | null>; // monday..sunday; null = closed
export type Special = Record<string, { closed: true } | Hours>; // YYYY-MM-DD

export type SentNotice = { id: string; message: string; sentAt: number | null; recipients: number | null; failed: boolean };

export type ToolsPage = {
  court: { id: string; name: string; address: string; photo: string; published: boolean; listed: boolean };
  tools: (ToolsMirror & { on: boolean }) | null;
  status?: { text: string; expiresAt: number | null } | null;
  deal?: { text: string } | null;
  pushesLeft?: number;
  nextPushAt?: number | null;
  savedBy?: number;
  history?: SentNotice[];
  schedule?: { enabled: boolean; week: Week; special: Special };
};

// 90 days of raw material for the Stats page (venueToolsStats). One check-in
// row per player per day, in the court's own time zone; no player ids.
export type CourtStats = {
  today: string; // YYYY-MM-DD at the court
  checkIns: { day: string; dow: number; hour: number }[];
  viewDays: Record<string, number> | null;
  viewers: number | null;
  ratings: number | null;
  followers: { from: number; to: number | null }[];
  here: { name: string; photo: string }[]; // name "" = an anonymous player
};

export type GalleryPhoto = { id: string; url: string; mine: boolean; at: number };

const call = <I, O>(name: string, as: "owner" | "player" = "owner") => async (input: I): Promise<O> =>
  (await httpsCallable<I, O>(as === "owner" ? bizFunctions : functions, name)(input)).data;

type Contact = { contactName: string; role: string; email: string; phone: string; note: string };
type Asked = { status: "pending" | "approved"; requestId?: string };

export const requestClaim = call<Contact & { courtId: string }, Asked>("ownerClaimRequest");
export const requestVerify = call<Contact & { listingId: string }, Asked>("ownerVerifyRequest");
export const withdrawRequest = call<{ requestId: string }, { ok: boolean }>("ownerWithdraw");
// What a business account may know about a court before it runs it. The
// photo is null unless the account already runs the court (ownerCourtsBrief).
export type CourtBrief = { name: string; mine: boolean; taken: boolean; listed: boolean; photo: string | null };
export const courtsBrief = call<{ courtId?: string }, { courts: Record<string, CourtBrief> }>("ownerCourtsBrief");
export const loadCourtHome = call<{ courtId: string }, CourtHome>("ownerCourtHome");
export const updateOwnedCourt = call<
  { courtId: string; form: ListingForm; photo: ListingPhoto | null },
  { ok: boolean; changed: boolean }
>("ownerCourtUpdate");
type GalleryIn =
  | { courtId: string; action: "list" }
  | { courtId: string; action: "add"; photos: { url: string; storagePath: string }[] }
  | { courtId: string; action: "remove"; photoId: string };
export const gallery = call<GalleryIn, { photos: GalleryPhoto[]; added?: number; full?: boolean }>("ownerGallery");
export const saveSchedule = call<{ courtId: string; enabled: boolean; week: Week; special: Special }, { ok: boolean }>("venueToolsSchedule");
export const leaveCourt = call<{ courtId: string; confirm: true }, { ok: boolean }>("ownerLeave");
export const loadStats = call<{ courtId: string }, CourtStats>("venueToolsStats");

/** Puts one gallery photo in the account's own storage folder (the only place
 *  the server accepts gallery files from). 800 wide, like the apps' gallery. */
export async function uploadGalleryPhoto(uid: string, file: File): Promise<{ url: string; storagePath: string }> {
  const blob = await processCourtGalleryImage(file);
  const storagePath = `listing_photos/${uid}/gallery_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;
  const r = ref(bizStorage, storagePath);
  await uploadBytes(r, blob, { contentType: blob.type || "image/webp" });
  return { url: await getDownloadURL(r), storagePath };
}
export const startTools = call<{ courtId: string }, { url: string }>("venueToolsCheckout");
export const loadToolsPage = call<{ courtId: string }, ToolsPage>("venueToolsState");
export const setTools = call<
  { courtId: string; notify: boolean; status?: { text: string; for: string } | null; deal?: { text: string } | null },
  { ok: boolean; pushesLeft: number; pushed?: boolean }
>("venueToolsSet");
export const messagePlayers = call<{ courtId: string; message: string; alsoAnnounce: boolean }, { ok: boolean; pushesLeft: number }>("venueToolsMessage");

export const deleteBusinessAccount = call<{ confirm: true }, { ok: boolean }>("businessDeleteAccount");

// Admin (player-pool admin account).
export type AdminOwnerRow = OwnerRequest & {
  ownerId: string;
  ownerEmail: string;
  contactName: string;
  role: string;
  // The email typed on the form; older requests have none.
  contactEmail: string;
  phone: string;
  note: string;
  createdAt: number | null;
  decidedAt: number | null;
  lastEditAt: number | null;
  lastSignIn: string | null;
  tools: "on" | "ending" | "off" | null;
};
export const ownerAdminList = call<{ action: "list" }, { requests: AdminOwnerRow[] }>("ownerAdmin", "player");
export const ownerAdminAct = call<{ action: "approve" | "decline" | "remove"; requestId: string; reason?: string }, { ok: boolean }>("ownerAdmin", "player");

/** "Thu 6pm" */
export function slotLabel(weekday: string, hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${weekday} ${h}${hour < 12 ? "am" : "pm"}`;
}
