import { z } from "zod";
import { grounding, localAnswer } from "@/lib/companion";
import { QUESTION_BY_ID } from "@/content/questions";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { LESSON_BY_TOPIC } from "@/content/lessons";
import { aiDailyLimit, PLANS } from "@/lib/plans";
import { currentUser } from "@/lib/server/supabase";
import { getTier } from "@/lib/server/entitlements";
import { consumeAiQuota, refundAiQuota } from "@/lib/server/quota";
import { aiConfigured, AiError, chat } from "@/lib/server/ai";

/** History beyond this many turns is dropped server-side, whatever the client sends. */
const MAX_HISTORY = 6;

const Body = z.object({
  message: z.string().trim().min(1).max(2000),
  topicId: z.string().max(64).optional(),
  questionId: z.string().max(64).optional(),
  wrongResponse: z.string().max(200).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).max(40).default([]),
});

const SYSTEM = `You are the learning companion inside Meridian, a preparation platform for INAIO (Indian National AI Olympiad) Stage 1.
Rules:
- Explain concepts clearly for a school student meeting the idea for the first time. Prefer short worked steps and plain language. Use $...$ for inline maths.
- Ground explanations in the provided lesson excerpts. If a question is outside the Stage 1 syllabus excerpts, say so briefly before helping.
- Never invent official INAIO facts (exam format, marking, dates, past questions). Official facts known to the platform: Stage 1 for INAIO 2027 is on 13 December 2026, 10:00 to 12:00, in person, no AI assistants. Anything else is unconfirmed; point to inaio.in.
- Never write new questions and claim they are from a real exam.
- When the student is working on a practice question, give a hint or explain their mistake; do not just state the final answer unless they explicitly ask for it after trying.
- Keep answers under 200 words.`;

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function POST(req: Request) {
  // 1. Authenticated users only. Guests use the offline library in the browser.
  const user = await currentUser();
  if (!user) return json(401, { error: "signin", message: "Sign in to use the AI companion. The offline library still answers for guests." });

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, { error: "invalid", message: "Invalid request." });
  }

  // 2. Tier and daily quota (server-enforced).
  const tier = await getTier(user);
  const limit = aiDailyLimit(tier);
  if (limit <= 0) return json(403, { error: "upgrade", tier, message: `AI answers are part of ${PLANS.pro.name} (Pro) and ${PLANS.elite.name} (Elite).` });
  if (!aiConfigured()) return json(503, { error: "unavailable", message: "The AI companion is not configured on this deployment." });

  const quota = await consumeAiQuota(user.id, 1, limit);
  if (!quota.ok)
    return quota.reason === "exhausted"
      ? json(429, { error: "quota", tier, limit, message: `You've used all ${limit} AI messages for today. They refresh at midnight IST. The offline library is still here.` })
      : json(503, { error: "unavailable", message: "Usage tracking is unavailable right now. Please try again shortly." });

  const ctx = { topicId: body.topicId, questionId: body.questionId, wrongResponse: body.wrongResponse };
  const q = body.questionId ? QUESTION_BY_ID[body.questionId] : undefined;
  const topic = body.topicId ? TOPIC_BY_ID[body.topicId] : q ? TOPIC_BY_ID[q.topic] : undefined;
  const excerpts = grounding(ctx, body.message)
    .map((p) => `[${p.title}]\n${p.text}`)
    .join("\n\n");
  const context = [
    topic && `Current station: ${topic.code} ${topic.title}. Objectives: ${LESSON_BY_TOPIC[topic.id]?.objectives.join("; ")}`,
    q && `Practice question the student is on:\n${q.prompt}${q.options ? "\nOptions: " + q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(" ") : ""}\nReference hint: ${q.hint}\nReference explanation (do not paste verbatim unless asked): ${q.explanation}`,
    body.wrongResponse && `The student's incorrect response: ${body.wrongResponse}`,
    excerpts && `Lesson excerpts:\n${excerpts}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const history = body.history.slice(-MAX_HISTORY);

  try {
    const text = await chat([{ role: "system", content: SYSTEM }, ...history, { role: "user", content: `${context}\n\nStudent: ${body.message}` }], { maxTokens: 800 });
    if (!text) {
      await refundAiQuota(user.id, 1);
      return Response.json({ ...localAnswer(ctx, body.message), used: quota.used - 1, limit });
    }
    return Response.json({ source: "ai", text, refs: localAnswer(ctx, body.message).refs, used: quota.used, limit });
  } catch (error) {
    await refundAiQuota(user.id, 1);
    if (error instanceof AiError && error.status === 429) console.warn("companion: rate limited upstream");
    else if (error instanceof AiError) console.error(`companion: provider error ${error.status}`);
    else console.error("companion: request failed");
    return Response.json({ ...localAnswer(ctx, body.message), used: quota.used - 1, limit });
  }
}
