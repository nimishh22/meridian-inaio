import { handleWebhook } from "@/lib/billing-core";
import { claimEvent, loadEntitlement, planTier, razorpay, releaseEvent, saveEntitlement, webhookSecret } from "@/lib/server/razorpay";

/**
 * Razorpay webhook. Configure in Razorpay Dashboard -> Webhooks with the events:
 * subscription.activated, subscription.charged, subscription.cancelled, subscription.halted,
 * subscription.pending, payment.captured. Signature verified with RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  const raw = await req.text(); // the exact bytes Razorpay signed
  const result = await handleWebhook(raw, req.headers.get("x-razorpay-signature"), req.headers.get("x-razorpay-event-id"), {
    secret: webhookSecret(),
    planTier,
    fetchOrderNotes: async (orderId) => {
      const order = await razorpay()?.orders.fetch(orderId);
      const n = order?.notes;
      return n && !Array.isArray(n) ? (n as Record<string, string>) : undefined;
    },
    claimEvent,
    releaseEvent,
    getEntitlement: loadEntitlement,
    saveEntitlement,
  });
  return Response.json(result.body, { status: result.status });
}
