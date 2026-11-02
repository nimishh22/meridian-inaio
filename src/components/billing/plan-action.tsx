"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PLANS, TIER_ORDER, type Billing, type Tier } from "@/lib/plans";
import { useTierStore } from "@/lib/entitlements";
import { cloudEnabled } from "@/lib/supabase";
import { startCheckout } from "./checkout";

/** Call to action on a pricing plate: sign in, buy, or show the current plan. */
export function PlanAction({ tier, billing }: { tier: Tier; billing: Billing }) {
  const router = useRouter();
  const { tier: current, signedIn, plan } = useTierStore();
  const [busy, setBusy] = useState(false);

  if (tier === "free")
    return (
      <Link href="/" className="btn min-h-[44px] w-full justify-center" data-testid="choose-free">
        {current === "free" ? "Start free" : "Included"}
      </Link>
    );
  const name = PLANS[tier].name;
  if (current === tier && !(plan?.source === "pass" && billing === "monthly"))
    return (
      <Link href="/operator#plan" className="btn min-h-[44px] w-full justify-center" data-testid={`choose-${tier}`}>
        Your plan · manage
      </Link>
    );
  if (TIER_ORDER.indexOf(current) > TIER_ORDER.indexOf(tier))
    return <p className="t-label py-3 text-center">Included in your {PLANS[current].name} plan</p>;
  if (!cloudEnabled())
    return (
      <button className="btn min-h-[44px] w-full justify-center" disabled>
        Payments coming soon
      </button>
    );
  if (!signedIn)
    return (
      <Link href={`/auth?next=${encodeURIComponent(`/pricing?plan=${tier}&billing=${billing}`)}`} className="btn btn-primary min-h-[44px] w-full justify-center" data-testid={`choose-${tier}`}>
        Sign in to choose {name}
      </Link>
    );
  return (
    <button
      className="btn btn-primary min-h-[44px] w-full justify-center"
      disabled={busy}
      data-testid={`choose-${tier}`}
      onClick={async () => {
        setBusy(true);
        await startCheckout(tier, billing, () => router.push("/operator#plan"));
        setBusy(false);
      }}
    >
      {busy ? "Opening checkout…" : `Choose ${name}`}
    </button>
  );
}
