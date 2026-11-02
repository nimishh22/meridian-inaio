import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { grounding, localAnswer } from "@/lib/companion";
import { QUESTION_BY_ID } from "@/content/questions";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { LESSON_BY_TOPIC } from "@/content/lessons";

const Body = z.object({
  message: z.string().trim().min(1).max(2000),
  topicId: z.string().max(64).optional(),
  questionId: z.string().max(64).optional(),
  wrongResponse: z.string().max(200).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).max(10).default([]),
});

const SYSTEM = `You are the learning companion inside Meridian, a preparation platform for INAIO (Indian National AI Olympiad) Stage 1.
Rules:
- Explain concepts clearly for a school student meeting the idea for the first time. Prefer short worked steps and plain language. Use $...$ for inline maths.
- Ground explanations in the provided lesson excerpts. If a question is outside the Stage 1 syllabus excerpts, say so briefly before helping.
- Never invent official INAIO facts (exam format, marking, dates, past questions). Official facts known to the platform: Stage 1 for INAIO 2027 is on 13 December 2026, 10:00 to 12:00, in person, no AI assistants. Anything else is unconfirmed; point to inaio.in.
- Never write new questions and claim they are from a real exam.
- When the student is working on a practice question, give a hint or explain their mistake; do not just state the final answer unless they explicitly ask for it after trying.
- Keep answers under 220 words.`;

/** Best-effort per-instance rate limit: 20 requests per minute per client address. */
const hits = new Map<string, number[]>();
function limited(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 20;
}

export async function POST(req: Request) {
  if (limited(req)) return Response.json({ error: "Too many requests" }, { status: 429 });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const ctx = { topicId: body.topicId, questionId: body.questionId, wrongResponse: body.wrongResponse };
  if (!process.env.ANTHROPIC_API_KEY) return Response.json(localAnswer(ctx, body.message));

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

  try {
    const client = new Anthropic();
    const res = await client.beta.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [
        ...body.history,
        { role: "user", content: `${context}\n\nStudent: ${body.message}` },
      ],
    });
    if (res.stop_reason === "refusal") return Response.json(localAnswer(ctx, body.message));
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    if (!text) return Response.json(localAnswer(ctx, body.message));
    const local = localAnswer(ctx, body.message);
    return Response.json({ source: "ai", text, refs: local.refs });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) console.warn("companion: rate limited");
    else if (error instanceof Anthropic.APIError) console.error(`companion: API error ${error.status}`);
    else console.error("companion: request failed");
    return Response.json(localAnswer(ctx, body.message));
  }
}
