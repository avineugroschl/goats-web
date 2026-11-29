"use client";

// Court owners as the website sees them. Everything is written by the server
// (functions/src/owners.ts in the app repo); this file reads and calls.

import { collection, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { bizDb, bizFunctions, functions } from "@/lib/firebase";
import type { ListingPhoto } from "@/lib/listings/drafts";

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

export type ToolsPage = {
  court: { id: string; name: string; address: string; photo: string; published: boolean; listed: boolean };
  tools: (ToolsMirror & { on: boolean }) | null;
  status?: { text: string; expiresAt: number | null } | null;
  deal?: { text: string } | null;
  pushesLeft?: number;
  nextPushAt?: number | null;
  stats?: {
    hereNow: number;
    savedBy: number;
    checkInsWeek: number;
    checkInsMonth: number;
    views: number | null;
    days: { day: string; count: number }[];
    busiest: { weekday: string; hour: number; count: number }[];
  };
};

const call = <I, O>(name: string, as: "owner" | "player" = "owner") => async (input: I): Promise<O> =>
  (await httpsCallable<I, O>(as === "owner" ? bizFunctions : functions, name)(input)).data;

type Contact = { contactName: string; role: string; phone: string; note: string };
type Asked = { status: "pending" | "approved"; requestId?: string };

export const requestClaim = call<Contact & { courtId: string }, Asked>("ownerClaimRequest");
export const requestVerify = call<Contact & { listingId: string }, Asked>("ownerVerifyRequest");
export const withdrawRequest = call<{ requestId: string }, { ok: boolean }>("ownerWithdraw");
export const updateOwnedCourt = call<
  { courtId: string; hours: string; phone: string; bookingUrl: string; description: string; photo: ListingPhoto | null },
  { ok: boolean; changed: boolean }
>("ownerCourtUpdate");
export const startTools = call<{ courtId: string }, { url: string }>("venueToolsCheckout");
export const loadToolsPage = call<{ courtId: string }, ToolsPage>("venueToolsState");
export const setTools = call<
  { courtId: string; notify: boolean; status?: { text: string; days: number } | null; deal?: { text: string } | null },
  { ok: boolean; pushesLeft: number; pushed?: boolean }
>("venueToolsSet");
export const messagePlayers = call<{ courtId: string; message: string }, { ok: boolean; pushesLeft: number }>("venueToolsMessage");

export const deleteBusinessAccount = call<{ confirm: true }, { ok: boolean }>("businessDeleteAccount");

// Admin (player-pool admin account).
export type AdminOwnerRow = OwnerRequest & {
  ownerId: string;
  ownerEmail: string;
  contactName: string;
  role: string;
  phone: string;
  note: string;
  createdAt: number | null;
  decidedAt: number | null;
  lastEditAt: number | null;
  lastSignIn: string | null;
  tools: "on" | "ending" | "off" | null;
};
export const ownerAdminList = call<{ action: "list" }, { requests: AdminOwnerRow[] }>("ownerAdmin", "player");
export const ownerAdminAct = call<{ action: "approve" | "decline" | "remove"; requestId: string }, { ok: boolean }>("ownerAdmin", "player");

/** "Thu 6pm" */
export function slotLabel(weekday: string, hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${weekday} ${h}${hour < 12 ? "am" : "pm"}`;
}
