import { z } from "zod";
import { DEBRIEF_COST, aiDailyLimit } from "@/lib/plans";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { currentUser } from "@/lib/server/supabase";
import { getTier } from "@/lib/server/entitlements";
import { consumeAiQuota, refundAiQuota } from "@/lib/server/quota";
import { aiConfigured, chat } from "@/lib/server/ai";

const Row = z.object({ topic: z.string().max(64), c: z.number().int().min(0).max(100), n: z.number().int().min(1).max(100) });
const Body = z.object({
  kind: z.enum(["full", "short"]),
  score: z.number().min(0).max(1000),
  max: z.number().min(1).max(1000),
  usedSec: z.number().min(0).max(20000),
  durationMin: z.number().min(1).max(300),
  unanswered: z.number().int().min(0).max(200),
  byTopic: z.array(Row).max(40),
  byDiff: z.array(z.object({ d: z.number().int().min(1).max(3), c: z.number().int().min(0), n: z.number().int().min(1) })).max(3),
});

const SYSTEM = `You are an exam coach inside Meridian, an INAIO Stage 1 preparation app for Indian school students.
Write a concise debrief of one practice mock exam from the statistics provided.
Structure (plain text with short headings, no tables):
1. Overall read (2 sentences).
2. Three weakest stations: for each, one likely misconception and one concrete next step inside Meridian (lesson, drill, recall).
3. Time management (1-2 sentences).
4. A 3-day plan (one line per day).
Rules: be encouraging but honest; never invent INAIO marking rules or exam facts; refer only to the stations listed; under 230 words.`;

/** Elite only. Costs DEBRIEF_COST companion messages from the daily quota. */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin", message: "Sign in to request a debrief." }, { status: 401 });
  const tier = await getTier(user);
  if (tier !== "elite") return Response.json({ error: "upgrade", message: "AI mock debriefs are part of Architect (Elite)." }, { status: 403 });
  if (!aiConfigured()) return Response.json({ error: "unavailable", message: "AI is not configured on this deployment." }, { status: 503 });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid", message: "Invalid request." }, { status: 400 });
  }
  const quota = await consumeAiQuota(user.id, DEBRIEF_COST, aiDailyLimit(tier));
  if (!quota.ok)
    return Response.json(
      { error: quota.reason === "exhausted" ? "quota" : "unavailable", message: quota.reason === "exhausted" ? `A debrief needs ${DEBRIEF_COST} AI messages and today's are used up. They refresh at midnight IST.` : "Usage tracking is unavailable. Try again shortly." },
      { status: quota.reason === "exhausted" ? 429 : 503 },
    );

  const lines = body.byTopic
    .filter((r) => TOPIC_BY_ID[r.topic])
    .map((r) => `${TOPIC_BY_ID[r.topic].code} ${TOPIC_BY_ID[r.topic].title}: ${r.c}/${r.n}`)
    .join("\n");
  const stats = `Paper: ${body.kind}, ${body.durationMin} min. Score ${body.score}/${body.max} practice points. Time used ${Math.round(body.usedSec / 60)} min. Unanswered: ${body.unanswered}.
By difficulty (1 easiest, 3 hardest): ${body.byDiff.map((d) => `${d.d}: ${d.c}/${d.n}`).join(", ")}
By station:
${lines}`;
  try {
    const text = await chat([{ role: "system", content: SYSTEM }, { role: "user", content: stats }], { maxTokens: 800 });
    if (!text) {
      await refundAiQuota(user.id, DEBRIEF_COST);
      return Response.json({ error: "failed", message: "The debrief could not be generated. No messages were used." }, { status: 502 });
    }
    return Response.json({ text, used: quota.used, limit: aiDailyLimit(tier) });
  } catch {
    await refundAiQuota(user.id, DEBRIEF_COST);
    return Response.json({ error: "failed", message: "The debrief could not be generated. No messages were used." }, { status: 502 });
  }
}
