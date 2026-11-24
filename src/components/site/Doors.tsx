import Image from "next/image";
import Link from "next/link";
import { SITE_TXT } from "@/lib/listings/config";

// The two commercial entry points on the home page. They sit below the player
// content on purpose: the home page is for players first.
const T = SITE_TXT.doors;

function Door({ href, src, title, body, link }: { href: string; src: string; title: string; body: string; link: string }) {
  return (
    <Link
      href={href}
      className="group grid grid-cols-[1fr_112px] items-center gap-5 rounded-card border border-line bg-white p-5 transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark sm:grid-cols-[1fr_160px] sm:p-6"
    >
      <div>
        <h3 className="text-[20px] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[22px]">{title}</h3>
        <p className="mt-1.5 text-[15px] leading-[1.5] text-text-secondary">{body}</p>
        <p className="mt-3 text-[15px] font-bold text-ink underline underline-offset-2">{link}</p>
      </div>
      <Image src={src} alt="" width={320} height={320} className="aspect-square w-full rounded-control object-cover" />
    </Link>
  );
}

export function Doors() {
  return (
    <section className="bg-bg px-5 py-16 sm:px-12 sm:py-20" aria-label="For facilities and advertisers">
      <div className="mx-auto grid max-w-[1120px] gap-4 md:grid-cols-2">
        <Door href="/list-a-court" src="/site/gym-wide.jpg" title={T.listTitle} body={T.listBody} link={T.listLink} />
        <Door href="/advertise" src="/site/ball-shadow.jpg" title={T.adTitle} body={T.adBody} link={T.adLink} />
      </div>
    </section>
  );
}
