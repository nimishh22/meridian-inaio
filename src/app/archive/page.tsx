import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { ArchiveView } from "@/components/pages/archive";

export const metadata: Metadata = { title: "Archive" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ArchiveView />
    </Suspense>
  );
}
