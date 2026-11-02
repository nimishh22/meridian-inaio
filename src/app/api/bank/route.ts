import { atLeast } from "@/lib/plans";
import { currentUser } from "@/lib/server/supabase";
import { getTier } from "@/lib/server/entitlements";
import { PREMIUM_CASES, PREMIUM_QUESTIONS } from "@/lib/server/bank";

export const dynamic = "force-dynamic";

/** Premium question bank, for Pro and Elite only. */
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin" }, { status: 401 });
  const tier = await getTier(user);
  if (!atLeast(tier, "pro")) return Response.json({ error: "upgrade", tier }, { status: 403 });
  return Response.json({ questions: PREMIUM_QUESTIONS, cases: PREMIUM_CASES }, { headers: { "cache-control": "private, no-store" } });
}
