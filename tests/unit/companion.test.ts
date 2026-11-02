import { beforeEach, describe, expect, it, vi } from "vitest";

const state = { user: null as null | { id: string }, tier: "free" as "free" | "pro" | "elite", quota: { ok: true, used: 1 } as { ok: boolean; used?: number; reason?: string } };
const refund = vi.fn();
const create = vi.fn();

vi.mock("@/lib/server/supabase", () => ({ currentUser: async () => state.user }));
vi.mock("@/lib/server/entitlements", () => ({ getTier: async () => state.tier }));
vi.mock("@/lib/server/quota", () => ({ consumeAiQuota: async (_u: string, _c: number, limit: number) => (limit <= 0 ? { ok: false, reason: "exhausted" } : state.quota), refundAiQuota: (...a: unknown[]) => refund(...a) }));
vi.mock("@anthropic-ai/sdk", () => {
  class APIError extends Error {
    status = 500;
  }
  class RateLimitError extends APIError {}
  class Anthropic {
    static APIError = APIError;
    static RateLimitError = RateLimitError;
    messages = { create };
  }
  return { default: Anthropic };
});

const post = async (body: unknown) => {
  const { POST } = await import("@/app/api/companion/route");
  return POST(new Request("http://x/api/companion", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
};

describe("AI companion route: auth, tier and quota", () => {
  beforeEach(() => {
    state.user = null;
    state.tier = "free";
    state.quota = { ok: true, used: 1 };
    refund.mockReset();
    create.mockReset();
    process.env.ANTHROPIC_API_KEY = "test";
  });

  it("401 for guests", async () => {
    expect((await post({ message: "hi" })).status).toBe(401);
  });
  it("403 for the free tier (0 messages/day)", async () => {
    state.user = { id: "u" };
    expect((await post({ message: "hi" })).status).toBe(403);
  });
  it("429 with a friendly message when the daily quota is used", async () => {
    state.user = { id: "u" };
    state.tier = "pro";
    state.quota = { ok: false, reason: "exhausted" };
    const r = await post({ message: "hi" });
    expect(r.status).toBe(429);
    expect((await r.json()).message).toMatch(/15 AI messages for today/);
  });
  it("answers with Haiku, 800 max tokens and at most 6 history turns", async () => {
    state.user = { id: "u" };
    state.tier = "elite";
    create.mockResolvedValue({ stop_reason: "end_turn", content: [{ type: "text", text: "Precision is TP/(TP+FP)." }] });
    const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `turn ${i}` }));
    const r = await post({ message: "explain precision", history });
    expect(r.status).toBe(200);
    const args = create.mock.calls[0][0];
    expect(args.model).toBe("claude-haiku-5-5");
    expect(args.max_tokens).toBe(800);
    expect(args.messages).toHaveLength(7); // 6 history + current
    expect((await r.json()).source).toBe("ai");
  });
  it("refunds the message when the AI call fails", async () => {
    state.user = { id: "u" };
    state.tier = "pro";
    create.mockRejectedValue(new Error("boom"));
    const r = await post({ message: "hi" });
    expect(r.status).toBe(200);
    expect((await r.json()).source).toBe("local");
    expect(refund).toHaveBeenCalledWith("u", 1);
  });
});
