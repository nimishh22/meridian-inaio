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
