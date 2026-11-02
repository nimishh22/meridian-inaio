import { describe, expect, it } from "vitest";
import { effectiveTier, needsSubscriptionSync } from "@/lib/tier";
import { aiDailyLimit, can, PLANS } from "@/lib/plans";

const future = new Date(Date.now() + 86400000).toISOString();
const past = new Date(Date.now() - 1000).toISOString();

describe("tier resolution", () => {
  it("missing or free rows are free", () => {
    expect(effectiveTier(null)).toBe("free");
    expect(effectiveTier({ tier: "free", source: "subscription", status: "active", current_period_end: future })).toBe("free");
  });
  it("active rows grant their tier until period end", () => {
    expect(effectiveTier({ tier: "pro", source: "subscription", status: "active", current_period_end: future })).toBe("pro");
    expect(effectiveTier({ tier: "elite", source: "pass", status: "paid", current_period_end: future })).toBe("elite");
  });
  it("expired, halted or unknown statuses fall back to free", () => {
    expect(effectiveTier({ tier: "pro", source: "subscription", status: "active", current_period_end: past })).toBe("free");
    expect(effectiveTier({ tier: "pro", source: "subscription", status: "halted", current_period_end: future })).toBe("free");
    expect(effectiveTier({ tier: "pro", source: "subscription", status: null, current_period_end: future })).toBe("free");
  });
  it("cancelled subscriptions keep access until the paid period ends", () => {
    expect(effectiveTier({ tier: "pro", source: "subscription", status: "cancelled", current_period_end: future })).toBe("pro");
  });
  it("a pass without an end date uses the Stage 1 pass expiry", () => {
    expect(effectiveTier({ tier: "pro", source: "pass", status: "paid", current_period_end: null }, new Date("2026-12-01T00:00:00+05:30"))).toBe("pro");
    expect(effectiveTier({ tier: "pro", source: "pass", status: "paid", current_period_end: null }, new Date("2026-12-15T00:00:00+05:30"))).toBe("free");
  });
});

describe("plan limits", () => {
  it("AI quota per tier", () => {
    expect(aiDailyLimit("free")).toBe(0);
    expect(aiDailyLimit("pro")).toBe(15);
    expect(aiDailyLimit("elite")).toBe(60);
  });
  it("feature gates follow the tier ladder", () => {
    expect(can("free", "targeted")).toBe(false);
    expect(can("pro", "targeted")).toBe(true);
    expect(can("pro", "leaderboard")).toBe(false);
    expect(can("elite", "leaderboard")).toBe(true);
  });
  it("prices match the published table", () => {
    expect([PLANS.pro.monthly, PLANS.pro.pass, PLANS.elite.monthly, PLANS.elite.pass]).toEqual([99, 149, 199, 249]);
  });
});

describe("missed-renewal safety net", () => {
  const base = { tier: "pro" as const, source: "subscription" as const, razorpay_subscription_id: "sub_1" };
  const old = new Date(Date.now() - 3600_000).toISOString();
  it("re-checks an active subscription whose period has passed", () => {
    expect(needsSubscriptionSync({ ...base, status: "active", current_period_end: past, updated_at: old })).toBe(true);
  });
  it("does not re-check current, cancelled, halted, pass or recently synced rows", () => {
    expect(needsSubscriptionSync({ ...base, status: "active", current_period_end: future, updated_at: old })).toBe(false);
    expect(needsSubscriptionSync({ ...base, status: "cancelled", current_period_end: past, updated_at: old })).toBe(false);
    expect(needsSubscriptionSync({ ...base, status: "halted", current_period_end: past, updated_at: old })).toBe(false);
    expect(needsSubscriptionSync({ ...base, source: "pass", status: "paid", current_period_end: past, updated_at: old })).toBe(false);
    expect(needsSubscriptionSync({ ...base, status: "active", current_period_end: past, updated_at: new Date().toISOString() })).toBe(false);
  });
});
