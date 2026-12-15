import { SiteNav } from "@/components/site/SiteNav";
import Link from "next/link";
import Footer from "@/components/Footer";

export const metadata = {
  alternates: { canonical: "https://www.goatssportsapp.com/delete-account" },
  title: "Delete your account",
};

export default function DeleteAccount() {
  return (
    <main className="min-h-screen bg-surface-dark">
      <SiteNav />

      <article className="mx-auto max-w-3xl px-6 py-12 sm:px-12">
        <h1 className="font-display mb-2 text-3xl font-extrabold text-white sm:text-4xl">Delete your account</h1>
        <p className="mb-12 text-sm text-white/30">How to permanently delete your G.O.A.T.S account</p>

        <div className="space-y-8 text-sm leading-relaxed text-white/60">
          {/* Player account */}
          <div className="rounded-2xl border border-dash-border bg-dash-surface p-6">
            <h2 className="font-display mb-4 text-lg font-bold text-white">Player account (app)</h2>
            <p className="mb-4">To delete your player account, open the G.O.A.T.S app and navigate to:</p>
            <div className="rounded-xl bg-dash-bg px-5 py-4">
              <p className="font-medium text-teal">
                Settings &rarr; Account Management &rarr; Delete Account
              </p>
            </div>
            <p className="mt-4">
              This permanently deletes your account and all associated data including your profile,
              ratings, court visit history, and chat messages. This action cannot be undone.
            </p>
          </div>

          {/* Business account: the one that owns paid court listings
              (/list, /my-courts). Self-serve delete since 2026-11-28:
              My courts -> Delete account (/my-courts/delete). */}
          <div className="rounded-2xl border border-dash-border bg-dash-surface p-6">
            <h2 className="font-display mb-4 text-lg font-bold text-white">Business account (court listings)</h2>
            <p className="mb-4">
              To stop listing a court, sign in to{" "}
              <Link href="/my-courts" className="font-medium text-teal hover:underline">My courts</Link>,
open the court, and cancel under Plan. The court stays in the app until the
              end of the month you paid for.
            </p>
            <p>
              To delete your business account itself, sign in to{" "}
              <Link href="/my-courts/delete" className="font-medium text-teal hover:underline">My courts</Link>{" "}
              and choose Delete account in the account menu. Your player account in the app is
              separate and isn&apos;t affected.
            </p>
          </div>

          {/* Operator account: the OLD operator portal (LEGACY since
              2026-11-24), kept here for operators who still use it. */}
          <div className="rounded-2xl border border-dash-border bg-dash-surface p-6">
            <h2 className="font-display mb-4 text-lg font-bold text-white">Operator account (old dashboard)</h2>
            <p className="mb-4">If you signed up through the old operator dashboard, sign in there and go to:</p>
            <div className="rounded-xl bg-dash-bg px-5 py-4">
              <p className="font-medium text-teal">
                Account &rarr; Delete Operator Account
              </p>
            </div>
            <p className="mt-4">
              You must cancel your subscription before deleting your operator account. Your court will
              remain listed on the app but will no longer be managed. Your player account (if you have one)
              is not affected.
            </p>
          </div>

          {/* Contact */}
          <div className="rounded-2xl border border-teal/20 bg-teal/5 p-6">
            <h2 className="font-display mb-2 text-lg font-bold text-white">Need help?</h2>
            <p>
              If you&apos;re unable to delete your account through the app, My courts or the dashboard, contact us and
              we&apos;ll handle it for you:
            </p>
            <p className="mt-3">
              <a href="mailto:office@goatssportsapp.com" className="font-medium text-teal hover:underline">office@goatssportsapp.com</a>
              <span className="mx-2 text-white/20">|</span>
              <a href="tel:8459250433" className="font-medium text-teal hover:underline">(845) 925-0433</a>
            </p>
          </div>
        </div>
      </article>

      <Footer />
    </main>
  );
}
