import { aiDailyLimit } from "@/lib/plans";
import { currentUser, serviceClient } from "@/lib/server/supabase";
import { getEntitlement } from "@/lib/server/entitlements";
import { effectiveTier } from "@/lib/tier";

export const dynamic = "force-dynamic";

/** The signed-in user's effective tier, plan details and today's AI usage. */
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ signedIn: false, tier: "free" }, { headers: { "cache-control": "no-store" } });
  const ent = await getEntitlement(user);
  const tier = effectiveTier(ent);
  let used = 0;
  const sb = serviceClient();
  if (sb) {
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const { data } = await sb.from("ai_usage").select("count").eq("user_id", user.id).eq("day", day).maybeSingle();
    used = data?.count ?? 0;
  }
  return Response.json(
    {
      signedIn: true,
      email: user.email,
      tier,
      plan: ent && tier !== "free" ? { tier: ent.tier, source: ent.source, status: ent.status, periodEnd: ent.current_period_end, cancelAtPeriodEnd: !!(ent as { cancel_at_period_end?: boolean }).cancel_at_period_end } : null,
      ai: { used, limit: aiDailyLimit(tier) },
    },
    { headers: { "cache-control": "no-store" } },
  );
}
