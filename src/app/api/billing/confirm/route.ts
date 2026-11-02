import { z } from "zod";
import { entitlementFromEvent, mergeEntitlement, verifyCheckoutSignature } from "@/lib/billing-core";
import { currentUser } from "@/lib/server/supabase";
import { keySecret, loadEntitlement, planTier, razorpay, saveEntitlement } from "@/lib/server/razorpay";

const Body = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("order"), razorpay_order_id: z.string().max(64), razorpay_payment_id: z.string().max(64), razorpay_signature: z.string().max(256) }),
  z.object({ kind: z.literal("subscription"), razorpay_subscription_id: z.string().max(64), razorpay_payment_id: z.string().max(64), razorpay_signature: z.string().max(256) }),
]);

/**
 * Called by the browser right after Razorpay Checkout succeeds, so access starts immediately.
 * The webhook remains the source of truth; both paths verify signatures and merge idempotently.
 */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin" }, { status: 401 });
  const rzp = razorpay();
  const secret = keySecret();
  if (!rzp || !secret) return Response.json({ error: "unavailable" }, { status: 503 });
  let b: z.infer<typeof Body>;
  try {
    b = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const ok =
    b.kind === "order"
      ? verifyCheckoutSignature({ kind: "order", orderId: b.razorpay_order_id, paymentId: b.razorpay_payment_id, signature: b.razorpay_signature }, secret)
      : verifyCheckoutSignature({ kind: "subscription", subscriptionId: b.razorpay_subscription_id, paymentId: b.razorpay_payment_id, signature: b.razorpay_signature }, secret);
  if (!ok) return Response.json({ error: "signature" }, { status: 400 });

  try {
    let incoming;
    if (b.kind === "order") {
      const order = await rzp.orders.fetch(b.razorpay_order_id);
      const notes = (order.notes && !Array.isArray(order.notes) ? order.notes : {}) as Record<string, string>;
      incoming = entitlementFromEvent({ event: "payment.captured", payload: { payment: { entity: { id: b.razorpay_payment_id, notes } } } }, planTier);
    } else {
      const sub = await rzp.subscriptions.fetch(b.razorpay_subscription_id);
      incoming = entitlementFromEvent({ event: "subscription.activated", payload: { subscription: { entity: sub as unknown as Record<string, unknown> }, payment: { entity: { id: b.razorpay_payment_id } } } }, planTier);
    }
    if (!incoming || incoming.user_id !== user.id) return Response.json({ error: "mismatch" }, { status: 403 });
    await saveEntitlement(mergeEntitlement(await loadEntitlement(user.id), incoming));
    return Response.json({ ok: true, tier: incoming.tier });
  } catch {
    return Response.json({ error: "pending", message: "Payment received. Your plan will activate within a minute." }, { status: 202 });
  }
}
