import { currentUser } from "@/lib/server/supabase";
import { loadEntitlement, razorpay, saveEntitlement } from "@/lib/server/razorpay";

/** Cancels the user's subscription at the end of the current billing period. */
export async function POST() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin" }, { status: 401 });
  const rzp = razorpay();
  if (!rzp) return Response.json({ error: "unavailable", message: "Payments are not configured." }, { status: 503 });
  const ent = await loadEntitlement(user.id).catch(() => null);
  if (!ent?.razorpay_subscription_id || ent.source !== "subscription") return Response.json({ error: "none", message: "There is no active subscription to cancel." }, { status: 404 });
  if (ent.cancel_at_period_end) return Response.json({ ok: true, periodEnd: ent.current_period_end });
  try {
    await rzp.subscriptions.cancel(ent.razorpay_subscription_id, true);
    await saveEntitlement({ ...ent, cancel_at_period_end: true });
    return Response.json({ ok: true, periodEnd: ent.current_period_end });
  } catch {
    return Response.json({ error: "gateway", message: "Could not cancel right now. Please try again or contact support." }, { status: 502 });
  }
}
