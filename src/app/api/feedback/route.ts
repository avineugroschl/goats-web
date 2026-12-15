import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

// "Something wrong with this court?" notes from the public court pages. The
// browser used to write these itself; visitors no longer get a pass to the
// database (see api/app-check), so the server writes them. Same fields and
// limits the database rules enforced.
export const dynamic = "force-dynamic";

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const doc = {
    courtId: s(b.courtId, 64),
    courtName: s(b.courtName, 200),
    courtSlug: s(b.courtSlug, 200),
    message: s(b.message, 2000),
    email: s(b.email, 200),
    status: "new",
    userAgent: (req.headers.get("user-agent") ?? "").slice(0, 300),
    pageUrl: s(b.pageUrl, 500),
  };
  if (!doc.courtId || !doc.message) return new NextResponse(null, { status: 400 });
  const admin = await getAdminDb();
  if (admin) {
    const { FieldValue } = await import("firebase-admin/firestore");
    await admin.collection("court_feedback").add({ ...doc, createdAt: FieldValue.serverTimestamp() });
  } else {
    // No service account (local test copy): the plain client connection.
    const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    await addDoc(collection(db, "court_feedback"), { ...doc, createdAt: serverTimestamp() });
  }
  return NextResponse.json({ ok: true });
}
