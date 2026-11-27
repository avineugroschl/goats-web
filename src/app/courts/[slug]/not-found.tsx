import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import Footer from "@/components/Footer";

export default function CourtNotFound() {
  return (
    <div className="bg-paper">
      <SiteNav current="courts" />
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-5">
        <p className="text-text-secondary">Court not found.</p>
        <Link href="/courts" className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal">
          &larr; Back to courts
        </Link>
      </main>
      <Footer />
    </div>
  );
}
