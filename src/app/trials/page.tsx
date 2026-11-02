import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { TrialsView } from "@/components/pages/trials";

export const metadata: Metadata = { title: "Trials" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TrialsView />
    </Suspense>
  );
}
