"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PLANS } from "@/lib/plans";
import { useTierStore } from "@/lib/entitlements";
import { toast } from "@/lib/toast";
import { cloudEnabled } from "@/lib/supabase";
import { Label, Meter, Panel } from "../ui";

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "–");

/** Current plan, renewal or expiry, AI usage and cancellation. */
export function PlanPanel() {
  const { tier, plan, signedIn, ai, refresh, loaded } = useTierStore();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (cloudEnabled()) void refresh();
  }, [refresh]);

  const p = PLANS[tier];
  const cancel = async () => {
    setBusy(true);
    const r = await fetch("/api/billing/cancel", { method: "POST" });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    setConfirm(false);
    if (r.ok) {
      toast({ tone: "success", title: "Subscription cancelled", body: `No further charges. You keep ${p.name} until ${fmt(d.periodEnd ?? plan?.periodEnd ?? null)}.` });
      await refresh();
    } else toast({ tone: "error", title: "Could not cancel", body: d.message ?? "Please try again or contact support." });
  };

  return (
    <Panel className="p-5 md:p-6" id="plan" ticks>
      <Label>Plan and billing</Label>
      {!loaded && cloudEnabled() ? (
        <div className="skeleton mt-3 h-24" aria-busy="true" />
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <p className="t-display text-[36px] leading-none" data-testid="current-plan">
              {p.name}
            </p>
            <span className="t-label">{p.rank}</span>
          </div>
          {tier === "free" ? (
            <p className="mt-3 text-[14.5px] text-ink-2">You are on the free plan. Every lesson, check and Recall stays free forever.</p>
          ) : plan?.source === "pass" ? (
            <p className="mt-3 text-[14.5px] text-ink-2">Stage 1 Pass · valid until {fmt(plan.periodEnd)}. One-time payment, no renewal.</p>
          ) : plan?.cancelAtPeriodEnd ? (
            <p className="mt-3 text-[14.5px] text-ink-2">Cancelled · access until {fmt(plan.periodEnd)}. You will not be charged again.</p>
          ) : (
            <p className="mt-3 text-[14.5px] text-ink-2">
              Monthly · renews on {fmt(plan?.periodEnd ?? null)} for ₹{p.monthly}.
            </p>
          )}
          {tier !== "free" && (
            <div className="mt-4 max-w-xs">
              <Label>AI messages today</Label>
              <Meter value={ai.limit ? ai.used / ai.limit : 0} cells={15} tone="amber" className="mt-2" label="AI messages used today" />
              <p className="t-label mt-1">
                {ai.used} of {ai.limit} · resets at midnight IST
              </p>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {tier !== "elite" && (
              <Link href="/pricing" className="btn btn-primary btn-sm min-h-[44px]">
                {tier === "free" ? "See plans" : "Upgrade"}
              </Link>
            )}
            {!signedIn && cloudEnabled() && (
              <Link href="/auth?next=/operator%23plan" className="btn btn-sm min-h-[44px]">
                Sign in
              </Link>
            )}
            {plan?.source === "subscription" && !plan.cancelAtPeriodEnd && tier !== "free" &&
              (confirm ? (
                <span className="flex flex-wrap items-center gap-2">
                  <span className="t-label">Cancel renewal? Access continues until {fmt(plan.periodEnd)}.</span>
                  <button className="btn btn-sm min-h-[44px] !border-rust !text-rust" onClick={cancel} disabled={busy} data-testid="confirm-cancel">
                    {busy ? "Cancelling…" : "Yes, cancel"}
                  </button>
                  <button className="btn btn-sm btn-ghost min-h-[44px]" onClick={() => setConfirm(false)}>
                    Keep plan
                  </button>
                </span>
              ) : (
                <button className="btn btn-sm btn-ghost min-h-[44px]" onClick={() => setConfirm(true)} data-testid="cancel-plan">
                  Cancel subscription
                </button>
              ))}
          </div>
          <p className="t-label mt-4">
            Refunds within 7 days if the AI companion was not used · <Link href="/refund" className="underline">policy</Link>
          </p>
        </>
      )}
    </Panel>
  );
}
