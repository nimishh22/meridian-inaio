import "server-only";
import Razorpay from "razorpay";
import type { Tier } from "../plans";
import type { StoredEntitlement } from "../billing-core";
import { serviceClient } from "./supabase";

export function razorpay(): Razorpay | null {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return new Razorpay({ key_id, key_secret });
}

export const keySecret = () => process.env.RAZORPAY_KEY_SECRET;
export const webhookSecret = () => process.env.RAZORPAY_WEBHOOK_SECRET;

/** Monthly plan ids created by scripts/create-razorpay-plans.ts. */
export const MONTHLY_PLAN: Record<Exclude<Tier, "free">, string | undefined> = {
  pro: process.env.RAZORPAY_PLAN_PRO_MONTHLY,
  elite: process.env.RAZORPAY_PLAN_ELITE_MONTHLY,
};

export function planTier(planId: string): Tier | null {
  if (planId && planId === MONTHLY_PLAN.pro) return "pro";
  if (planId && planId === MONTHLY_PLAN.elite) return "elite";
  return null;
}

/* ------------------------------- entitlement persistence (service role) ------------------------------- */

export async function loadEntitlement(userId: string): Promise<StoredEntitlement | null> {
  const sb = serviceClient();
  if (!sb) throw new Error("supabase service client unavailable");
  const { data, error } = await sb.from("entitlements").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return (data as StoredEntitlement) ?? null;
}

export async function saveEntitlement(row: StoredEntitlement) {
  const sb = serviceClient();
  if (!sb) throw new Error("supabase service client unavailable");
  const { error } = await sb.from("entitlements").upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw error;
}

export async function claimEvent(eventId: string, event: string): Promise<"new" | "duplicate"> {
  const sb = serviceClient();
  if (!sb) throw new Error("supabase service client unavailable");
  const { error } = await sb.from("billing_events").insert({ event_id: eventId, event });
  if (!error) return "new";
  if (error.code === "23505") return "duplicate"; // unique violation: already processed
  throw error;
}

export async function releaseEvent(eventId: string) {
  const sb = serviceClient();
  await sb?.from("billing_events").delete().eq("event_id", eventId);
}
