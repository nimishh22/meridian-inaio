import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { CrewView } from "@/components/pages/crew";

export const metadata: Metadata = { title: "Crew" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CrewView />
    </Suspense>
  );
}
