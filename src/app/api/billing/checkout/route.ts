import { z } from "zod";
import { atLeast, PASS_VALID_UNTIL, PLANS } from "@/lib/plans";
import { currentUser, isAdmin } from "@/lib/server/supabase";
import { getEntitlement } from "@/lib/server/entitlements";
import { effectiveTier } from "@/lib/tier";
import { MONTHLY_PLAN, razorpay } from "@/lib/server/razorpay";

const Body = z.object({ tier: z.enum(["pro", "elite"]), billing: z.enum(["monthly", "pass"]) });

/** Creates a Razorpay subscription (monthly) or order (Stage 1 Pass) for the signed-in user. */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin", message: "Sign in before checkout." }, { status: 401 });
  const rzp = razorpay();
  if (!rzp || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) return Response.json({ error: "unavailable", message: "Payments are not configured yet." }, { status: 503 });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid", message: "Invalid plan." }, { status: 400 });
  }

  const ent = await getEntitlement(user);
  const current = effectiveTier(ent);
  if (current !== "free" && atLeast(current, body.tier) && !(ent?.source === "pass" && body.billing === "monthly"))
    return Response.json({ error: "already", message: `You already have ${PLANS[current].name}. Manage it in settings.` }, { status: 409 });
  if (ent?.source === "subscription" && current !== "free" && body.billing === "monthly" && !ent.cancel_at_period_end)
    return Response.json({ error: "active-subscription", message: "Cancel your current subscription in settings before switching plans." }, { status: 409 });

  const notes = { user_id: user.id, tier: body.tier, kind: body.billing === "pass" ? "pass" : "subscription" };
  const plan = PLANS[body.tier];
  const common = { key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, name: "Meridian", email: user.email ?? "", notes };

  try {
    if (body.billing === "pass") {
      if (Date.now() > new Date(PASS_VALID_UNTIL).getTime()) return Response.json({ error: "expired", message: "The Stage 1 Pass is no longer on sale." }, { status: 410 });
      // Go-live check: while ADMIN_TEST_PRICE_INR is set, the admin account (ADMIN_EMAIL) pays that
      // amount instead, so the full live flow can be verified with a tiny real payment. Unset it after.
      const testPrice = Number(process.env.ADMIN_TEST_PRICE_INR);
      const isTest = isAdmin(user) && Number.isFinite(testPrice) && testPrice >= 1;
      const amount = (isTest ? testPrice : plan.pass!) * 100;
      const order = await rzp.orders.create({ amount, currency: "INR", receipt: `pass_${body.tier}_${Date.now().toString(36)}`, notes: isTest ? { ...notes, admin_test: "1" } : notes });
      return Response.json({ ...common, notes: order.notes ?? notes, kind: "order", orderId: order.id, amount: order.amount, description: `${plan.name} · Stage 1 Pass${isTest ? " (admin ₹" + testPrice + " test)" : ""}` });
    }
    const planId = MONTHLY_PLAN[body.tier];
    if (!planId) return Response.json({ error: "unavailable", message: "Monthly plans are not configured yet." }, { status: 503 });
    const sub = await rzp.subscriptions.create({ plan_id: planId, total_count: 24, customer_notify: 1, notes });
    return Response.json({ ...common, kind: "subscription", subscriptionId: sub.id, description: `${plan.name} · ₹${plan.monthly}/month` });
  } catch (e) {
    // Log Razorpay's reason (never credentials) so failures are diagnosable in Vercel logs.
    const err = e as { statusCode?: number; error?: { code?: string; description?: string } };
    console.error(`checkout: razorpay ${err.statusCode ?? "?"} ${err.error?.code ?? ""} ${err.error?.description ?? (e instanceof Error ? e.message : "")}`);
    const auth = err.statusCode === 401;
    return Response.json(
      { error: auth ? "gateway-auth" : "gateway", message: auth ? "Payments are temporarily unavailable. Please try again later." : "Could not start checkout. Please try again." },
      { status: 502 },
    );
  }
}
