import { NextResponse } from "next/server";

// Local test inbox (2026-11-28), local test mode ONLY (npm run dev:local).
// Nothing is emailed locally: the server functions write each message to
// `dev_mail` in the emulator (functions/src/mail.ts), and sign-in links stay
// inside the Auth emulator. This gathers both for /dev/inbox. On the real
// site the route does not exist (404).

const LOCAL = process.env.NEXT_PUBLIC_EMULATORS === "1";
const FS = "http://127.0.0.1:8180/v1/projects/demo-goats/databases/(default)/documents/dev_mail?pageSize=300";
const AUTH = "http://127.0.0.1:9109/emulator/v1/projects/demo-goats";

type Item = { id: string; at: number; to: string; subject: string; text: string; link?: string };

export async function GET() {
  if (!LOCAL) return new NextResponse("Not found", { status: 404 });
  const items: Item[] = [];

  const mail = await fetch(FS, { headers: { Authorization: "Bearer owner" }, cache: "no-store" }).then((r) => r.json()).catch(() => null);
  for (const d of mail?.documents ?? []) {
    const f = d.fields ?? {};
    items.push({
      id: String(d.name).split("/").pop()!,
      at: Number(f.at?.integerValue ?? f.at?.doubleValue ?? 0),
      to: f.to?.stringValue ?? "",
      subject: f.subject?.stringValue ?? "",
      text: f.text?.stringValue ?? "",
    });
  }

  // Sign-in links: business accounts (tenant) and player accounts.
  for (const url of [`${AUTH}/tenants/business-local/oobCodes`, `${AUTH}/oobCodes`]) {
    const got = await fetch(url, { cache: "no-store" }).then((r) => r.json()).catch(() => null);
    (got?.oobCodes ?? []).forEach((c: { email: string; oobLink: string; oobCode: string; requestType: string }, i: number) => {
      items.push({
        id: c.oobCode,
        // The emulator gives no time; keep its order, newest last, after mail of the same moment.
        at: Date.now() - (got.oobCodes.length - i) * 1000,
        to: c.email,
        subject: c.requestType === "EMAIL_SIGNIN" ? "Your sign-in link" : c.requestType,
        text: "",
        link: c.oobLink,
      });
    });
  }

  items.sort((a, b) => b.at - a.at);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
