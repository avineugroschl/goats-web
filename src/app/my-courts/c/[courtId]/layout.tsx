// One court's dashboard: /my-courts/c/<courtId> and its sections. The frame
// (sign-in, access, the court switcher and section links) is CourtShell.
import { CourtShell } from "@/components/owners/CourtShell";

export default function CourtLayout({ children }: { children: React.ReactNode }) {
  return <CourtShell>{children}</CourtShell>;
}
