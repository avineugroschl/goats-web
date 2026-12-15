import { NextResponse } from "next/server";
import { getAdminApp, getAdminDb } from "@/lib/firebase-admin";

// The website's pass to the database (2026-12-14).
//
// The database only answers genuine apps (App Check). The website used to be
// "genuine" for every visitor (a bot check), which let anyone open the site,
// make a player account by hand and read the database from the browser's
// console. Now the site gets its pass HERE, and only for the few accounts
// that need the database from a browser:
//   - the admin (users/{uid}.isAdmin)
//   - old-portal operators (operators/{uid}; one account as of 2026-12-14)
//   - business accounts with a confirmed email (rules limit them to their own
//     drafts, listings and requests; they can read nothing else)
// Everyone else, signed in or not, gets no pass. Every refusal of a signed-in
// account is recorded in `security_events` for the daily digest.
//
// Needs FIREBASE_SERVICE_ACCOUNT (already used for the public pages).
export const dynamic = "force-dynamic";

const APP_ID = "1:107746273734:web:1f60c66f2f3c476c5c6ac7"; // the web app in src/lib/firebase.ts
const TTL_MS = 30 * 60 * 1000; // the shortest App Check allows
const no = (status: number) => new NextResponse(null, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(req: Request) {
  const app = await getAdminApp();
  const db = await getAdminDb();
  if (!app || !db) return no(503);
  let idToken = "";
  try {
    idToken = String((await req.json())?.idToken ?? "");
  } catch {
    return no(400);
  }
  if (!idToken || idToken.length > 4096) return no(400);

  const { getAuth } = await import("firebase-admin/auth");
  let who: { uid: string; email?: string; email_verified?: boolean; firebase?: { tenant?: string; sign_in_provider?: string } };
  try {
    who = await getAuth(app).verifyIdToken(idToken);
  } catch {
    return no(401);
  }

  const tenant = who.firebase?.tenant ?? "";
  let allowed = false;
  if (tenant) {
    allowed = tenant === (process.env.NEXT_PUBLIC_BUSINESS_TENANT_ID ?? "") && who.email_verified === true;
  } else if (who.firebase?.sign_in_provider !== "anonymous") {
    // Operators: only an account that IS an operator today. Having once
    // applied is not enough (sign-ups are closed; 17 old applications exist).
    const [user, operator] = await Promise.all([
      db.collection("users").doc(who.uid).get(),
      db.collection("operators").doc(who.uid).get(),
    ]);
    allowed = user.get("isAdmin") === true || operator.exists;
  }

  if (!allowed) {
    await db.collection("security_events").add({
      kind: "appcheck_refused", uid: who.uid, email: who.email ?? "", tenant,
      provider: who.firebase?.sign_in_provider ?? "", at: new Date(),
      ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "",
      userAgent: (req.headers.get("user-agent") ?? "").slice(0, 300),
    }).catch(() => undefined);
    return no(403);
  }

  const { getAppCheck } = await import("firebase-admin/app-check");
  try {
    const t = await getAppCheck(app).createToken(APP_ID, { ttlMillis: TTL_MS });
    return NextResponse.json(
      { token: t.token, expireTimeMillis: Date.now() + t.ttlMillis },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    console.error("app-check token failed:", e);
    return no(500);
  }
}
