import type { Billing, Tier } from "@/lib/plans";
import { useTierStore } from "@/lib/entitlements";
import { useBank } from "@/lib/bank";
import { toast } from "@/lib/toast";

/* Minimal typing for Razorpay Checkout (loaded from checkout.razorpay.com). */
type RzpResponse = { razorpay_payment_id: string; razorpay_order_id?: string; razorpay_subscription_id?: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (e: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => RzpInstance;
  }
}

let loader: Promise<boolean> | null = null;
function loadScript() {
  if (window.Razorpay) return Promise.resolve(true);
  loader ??= new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => {
      loader = null;
      resolve(false);
    };
    document.body.appendChild(s);
  });
  return loader;
}

/** Starts checkout for the signed-in user. Resolves true when the plan is active. */
export async function startCheckout(tier: Exclude<Tier, "free">, billing: Billing, onDone?: () => void): Promise<void> {
  const r = await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tier, billing }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    toast({ tone: r.status === 409 ? "info" : "error", title: r.status === 409 ? "Nothing to buy" : "Checkout could not start", body: d.message });
    return;
  }
  if (!(await loadScript()) || !window.Razorpay) {
    toast({ tone: "error", title: "Could not load Razorpay", body: "Check your connection or disable blockers for checkout.razorpay.com, then try again." });
    return;
  }
  await new Promise<void>((resolve) => {
    const rzp = new window.Razorpay!({
      key: d.key,
      name: d.name,
      description: d.description,
      ...(d.kind === "order" ? { order_id: d.orderId, amount: d.amount, currency: "INR" } : { subscription_id: d.subscriptionId }),
      prefill: { email: d.email },
      // One-time passes never need a saved card; skipping "save this card" avoids a failure point.
      ...(d.kind === "order" ? { remember_customer: false, save: 0 } : {}),
      notes: d.notes,
      theme: { color: "#d9a44b" },
      handler: async (resp: RzpResponse) => {
        const body = d.kind === "order" ? { kind: "order", ...resp } : { kind: "subscription", ...resp, razorpay_subscription_id: resp.razorpay_subscription_id ?? d.subscriptionId };
        const c = await fetch("/api/billing/confirm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
        const t = await useTierStore.getState().refresh();
        if (t !== "free") void useBank.getState().fetchPremium();
        toast(
          c.ok
            ? { tone: "success", title: "Payment successful", body: "Your plan is active. Welcome aboard." }
            : { tone: "info", title: "Payment received", body: "Your plan will activate within a minute. Refresh this page if it does not." },
        );
        onDone?.();
        resolve();
      },
      modal: {
        ondismiss: () => {
          toast({ tone: "info", title: "Checkout closed", body: "No payment was taken." });
          resolve();
        },
      },
    });
    rzp.on("payment.failed", (resp) => {
      toast({ tone: "error", title: "Payment failed", body: resp.error?.description ?? "Your bank or UPI app declined it. No money was taken; try again or use another method." });
    });
    rzp.open();
  });
}
