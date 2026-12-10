"use client";

// Old address (before the court dashboard of 2026-12-09). Sent on to the
// court's dashboard at /my-courts/c/<courtId>.

import { useEffect } from "react";
import { PageLoading } from "@/components/listing/SignIn";

export default function OldPage() {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("court");
    window.location.replace(id ? `/my-courts/c/${id}/announcements${q.get("on") === "1" ? "?on=1" : ""}` : "/my-courts");
  }, []);
  return <PageLoading />;
}
