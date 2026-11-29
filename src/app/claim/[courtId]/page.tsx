import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCourtByLegacyId, getCourtBySlug, getLocalPreviewCourt } from "@/lib/courts-data";
import { ClaimFlow } from "./ClaimFlow";

// "Claim this court" (2026-11-28). Reached from the small line at the bottom
// of a court page, or from a link Avi sends an owner directly. Not linked from
// the nav or the listing pages on purpose (Avi, 2026-11-27).
export const metadata: Metadata = { title: "Claim a court", robots: { index: false } };

export default async function ClaimPage({ params }: { params: Promise<{ courtId: string }> }) {
  const { courtId } = await params;
  const court =
    (await getCourtByLegacyId(courtId)) ?? (await getCourtBySlug(courtId)) ?? (await getLocalPreviewCourt(courtId));
  if (!court) notFound();
  return <ClaimFlow court={{ id: court.id, name: court.name, address: court.address ?? "", slug: court.slug || court.id }} />;
}
