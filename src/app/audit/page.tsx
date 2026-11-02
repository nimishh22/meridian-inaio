import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { AuditView } from "@/components/pages/audit";

export const metadata: Metadata = { title: "Content audit" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AuditView />
    </Suspense>
  );
}
