"use client";

// Listing drafts: the one owner of what a person has typed into the
// walkthrough before paying. A draft is the owner's private working copy in
// `listing_drafts/{id}` (rules: only the owner reads or writes it). The paid
// listing and the court are created from it by the server at checkout, never
// by the browser.

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
// Drafts and their photos belong to a business account, so they go through
// the business connection (see lib/firebase.ts).
import { bizDb as db, bizStorage as storage } from "@/lib/firebase";
import { processCourtCardImage, processCourtFullImage } from "@/lib/processImage";
import { validPhone } from "@/lib/validate";
import { AccessType, CourtCondition, CourtSetting, FacilityKindId, StepId, ThreePointLine, TXT } from "./config";

// Field for field what the apps' Add Court form collects. Nothing is preset
// except the hoop count, so every choice on a paid court is one the owner
// actually made. `kind` is no longer asked (2026-12-08); it stays in the type
// because listings made before then carry one.
export type ListingForm = {
  name: string;
  address: string;
  // Set only by picking an address from the lookup (then nudged by dragging
  // the pin). null means the address was typed but never picked.
  lat: number | null;
  lng: number | null;
  kind: FacilityKindId | null;
  setting: CourtSetting | null;
  accessType: AccessType | null;
  hoops: number;
  hasLights: boolean | null; // asked for outdoor courts only; indoor is always lit
  condition: CourtCondition | null;
  threePointLine: ThreePointLine | null;
  hours: string;
  phone: string;
  bookingUrl: string;
  description: string;
};

export const EMPTY_FORM: ListingForm = {
  name: "", address: "", lat: null, lng: null, kind: null, setting: null, accessType: null, hoops: 2,
  hasLights: null, condition: null, threePointLine: null,
  hours: "", phone: "", bookingUrl: "", description: "",
};

export type ListingPhoto = { cardUrl: string; fullUrl: string };

export type Draft = {
  id: string;
  form: ListingForm;
  photo: ListingPhoto | null;
  step: number; // index into STEPS, where the person left off
  updatedAtMs: number;
};

const COL = "listing_drafts";

export function newDraftId(): string {
  return doc(collection(db, COL)).id;
}

function fromDoc(id: string, d: Record<string, unknown>): Draft {
  const ts = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    form: { ...EMPTY_FORM, ...((d.form as Partial<ListingForm>) ?? {}) },
    photo: (d.photo as ListingPhoto | null) ?? null,
    step: typeof d.step === "number" ? d.step : 0,
    updatedAtMs: ts?.toMillis?.() ?? 0,
  };
}

export async function loadDraft(id: string): Promise<Draft | null> {
  const snap = await getDoc(doc(db, COL, id));
  return snap.exists() ? fromDoc(snap.id, snap.data()) : null;
}

// Newest first.
export async function listDrafts(uid: string): Promise<Draft[]> {
  const snap = await getDocs(query(collection(db, COL), where("ownerId", "==", uid)));
  return snap.docs.map((d) => fromDoc(d.id, d.data())).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
}

export async function saveDraft(
  uid: string,
  draft: Pick<Draft, "id" | "form" | "photo" | "step">
): Promise<void> {
  await setDoc(doc(db, COL, draft.id), {
    ownerId: uid,
    form: draft.form,
    photo: draft.photo,
    step: draft.step,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDraft(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}

// Resizes in the browser to the same two sizes the apps use, then uploads to
// the owner's own folder (storage rules check the uid in the path).
export async function uploadListingPhoto(uid: string, draftId: string, file: File): Promise<ListingPhoto> {
  const [card, full] = await Promise.all([processCourtCardImage(file), processCourtFullImage(file)]);
  // A fresh name per upload: replacing a file in place would invalidate the
  // URL a live court is already showing.
  const stamp = Date.now();
  const cardRef = ref(storage, `listing_photos/${uid}/${draftId}_${stamp}_card.webp`);
  const fullRef = ref(storage, `listing_photos/${uid}/${draftId}_${stamp}_full.webp`);
  const meta = (b: Blob) => ({ contentType: b.type || "image/webp" });
  await Promise.all([uploadBytes(cardRef, card, meta(card)), uploadBytes(fullRef, full, meta(full))]);
  const [cardUrl, fullUrl] = await Promise.all([getDownloadURL(cardRef), getDownloadURL(fullRef)]);
  return { cardUrl, fullUrl };
}

function looksLikeUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

// What is missing on a step, as field -> message. This one function owns "is
// this step done": the dulled Next button, the field messages and the review
// screen all read it. Everything the court record needs is required; only the
// booking link is optional. The server repeats the same checks at checkout.
export function stepProblems(step: StepId, f: ListingForm, hasPhoto: boolean): Record<string, string> {
  const p: Record<string, string> = {};
  if (step === "where") {
    if (!f.name.trim()) p.name = TXT.where.errName;
    if (!f.address.trim() || f.lat === null || f.lng === null) p.address = TXT.where.errAddress;
  } else if (step === "contact") {
    if (!f.accessType) p.accessType = TXT.contact.errAccess;
    if (!f.hours.trim()) p.hours = TXT.contact.errHours;
    // The facility phone is optional (Avi, 2026-12-08); if given it must be real.
    if (f.phone.trim() && !validPhone(f.phone)) p.phone = TXT.contact.errPhoneFormat;
  } else if (step === "court") {
    if (!f.setting) p.setting = TXT.court.errSetting;
    if (f.setting === "Outdoor" && f.hasLights === null) p.hasLights = TXT.court.errLights;
    if (!f.condition) p.condition = TXT.court.errCondition;
    if (!f.threePointLine) p.threePointLine = TXT.court.errThreePoint;
  } else if (step === "booking") {
    if (f.bookingUrl.trim() && !looksLikeUrl(f.bookingUrl.trim())) p.bookingUrl = TXT.booking.err;
  } else if (step === "photo") {
    if (!hasPhoto) p.photo = TXT.photo.errPhoto;
    if (!f.description.trim()) p.description = TXT.photo.errDescription;
  }
  return p;
}

// First step that still has something missing, or -1 when the draft is ready
// to pay for.
export function firstIncompleteStep(steps: readonly StepId[], f: ListingForm, hasPhoto: boolean): number {
  return steps.findIndex((s) => Object.keys(stepProblems(s, f, hasPhoto)).length > 0);
}
