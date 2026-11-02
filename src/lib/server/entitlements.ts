import "server-only";
import type { User } from "@supabase/supabase-js";
import type { Tier } from "../plans";
import { effectiveTier, needsSubscriptionSync, type EntitlementRow } from "../tier";
import { entitlementFromEvent, mergeEntitlement, type StoredEntitlement } from "../billing-core";
import { serviceClient } from "./supabase";
import { planTier, razorpay, saveEntitlement } from "./razorpay";

type Row = EntitlementRow & { razorpay_subscription_id: string | null; razorpay_payment_id: string | null; cancel_at_period_end: boolean; updated_at: string };

/** Server-side tier lookup. No user, no row, an expired row or any error all mean "free". */
export async function getTier(user: Pick<User, "id"> | null): Promise<Tier> {
  if (!user) return "free";
  return effectiveTier(await getEntitlement(user));
}

export async function getEntitlement(user: Pick<User, "id">): Promise<Row | null> {
  const sb = serviceClient();
  if (!sb) return null;
  const { data, error } = await sb.from("entitlements").select("*").eq("user_id", user.id).maybeSingle();
  if (error || !data) return null;
  const row = data as Row & { user_id: string };
  if (!needsSubscriptionSync(row)) return row;
  return (await syncSubscription(row)) ?? row;
}

/** Pulls the subscription's current state from Razorpay (safety net for a missed renewal webhook). */
async function syncSubscription(row: Row & { user_id: string }): Promise<Row | null> {
  try {
    const rzp = razorpay();
    if (!rzp || !row.razorpay_subscription_id) return null;
    const sub = (await rzp.subscriptions.fetch(row.razorpay_subscription_id)) as unknown as Record<string, unknown>;
    const status = String(sub.status ?? "");
    const event = status === "halted" ? "subscription.halted" : status === "cancelled" || status === "completed" || status === "expired" ? "subscription.cancelled" : "subscription.charged";
    const incoming = entitlementFromEvent({ event, payload: { subscription: { entity: { ...sub, notes: { user_id: row.user_id, tier: row.tier, kind: "subscription" } } } } }, planTier);
    if (!incoming) return null;
    const merged = mergeEntitlement(row as unknown as StoredEntitlement, { ...incoming, razorpay_payment_id: incoming.razorpay_payment_id ?? row.razorpay_payment_id });
    await saveEntitlement(merged);
    return { ...(merged as unknown as Row), updated_at: new Date().toISOString() };
  } catch {
    return null; // Razorpay unreachable: fall back to the stored row
  }
}
