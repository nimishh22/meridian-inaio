import type { Metadata } from "next";
import { ResetView } from "@/components/pages/reset";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false } };
export default function Page() {
  return <ResetView />;
}
