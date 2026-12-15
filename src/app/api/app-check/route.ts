import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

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
const PROJECT = "goat-db";
const TTL_MS = 30 * 60 * 1000; // the shortest App Check allows
const no = (status: number) => new NextResponse(null, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(req: Request) {
  const db = await getAdminDb();
  if (!db) return no(503);
  let idToken = "";
  try {
    idToken = String((await req.json())?.idToken ?? "");
  } catch {
    return no(400);
  }
  if (!idToken || idToken.length > 4096) return no(400);

  // The sign-in is checked here directly (Google's public keys), not through
  // firebase-admin's auth module: that module cannot load on Vercel.
  const jose = await import("jose");
  let who: { uid: string; email?: string; email_verified?: boolean; firebase?: { tenant?: string; sign_in_provider?: string } };
  try {
    const { payload } = await jose.jwtVerify(idToken, signInKeys(jose), {
      issuer: `https://securetoken.google.com/${PROJECT}`, audience: PROJECT, algorithms: ["RS256"],
    });
    if (!payload.sub) throw new Error("no subject");
    who = { ...(payload as object), uid: payload.sub };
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

  try {
    const token = await mintPass(jose);
    return NextResponse.json(
      { token, expireTimeMillis: Date.now() + TTL_MS - 60_000 },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    console.error("app-check token failed:", e);
    return no(500);
  }
}

type Jose = typeof import("jose");
let keys: ReturnType<Jose["createRemoteJWKSet"]> | undefined;
function signInKeys(jose: Jose) {
  return (keys ??= jose.createRemoteJWKSet(
    new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
  ));
}

function serviceAccount(): { client_email: string; private_key: string } {
  const c = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT ?? "{}");
  return { client_email: String(c.client_email), private_key: String(c.private_key).replace(/\\n/g, "\n") };
}

let access: { token: string; until: number } | undefined;
/** A Google access token for the service account (kept for most of its hour). */
async function accessToken(jose: Jose): Promise<string> {
  if (access && access.until > Date.now()) return access.token;
  const sa = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const assertion = await new jose.SignJWT({ scope: "https://www.googleapis.com/auth/firebase https://www.googleapis.com/auth/cloud-platform" })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(sa.client_email).setAudience("https://oauth2.googleapis.com/token").setIssuedAt(now).setExpirationTime(now + 3600)
    .sign(await jose.importPKCS8(sa.private_key, "RS256"));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!r.ok) throw new Error(`access token ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = (await r.json()) as { access_token: string; expires_in: number };
  access = { token: j.access_token, until: Date.now() + (j.expires_in - 300) * 1000 };
  return access.token;
}

/** The App Check pass itself: a signed request exchanged with Google (what
 *  firebase-admin's createToken does). */
async function mintPass(jose: Jose): Promise<string> {
  const sa = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const customToken = await new jose.SignJWT({ app_id: APP_ID, ttl: `${TTL_MS / 1000}s` })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience("https://firebaseappcheck.googleapis.com/google.firebase.appcheck.v1.TokenExchangeService")
    .setIssuedAt(now).setExpirationTime(now + 300)
    .sign(await jose.importPKCS8(sa.private_key, "RS256"));
  const r = await fetch(`https://firebaseappcheck.googleapis.com/v1/projects/${PROJECT}/apps/${APP_ID}:exchangeCustomToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await accessToken(jose)}` },
    body: JSON.stringify({ customToken, limitedUse: false }),
  });
  if (!r.ok) throw new Error(`exchange ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return ((await r.json()) as { token: string }).token;
}
