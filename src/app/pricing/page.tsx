import type { Metadata } from "next";
import { PricingView } from "@/components/pages/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Free INAIO Stage 1 lessons and spaced recall. Pro and Elite plans from ₹99 a month or a one-time Stage 1 Pass.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return <PricingView />;
}
