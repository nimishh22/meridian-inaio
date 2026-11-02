import { z } from "zod";
import { atLeast } from "@/lib/plans";
import { buildMock } from "@/lib/engine/analysis";
import { currentUser } from "@/lib/server/supabase";
import { getTier } from "@/lib/server/entitlements";
import { ALL_CASES, ALL_QUESTIONS } from "@/lib/server/bank";

const Body = z.object({ kind: z.enum(["full", "short"]), used: z.array(z.string().max(64)).max(2000).default([]) });

/** Builds a mock paper from the full bank. Paid tiers only (the free short mock is built on-device). */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "signin" }, { status: 401 });
  const tier = await getTier(user);
  if (!atLeast(tier, "pro")) return Response.json({ error: "upgrade", tier }, { status: 403 });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const paper = buildMock(body.kind, (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, new Set(body.used), ALL_QUESTIONS, ALL_CASES);
  const ids = new Set(paper.sections.flatMap((s) => s.items.map((i) => i.qid)));
  const caseIds = new Set(paper.sections.map((s) => s.caseId).filter(Boolean));
  return Response.json({ paper, questions: ALL_QUESTIONS.filter((q) => ids.has(q.id)), cases: ALL_CASES.filter((c) => caseIds.has(c.id)) });
}
