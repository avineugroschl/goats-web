import Link from "next/link";
import { SITE_TXT } from "@/lib/listings/config";

// Top bar for the commercial pages (/list-a-court, /advertise).
const T = SITE_TXT.nav;
const text =
  "rounded px-1 py-2 text-[15px] font-medium text-ink transition-colors duration-150 hover:text-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

export function SiteNav({ current }: { current: "list" | "advertise" }) {
  return (
    <header className="border-b border-line bg-white">
      <nav className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link href="/" className="wordmark text-[18px] text-ink">G.O.A.T.S</Link>
        <div className="flex items-center gap-4 sm:gap-7">
          <Link href="/courts" className={`${text} hidden sm:block`}>{T.courts}</Link>
          <Link href="/list-a-court" className={`${text} ${current === "list" ? "hidden sm:block" : ""}`} aria-current={current === "list" ? "page" : undefined}>
            {T.list}
          </Link>
          <Link href="/advertise" className={`${text} ${current === "advertise" ? "hidden sm:block" : ""}`} aria-current={current === "advertise" ? "page" : undefined}>
            {T.advertise}
          </Link>
          <Link href="/my-courts" className={text}>{T.mine}</Link>
        </div>
      </nav>
    </header>
  );
}

export const primaryLink =
  "inline-flex h-12 items-center justify-center rounded-control bg-teal px-6 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
