import { beforeEach, describe, expect, it, vi } from "vitest";

const state = { user: null as null | { id: string }, tier: "free" as "free" | "pro" | "elite", quota: { ok: true, used: 1 } as { ok: boolean; used?: number; reason?: string } };
const refund = vi.fn();
const create = vi.fn();

vi.mock("@/lib/server/supabase", () => ({ currentUser: async () => state.user }));
vi.mock("@/lib/server/entitlements", () => ({ getTier: async () => state.tier }));
vi.mock("@/lib/server/quota", () => ({ consumeAiQuota: async (_u: string, _c: number, limit: number) => (limit <= 0 ? { ok: false, reason: "exhausted" } : state.quota), refundAiQuota: (...a: unknown[]) => refund(...a) }));
vi.mock("@/lib/server/ai", () => {
  class AiError extends Error {
    constructor(m: string, public status: number) {
      super(m);
    }
  }
  return { AiError, aiConfigured: () => !!process.env.AI_API_KEY, chat: (...a: unknown[]) => create(...a) };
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
    process.env.AI_API_KEY = "test";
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
  it("answers with 800 max tokens and at most 6 history turns", async () => {
    state.user = { id: "u" };
    state.tier = "elite";
    create.mockResolvedValue("Precision is TP/(TP+FP).");
    const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `turn ${i}` }));
    const r = await post({ message: "explain precision", history });
    expect(r.status).toBe(200);
    const [messages, opts] = create.mock.calls[0];
    expect(opts.maxTokens).toBe(800);
    expect(messages).toHaveLength(8); // system + 6 history + current
    expect(messages[0].role).toBe("system");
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
