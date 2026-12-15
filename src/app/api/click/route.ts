import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

// One referral-link click (/r/<code>). Written by the server: a plain browser
// request to the database is refused since the database began answering only
// genuine apps, so these clicks were being dropped.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const code = typeof b.code === "string" ? b.code.trim().slice(0, 64) : "";
  const platform = typeof b.platform === "string" ? b.platform.slice(0, 20) : "";
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(code)) return new NextResponse(null, { status: 400 });
  const admin = await getAdminDb();
  if (!admin) return new NextResponse(null, { status: 204 });
  // A click for a code that does not exist is dropped here (the old trigger
  // deleted it afterwards).
  const parent = admin.collection("ambassadors").doc(code);
  if (!(await parent.get()).exists) return new NextResponse(null, { status: 204 });
  await parent.collection("clicks").add({ ts: new Date(), platform, userAgent: (req.headers.get("user-agent") ?? "").slice(0, 256) });
  return new NextResponse(null, { status: 204 });
}
