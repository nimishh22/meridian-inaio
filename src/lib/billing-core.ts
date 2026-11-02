import { createHmac, timingSafeEqual } from "node:crypto";
import { PASS_VALID_UNTIL, TIER_ORDER, type Tier } from "./plans";
import { effectiveTier, type EntitlementRow } from "./tier";

/**
 * Pure billing logic (no network, no secrets of its own). Secrets are passed in by the
 * server-only callers so this module can be unit-tested.
 */

export function hmacHex(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/** Constant-time comparison of a hex HMAC signature. */
export function safeEqualHex(a: string, b: string) {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Verifies Razorpay's X-Razorpay-Signature over the exact raw request body. */
export function verifyWebhookSignature(rawBody: string, signature: string | null, secret: string | undefined) {
  if (!signature || !secret) return false;
  return safeEqualHex(hmacHex(rawBody, secret), signature);
}

/** Verifies the signature Razorpay Checkout returns to the browser after a payment. */
export function verifyCheckoutSignature(
  p: { kind: "order"; orderId: string; paymentId: string; signature: string } | { kind: "subscription"; subscriptionId: string; paymentId: string; signature: string },
  keySecret: string,
) {
  const payload = p.kind === "order" ? `${p.orderId}|${p.paymentId}` : `${p.paymentId}|${p.subscriptionId}`;
  return safeEqualHex(hmacHex(payload, keySecret), p.signature);
}

export interface StoredEntitlement extends EntitlementRow {
  user_id: string;
  razorpay_subscription_id: string | null;
  razorpay_payment_id: string | null;
  cancel_at_period_end: boolean;
}

const isTier = (t: unknown): t is Tier => t === "pro" || t === "elite";

/**
 * Combines the stored entitlement with an update from a verified event.
 * - Updates to the same subscription always apply (activation, renewal, cancellation, halt).
 * - Otherwise a purchase never downgrades a better plan that is still active (for example,
 *   buying a Pro pass while an Elite subscription runs keeps Elite).
 */
export function mergeEntitlement(existing: StoredEntitlement | null, incoming: StoredEntitlement, now = new Date()): StoredEntitlement {
  if (!existing) return incoming;
  if (incoming.razorpay_subscription_id && incoming.razorpay_subscription_id === existing.razorpay_subscription_id) return incoming;
  const cur = effectiveTier(existing, now);
  if (cur === "free") return incoming;
  // A late event for an older subscription must not overwrite a different active plan.
  if (incoming.source === "subscription" && existing.razorpay_subscription_id && incoming.razorpay_subscription_id !== existing.razorpay_subscription_id && effectiveTier(incoming, now) === "free") return existing;
  return TIER_ORDER.indexOf(incoming.tier) >= TIER_ORDER.indexOf(cur) ? incoming : existing;
}

type RzpEntity = Record<string, unknown> & { notes?: Record<string, string> | unknown[] };
export interface RzpEvent {
  event: string;
  payload: { subscription?: { entity: RzpEntity }; payment?: { entity: RzpEntity }; order?: { entity: RzpEntity } };
}

const notesOf = (e?: RzpEntity) => (e && e.notes && !Array.isArray(e.notes) ? (e.notes as Record<string, string>) : {});
const unixToIso = (v: unknown) => (typeof v === "number" && v > 0 ? new Date(v * 1000).toISOString() : null);

export const HANDLED_EVENTS = ["subscription.activated", "subscription.charged", "subscription.cancelled", "subscription.halted", "subscription.pending", "payment.captured"] as const;

/**
 * Maps a verified Razorpay event to an entitlement for a user, or null when the event does not
 * change access (unknown event, a subscription payment seen as payment.captured, missing notes).
 * `planTier` resolves a Razorpay plan_id to a tier when notes are missing.
 */
export function entitlementFromEvent(evt: RzpEvent, planTier: (planId: string) => Tier | null, orderNotes?: Record<string, string>): StoredEntitlement | null {
  if (evt.event.startsWith("subscription.")) {
    const sub = evt.payload.subscription?.entity;
    if (!sub) return null;
    const notes = notesOf(sub);
    const userId = notes.user_id;
    const tier = isTier(notes.tier) ? notes.tier : planTier(String(sub.plan_id ?? ""));
    if (!userId || !tier) return null;
    const status = evt.event === "subscription.halted" ? "halted" : evt.event === "subscription.cancelled" ? "cancelled" : String(sub.status ?? "active");
    const end = unixToIso(sub.current_end) ?? (evt.event === "subscription.cancelled" ? unixToIso(sub.ended_at) ?? new Date().toISOString() : null);
    return {
      user_id: userId,
      tier,
      source: "subscription",
      status,
      current_period_end: end,
      razorpay_subscription_id: String(sub.id),
      razorpay_payment_id: evt.payload.payment?.entity ? String(evt.payload.payment.entity.id) : null,
      cancel_at_period_end: evt.event === "subscription.cancelled",
    };
  }
  if (evt.event === "payment.captured") {
    const pay = evt.payload.payment?.entity;
    if (!pay) return null;
    const notes = { ...(orderNotes ?? {}), ...notesOf(pay) };
    if (notes.kind !== "pass" || !notes.user_id || !isTier(notes.tier)) return null; // subscription payments are handled above
    return {
      user_id: notes.user_id,
      tier: notes.tier,
      source: "pass",
      status: "paid",
      current_period_end: new Date(PASS_VALID_UNTIL).toISOString(),
      razorpay_subscription_id: null,
      razorpay_payment_id: String(pay.id),
      cancel_at_period_end: false,
    };
  }
  return null;
}

/** Dependencies of the webhook handler, injected so it can be tested without Supabase. */
export interface WebhookDeps {
  secret: string | undefined;
  planTier: (planId: string) => Tier | null;
  fetchOrderNotes: (orderId: string) => Promise<Record<string, string> | undefined>;
  claimEvent: (eventId: string, event: string) => Promise<"new" | "duplicate">;
  releaseEvent: (eventId: string) => Promise<void>;
  getEntitlement: (userId: string) => Promise<StoredEntitlement | null>;
  saveEntitlement: (row: StoredEntitlement) => Promise<void>;
}

export type WebhookResult = { status: number; body: Record<string, unknown> };

/**
 * Verifies, de-duplicates and applies one Razorpay webhook delivery.
 * Idempotency: the event id is claimed before processing; a redelivery returns 200 without
 * re-applying. If applying fails, the claim is released and 500 is returned so Razorpay retries.
 */
export async function handleWebhook(rawBody: string, signature: string | null, eventIdHeader: string | null, deps: WebhookDeps): Promise<WebhookResult> {
  if (!verifyWebhookSignature(rawBody, signature, deps.secret)) return { status: 400, body: { error: "invalid signature" } };
  let evt: RzpEvent;
  try {
    evt = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { error: "invalid json" } };
  }
  if (!(HANDLED_EVENTS as readonly string[]).includes(evt.event)) return { status: 200, body: { ignored: evt.event } };
  const eventId = eventIdHeader || `sha:${hmacHex(rawBody, "event-id")}`;
  if ((await deps.claimEvent(eventId, evt.event)) === "duplicate") return { status: 200, body: { duplicate: true } };
  try {
    let orderNotes: Record<string, string> | undefined;
    const pay = evt.payload.payment?.entity;
    if (evt.event === "payment.captured" && pay && notesOf(pay).kind !== "pass" && typeof pay.order_id === "string") orderNotes = await deps.fetchOrderNotes(pay.order_id);
    const incoming = entitlementFromEvent(evt, deps.planTier, orderNotes);
    if (!incoming) return { status: 200, body: { ignored: evt.event } };
    const existing = await deps.getEntitlement(incoming.user_id);
    await deps.saveEntitlement(mergeEntitlement(existing, incoming));
    return { status: 200, body: { ok: true } };
  } catch {
    await deps.releaseEvent(eventId);
    return { status: 500, body: { error: "processing failed" } };
  }
}
