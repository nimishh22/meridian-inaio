import { describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { entitlementFromEvent, handleWebhook, mergeEntitlement, verifyCheckoutSignature, verifyWebhookSignature, type StoredEntitlement, type WebhookDeps } from "@/lib/billing-core";

const SECRET = "whsec_test_123";
const sign = (body: string, secret = SECRET) => createHmac("sha256", secret).update(body).digest("hex");
const future = Math.floor(Date.now() / 1000) + 30 * 86400;

const subEvent = (event: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    event,
    payload: {
      subscription: { entity: { id: "sub_1", plan_id: "plan_pro", status: event === "subscription.halted" ? "halted" : "active", current_end: future, notes: { user_id: "u1", tier: "pro" }, ...extra } },
      payment: { entity: { id: "pay_1" } },
    },
  });

function fakeDeps(over: Partial<WebhookDeps> = {}) {
  const claimed = new Set<string>();
  const saved: StoredEntitlement[] = [];
  let row: StoredEntitlement | null = null;
  const deps: WebhookDeps = {
    secret: SECRET,
    planTier: (id) => (id === "plan_pro" ? "pro" : id === "plan_elite" ? "elite" : null),
    fetchOrderNotes: async () => undefined,
    claimEvent: async (id) => (claimed.has(id) ? "duplicate" : (claimed.add(id), "new")),
    releaseEvent: async (id) => void claimed.delete(id),
    getEntitlement: async () => row,
    saveEntitlement: async (r) => {
      saved.push(r);
      row = r;
    },
    ...over,
  };
  return { deps, saved, claimed };
}

describe("signatures", () => {
  it("accepts a correct webhook signature and rejects tampering", () => {
    const body = subEvent("subscription.activated");
    expect(verifyWebhookSignature(body, sign(body), SECRET)).toBe(true);
    expect(verifyWebhookSignature(body + " ", sign(body), SECRET)).toBe(false);
    expect(verifyWebhookSignature(body, sign(body, "other"), SECRET)).toBe(false);
    expect(verifyWebhookSignature(body, null, SECRET)).toBe(false);
    expect(verifyWebhookSignature(body, sign(body), undefined)).toBe(false);
  });
  it("verifies checkout signatures for orders and subscriptions", () => {
    const k = "key_secret";
    expect(verifyCheckoutSignature({ kind: "order", orderId: "order_1", paymentId: "pay_1", signature: sign("order_1|pay_1", k) }, k)).toBe(true);
    expect(verifyCheckoutSignature({ kind: "subscription", subscriptionId: "sub_1", paymentId: "pay_1", signature: sign("pay_1|sub_1", k) }, k)).toBe(true);
    expect(verifyCheckoutSignature({ kind: "order", orderId: "order_2", paymentId: "pay_1", signature: sign("order_1|pay_1", k) }, k)).toBe(false);
  });
});

describe("event mapping", () => {
  it("maps subscription events to entitlements", () => {
    const e = entitlementFromEvent(JSON.parse(subEvent("subscription.charged")), () => null)!;
    expect(e).toMatchObject({ user_id: "u1", tier: "pro", source: "subscription", status: "active", razorpay_subscription_id: "sub_1", razorpay_payment_id: "pay_1" });
    expect(entitlementFromEvent(JSON.parse(subEvent("subscription.halted")), () => null)!.status).toBe("halted");
    expect(entitlementFromEvent(JSON.parse(subEvent("subscription.cancelled")), () => null)!.cancel_at_period_end).toBe(true);
  });
  it("maps a captured pass payment and ignores subscription payments", () => {
    const pass = { event: "payment.captured", payload: { payment: { entity: { id: "pay_9", notes: { user_id: "u2", tier: "elite", kind: "pass" } } } } };
    expect(entitlementFromEvent(pass, () => null)).toMatchObject({ user_id: "u2", tier: "elite", source: "pass", status: "paid" });
    const subPay = { event: "payment.captured", payload: { payment: { entity: { id: "pay_8", notes: { user_id: "u2", tier: "pro", kind: "subscription" } } } } };
    expect(entitlementFromEvent(subPay, () => null)).toBeNull();
  });
  it("never lets a cheaper purchase downgrade an active better plan", () => {
    const elite: StoredEntitlement = { user_id: "u", tier: "elite", source: "subscription", status: "active", current_period_end: new Date(future * 1000).toISOString(), razorpay_subscription_id: "sub_e", razorpay_payment_id: null, cancel_at_period_end: false };
    const proPass: StoredEntitlement = { ...elite, tier: "pro", source: "pass", status: "paid", razorpay_subscription_id: null };
    expect(mergeEntitlement(elite, proPass).tier).toBe("elite");
    const halted = { ...elite, status: "halted" };
    expect(mergeEntitlement(elite, halted).status).toBe("halted"); // same subscription: always applies
  });
});

describe("webhook handler", () => {
  it("rejects an invalid signature without touching the database", async () => {
    const { deps, saved, claimed } = fakeDeps();
    const body = subEvent("subscription.activated");
    const r = await handleWebhook(body, "bad", "evt_1", deps);
    expect(r.status).toBe(400);
    expect(saved).toHaveLength(0);
    expect(claimed.size).toBe(0);
  });
  it("applies an event once and treats redelivery as a no-op (idempotent)", async () => {
    const { deps, saved } = fakeDeps();
    const body = subEvent("subscription.activated");
    expect((await handleWebhook(body, sign(body), "evt_1", deps)).status).toBe(200);
    const again = await handleWebhook(body, sign(body), "evt_1", deps);
    expect(again.body).toMatchObject({ duplicate: true });
    expect(saved).toHaveLength(1);
    expect(saved[0].tier).toBe("pro");
  });
  it("releases the claim and returns 500 when saving fails, so Razorpay retries", async () => {
    const { deps, claimed } = fakeDeps({ saveEntitlement: vi.fn().mockRejectedValue(new Error("db down")) });
    const body = subEvent("subscription.charged");
    const r = await handleWebhook(body, sign(body), "evt_2", deps);
    expect(r.status).toBe(500);
    expect(claimed.has("evt_2")).toBe(false);
  });
  it("ignores unrelated events", async () => {
    const { deps, saved } = fakeDeps();
    const body = JSON.stringify({ event: "refund.created", payload: {} });
    const r = await handleWebhook(body, sign(body), "evt_3", deps);
    expect(r.body).toMatchObject({ ignored: "refund.created" });
    expect(saved).toHaveLength(0);
  });
  it("cancellation keeps access to period end; halt removes it", async () => {
    const { deps, saved } = fakeDeps();
    for (const [i, e] of ["subscription.activated", "subscription.cancelled", "subscription.halted"].entries()) {
      const body = subEvent(e);
      await handleWebhook(body, sign(body), `evt_c${i}`, deps);
    }
    expect(saved.map((s) => s.status)).toEqual(["active", "cancelled", "halted"]);
  });
});
