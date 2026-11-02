import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { AuthView } from "@/components/pages/auth";

export const metadata: Metadata = { title: "Sign in" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AuthView />
    </Suspense>
  );
}
