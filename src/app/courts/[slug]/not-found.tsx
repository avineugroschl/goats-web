import Link from "next/link";

export default function CourtNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="text-text-secondary">Court not found.</p>
      <Link href="/courts" className="text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal">
        &larr; Back to courts
      </Link>
    </main>
  );
}
