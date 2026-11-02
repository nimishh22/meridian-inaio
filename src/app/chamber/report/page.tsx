import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { ChamberReport } from "@/components/pages/chamber";

export const metadata: Metadata = { title: "Mock report" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChamberReport />
    </Suspense>
  );
}
