import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { LogView } from "@/components/pages/log";

export const metadata: Metadata = { title: "Log" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LogView />
    </Suspense>
  );
}
