import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { DrillView } from "@/components/pages/drill";

export const metadata: Metadata = { title: "Drill" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DrillView />
    </Suspense>
  );
}
