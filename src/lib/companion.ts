import { LESSONS, LESSON_BY_TOPIC } from "@/content/lessons";
import { QUESTION_BY_ID } from "@/content/questions";
import { TOPIC_BY_ID, TOPICS } from "@/content/syllabus";
import type { Block } from "@/content/types";

export interface CompanionContext {
  topicId?: string;
  questionId?: string;
  wrongResponse?: string;
}

export interface CompanionReply {
  source: "ai" | "local";
  text: string;
  refs: { label: string; href: string }[];
}

const STOP = new Set("the a an of to in is and or for on what how why does do i it be with by this that are as at can when which from".split(" "));
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

function blockText(b: Block): string {
  switch (b.kind) {
    case "p":
    case "h":
      return b.text;
    case "list":
      return b.items.join(" ");
    case "callout":
      return `${b.title}. ${b.text}`;
    case "table":
      return [b.head.join(" "), ...b.rows.map((r) => r.join(" "))].join(" ");
    default:
      return "";
  }
}

/** Builds the grounding material sent to the model, and used directly by the offline fallback. */
export function grounding(ctx: CompanionContext, query: string) {
  const passages: { topicId: string; title: string; text: string; score: number }[] = [];
  const qw = words(query);
  LESSONS.forEach((l) => {
    const t = TOPIC_BY_ID[l.topicId];
    l.sections.forEach((s) =>
      s.blocks.forEach((b) => {
        const text = blockText(b);
        if (!text) return;
        const tw = new Set(words(text + " " + t.title + " " + s.title));
        let score = qw.reduce((a, w) => a + (tw.has(w) ? 1 : 0), 0);
        if (ctx.topicId === l.topicId) score += 1.5;
        if (score > 0) passages.push({ topicId: l.topicId, title: `${t.title}: ${s.title}`, text, score });
      }),
    );
  });
  passages.sort((a, b) => b.score - a.score);
  return passages.slice(0, 4);
}

/** Offline answer: retrieval over the lesson library plus the question's own hint/explanation. */
export function localAnswer(ctx: CompanionContext, query: string): CompanionReply {
  const q = ctx.questionId ? QUESTION_BY_ID[ctx.questionId] : undefined;
  const parts: string[] = [];
  const refs: CompanionReply["refs"] = [];
  const lower = query.toLowerCase();
  if (q) {
    const lesson = LESSON_BY_TOPIC[q.topic];
    if (/hint|stuck|start/.test(lower)) parts.push(`Hint: ${q.hint}`);
    else if (/wrong|why|mistake|explain/.test(lower)) {
      parts.push(`Explanation: ${q.explanation}`);
      if (lesson) parts.push(`Common mistakes on this station:\n- ${lesson.mistakes.join("\n- ")}`);
    } else parts.push(`Hint: ${q.hint}`);
    refs.push({ label: `Lesson: ${TOPIC_BY_ID[q.topic].title}`, href: `/field/${q.topic}` });
  }
  const hits = grounding(ctx, query);
  if (hits.length) {
    parts.push(...hits.slice(0, q ? 1 : 3).map((h) => `From "${h.title}":\n${h.text}`));
    hits.forEach((h) => refs.push({ label: TOPIC_BY_ID[h.topicId].title, href: `/field/${h.topicId}` }));
  }
  if (!parts.length) {
    const t = ctx.topicId ? TOPIC_BY_ID[ctx.topicId] : undefined;
    parts.push(
      t
        ? `I could not match that to the lesson library. The "${t.title}" lesson covers: ${LESSON_BY_TOPIC[t.id].objectives.join("; ")}.`
        : `I could not match that to the lesson library. Try naming a concept, for example "precision vs recall" or "Bayes base rate". Stations: ${TOPICS.slice(0, 6).map((x) => x.title).join(", ")} and more.`,
    );
  }
  const seen = new Set<string>();
  return { source: "local", text: parts.join("\n\n"), refs: refs.filter((r) => (seen.has(r.href) ? false : (seen.add(r.href), true))).slice(0, 4) };
}
