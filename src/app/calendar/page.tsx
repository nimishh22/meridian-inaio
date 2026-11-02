import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { CalendarView } from "@/components/pages/calendar";

export const metadata: Metadata = { title: "Calendar" };
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CalendarView />
    </Suspense>
  );
}
