import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { OperatorView } from "@/components/pages/operator";

export const metadata: Metadata = { title: "Operator" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OperatorView />
    </Suspense>
  );
}
