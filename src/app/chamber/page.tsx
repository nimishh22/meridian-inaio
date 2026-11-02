import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { ChamberHub } from "@/components/pages/chamber";

export const metadata: Metadata = { title: "Chamber" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChamberHub />
    </Suspense>
  );
}
