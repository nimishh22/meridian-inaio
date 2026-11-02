"use client";

import Link from "next/link";
import type { Billing, Tier } from "@/lib/plans";

/** Call-to-action on a pricing plate. Replaced by Razorpay checkout in the billing phase. */
export function PlanAction({ tier, billing }: { tier: Tier; billing: Billing }) {
  if (tier === "free")
    return (
      <Link href="/" className="btn w-full justify-center">
        Start free
      </Link>
    );
  return (
    <Link href={`/auth?next=${encodeURIComponent(`/pricing?plan=${tier}&billing=${billing}`)}`} className="btn btn-primary w-full justify-center" data-testid={`choose-${tier}`}>
      Choose {tier === "pro" ? "Navigator" : "Architect"}
    </Link>
  );
}
