import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { ChamberLive } from "@/components/pages/chamber";

export const metadata: Metadata = { title: "Exam in progress" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChamberLive />
    </Suspense>
  );
}
