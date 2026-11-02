import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { FocusView } from "@/components/pages/focus";

export const metadata: Metadata = { title: "Focus" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FocusView />
    </Suspense>
  );
}
