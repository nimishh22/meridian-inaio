import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { RecallView } from "@/components/pages/recall";

export const metadata: Metadata = { title: "Recall" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RecallView />
    </Suspense>
  );
}
