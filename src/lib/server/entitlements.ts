import "server-only";
import type { User } from "@supabase/supabase-js";
import type { Tier } from "../plans";
import { effectiveTier, type EntitlementRow } from "../tier";
import { serviceClient } from "./supabase";

/** Server-side tier lookup. No user, no row, an expired row or any error all mean "free". */
export async function getTier(user: Pick<User, "id"> | null): Promise<Tier> {
  if (!user) return "free";
  const sb = serviceClient();
  if (!sb) return "free";
  const { data, error } = await sb.from("entitlements").select("tier, source, status, current_period_end").eq("user_id", user.id).maybeSingle();
  if (error || !data) return "free";
  return effectiveTier(data as EntitlementRow);
}

export async function getEntitlement(user: Pick<User, "id">) {
  const sb = serviceClient();
  if (!sb) return null;
  const { data } = await sb.from("entitlements").select("*").eq("user_id", user.id).maybeSingle();
  return data as (EntitlementRow & { razorpay_subscription_id: string | null; razorpay_payment_id: string | null; cancel_at_period_end: boolean; updated_at: string }) | null;
}
