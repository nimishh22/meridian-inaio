import "server-only";
import { serviceClient } from "./supabase";

export type QuotaResult = { ok: true; used: number } | { ok: false; reason: "exhausted" | "unavailable" };

/**
 * Atomically consumes `cost` AI messages from today's quota (IST day). Implemented in SQL
 * (`consume_ai_quota`) so concurrent requests cannot overspend. Returns used count on success.
 */
export async function consumeAiQuota(userId: string, cost: number, limit: number): Promise<QuotaResult> {
  if (limit <= 0) return { ok: false, reason: "exhausted" };
  const sb = serviceClient();
  if (!sb) return { ok: false, reason: "unavailable" };
  const { data, error } = await sb.rpc("consume_ai_quota", { p_user: userId, p_cost: cost, p_limit: limit });
  if (error) return { ok: false, reason: "unavailable" };
  return typeof data === "number" && data >= 0 ? { ok: true, used: data } : { ok: false, reason: "exhausted" };
}

/** Gives messages back when the AI call failed, so users are not charged for errors. */
export async function refundAiQuota(userId: string, cost: number) {
  const sb = serviceClient();
  if (!sb) return;
  await sb.rpc("refund_ai_quota", { p_user: userId, p_cost: cost });
}
