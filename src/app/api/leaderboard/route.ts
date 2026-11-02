import { currentUser, serviceClient } from "@/lib/server/supabase";
import { getTier } from "@/lib/server/entitlements";

export const dynamic = "force-dynamic";

/** Weekly leaderboard: Elite members only. Exposes call sign, level and XP; never ids or emails. */
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin" }, { status: 401 });
  if ((await getTier(user)) !== "elite") return Response.json({ error: "upgrade" }, { status: 403 });
  const sb = serviceClient();
  if (!sb) return Response.json({ error: "unavailable" }, { status: 503 });
  const { data, error } = await sb.from("public_profiles").select("handle, level, xp, weekly_xp").order("weekly_xp", { ascending: false }).limit(25);
  if (error) return Response.json({ error: "unavailable" }, { status: 503 });
  return Response.json({ rows: data ?? [] });
}
