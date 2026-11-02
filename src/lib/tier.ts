import { PASS_VALID_UNTIL, type Tier } from "./plans";

export interface EntitlementRow {
  tier: Tier;
  source: "subscription" | "pass";
  status: string | null;
  current_period_end: string | null;
}

/** Statuses that grant access until current_period_end. A cancelled subscription keeps access to period end. */
const LIVE = new Set(["active", "authenticated", "charged", "paid", "cancelled", "completed", "pending"]);

/** Pure tier resolution: missing, expired or halted means free. */
export function effectiveTier(row: EntitlementRow | null | undefined, now: Date = new Date()): Tier {
  if (!row || row.tier === "free") return "free";
  if (!row.status || !LIVE.has(row.status)) return "free";
  const end = row.current_period_end ? new Date(row.current_period_end) : row.source === "pass" ? new Date(PASS_VALID_UNTIL) : null;
  if (!end || Number.isNaN(end.getTime()) || end.getTime() <= now.getTime()) return "free";
  return row.tier;
}

/**
 * A monthly subscription whose stored period has ended while it was still active means a
 * renewal webhook may have been missed. Re-check it with Razorpay (at most every 5 minutes)
 * instead of silently downgrading a paying user.
 */
export function needsSubscriptionSync(
  row: (EntitlementRow & { razorpay_subscription_id?: string | null; updated_at?: string | null }) | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!row || row.source !== "subscription" || !row.razorpay_subscription_id) return false;
  if (!row.status || !["active", "authenticated", "charged", "pending"].includes(row.status)) return false;
  const end = row.current_period_end ? new Date(row.current_period_end).getTime() : 0;
  if (end > now.getTime()) return false;
  const updated = row.updated_at ? new Date(row.updated_at).getTime() : 0;
  return now.getTime() - updated > 5 * 60_000;
}
