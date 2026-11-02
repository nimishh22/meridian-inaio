import type { Question } from "@/content/types";
import type { Attempt, LearnerState, SrsCard, XpEvent } from "../types";
import { addDays, clamp, DAY, dayKey, daysBetween } from "./util";

/* ============================== grading ============================== */

export function grade(q: Question, response: number | number[] | null | undefined): boolean {
  if (response === null || response === undefined) return false;
  if (q.type === "mcq") return response === q.answer;
  if (q.type === "multi") {
    if (!Array.isArray(response) || !Array.isArray(q.answer)) return false;
    const a = [...response].sort((x, y) => x - y);
    return a.length === q.answer.length && a.every((v, i) => v === (q.answer as number[])[i]);
  }
  if (typeof response !== "number" || Number.isNaN(response)) return false;
  return Math.abs(response - (q.answer as number)) <= (q.tolerance ?? 0) + 1e-9;
}

/** Parse numeric input: accepts decimals, fractions like 5/14, and percentages like 9% (returned as 0.09 only if answer < 1). */
export function parseNumeric(raw: string, expectFraction = false): number | null {
  const s = raw.trim().replace(/,/g, "").replace(/\s+/g, "");
  if (!s) return null;
  const pct = s.endsWith("%");
  const core = pct ? s.slice(0, -1) : s;
  let v: number;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(core)) {
    const [a, b] = core.split("/").map(Number);
    if (b === 0) return null;
    v = a / b;
  } else if (/^-?(\d+\.?\d*|\.\d+)$/.test(core)) {
    v = Number(core);
  } else return null;
  if (pct && expectFraction) v = v / 100;
  return v;
}

/* ============================== XP economy ============================== */

export const XP_RULES = {
  lessonFirst: 60,
  checkFirstPass: 40,
  questionFirstCorrect: { 1: 6, 2: 10, 3: 14 } as Record<1 | 2 | 3, number>,
  revisionCorrect: 8,
  mockBase: 120,
  mockPerPercent: 2, // + 2 XP per percentage point scored
  focusSession: 20,
  focusDailyCap: 3,
  challengePerCorrect: 2,
  challengeBonus: 20,
  masteryTier: [0, 0, 25, 50, 100], // index = tier
  streakMilestones: { 3: 40, 7: 100, 14: 200, 30: 400, 60: 600, 100: 1000 } as Record<number, number>,
  dailyQuestionSoftCap: 60, // after this many XP-earning questions in a day, question XP halves
};

export const totalXp = (s: Pick<LearnerState, "xp">) => s.xp.reduce((a, e) => a + e.amount, 0);

export function xpToday(s: Pick<LearnerState, "xp">, today = dayKey()): number {
  return s.xp.filter((e) => dayKey(e.at) === today).reduce((a, e) => a + e.amount, 0);
}

/**
 * XP for answering a practice question. Rewards first-ever correct answers and correct
 * answers to revision cards that are actually due. Repeating a solved question earns nothing,
 * which prevents grinding easy items.
 */
export function questionXp(
  s: Pick<LearnerState, "attempts" | "srs" | "xp">,
  q: Question,
  correct: boolean,
  now = new Date(),
): { amount: number; kind: "question" | "revision"; label: string } | null {
  if (!correct) return null;
  const prior = s.attempts.filter((a) => a.qid === q.id);
  const everCorrect = prior.some((a) => a.correct);
  const today = dayKey(now);
  const todaysQ = s.xp.filter((e) => (e.kind === "question" || e.kind === "revision") && dayKey(e.at) === today).length;
  const factor = todaysQ >= XP_RULES.dailyQuestionSoftCap ? 0.5 : 1;
  if (!everCorrect) {
    return { amount: Math.round(XP_RULES.questionFirstCorrect[q.difficulty] * factor), kind: "question", label: `Solved ${q.id}` };
  }
  const card = s.srs[q.id];
  if (card && new Date(card.due).getTime() <= now.getTime()) {
    return { amount: Math.round(XP_RULES.revisionCorrect * factor), kind: "revision", label: `Recalled ${q.id}` };
  }
  return null;
}

/**
 * Mock XP rewards a genuine attempt: nothing unless at least half the paper was answered, the
 * base scales with how much was attempted, and only the first qualifying mock each day pays out.
 */
export function mockXp(percent: number, answeredShare: number, alreadyPaidToday = false) {
  if (alreadyPaidToday || answeredShare < 0.5) return 0;
  return Math.round(XP_RULES.mockBase * clamp(answeredShare) + XP_RULES.mockPerPercent * clamp(percent, 0, 100));
}

/* ============================== levels ============================== */

/** Cumulative XP required to reach level L (L >= 1). L2 = 100, L3 = 300, L5 = 1000, L10 = 4500. */
export const xpForLevel = (L: number) => 50 * L * (L - 1);

export function levelInfo(xp: number) {
  let L = 1;
  while (xpForLevel(L + 1) <= xp) L++;
  const floor = xpForLevel(L);
  const next = xpForLevel(L + 1);
  return { level: L, floor, next, into: xp - floor, span: next - floor, progress: (xp - floor) / (next - floor), rank: rankFor(L) };
}

export const RANKS = [
  { from: 1, name: "Cadet", note: "Learning the instruments" },
  { from: 5, name: "Observer", note: "Reading the field reliably" },
  { from: 10, name: "Analyst", note: "Explaining what the data says" },
  { from: 15, name: "Navigator", note: "Choosing the right method under pressure" },
  { from: 20, name: "Architect", note: "Designing solutions from first principles" },
];
export const rankFor = (L: number) => [...RANKS].reverse().find((r) => L >= r.from)!;

/* ============================== mastery ============================== */

export const TIERS = ["Uncharted", "Surveyed", "Charted", "Stable", "Mastered"] as const;
export type Tier = (typeof TIERS)[number];

const DIFF_W = { 1: 0.8, 2: 1, 3: 1.3 } as const;

/**
 * Mastery in [0, 1] for a topic. Recency-weighted, difficulty-weighted accuracy multiplied by a
 * confidence term that grows with evidence, plus a small credit for completing the lesson.
 * Mastery decays gently when a topic has not been practised for more than two weeks.
 */
export function topicMastery(
  attempts: Attempt[],
  topicId: string,
  difficultyOf: (qid: string) => 1 | 2 | 3,
  lessonDone: boolean,
  now = Date.now(),
) {
  const list = attempts.filter((a) => a.topic === topicId).sort((a, b) => b.at.localeCompare(a.at));
  let num = 0;
  let den = 0;
  list.slice(0, 30).forEach((a, i) => {
    const w = Math.pow(0.9, i) * DIFF_W[difficultyOf(a.qid)];
    num += w * (a.correct ? 1 : 0);
    den += w;
  });
  const n = list.length;
  const acc = den ? num / den : 0;
  const conf = 1 - Math.exp(-n / 5);
  let m = 0.88 * acc * conf + (lessonDone ? 0.12 : 0);
  const lastAt = list[0] ? new Date(list[0].at).getTime() : null;
  if (lastAt) {
    const idleDays = (now - lastAt) / DAY;
    if (idleDays > 14) m *= Math.pow(0.95, (idleDays - 14) / 7);
  }
  return { mastery: clamp(m), attempts: n, accuracy: acc, lastAt };
}

export function tierOf(m: number, attempts: number, lessonDone: boolean): number {
  if (m >= 0.85 && attempts >= 8) return 4;
  if (m >= 0.65) return 3;
  if (m >= 0.4) return 2;
  if (lessonDone || attempts > 0) return 1;
  return 0;
}

/* ============================== spaced repetition ============================== */

/**
 * SM-2-style scheduler. Correct answers grow the interval (1, 3, then x ease). Wrong answers
 * reset it and bring the card back in 10 minutes. Slow correct answers grow ease less.
 */
export function schedule(card: SrsCard | undefined, correct: boolean, ms: number, now = new Date()): SrsCard {
  const c: SrsCard = card ? { ...card } : { ease: 2.3, interval: 0, reps: 0, lapses: 0, due: now.toISOString(), last: now.toISOString() };
  if (correct) {
    c.reps += 1;
    c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.interval * c.ease);
    const slow = ms > 120_000;
    c.ease = clamp(c.ease + (slow ? -0.05 : 0.08), 1.3, 3);
    c.due = new Date(now.getTime() + c.interval * DAY).toISOString();
  } else {
    c.reps = 0;
    c.lapses += 1;
    c.interval = 0;
    c.ease = clamp(c.ease - 0.2, 1.3, 3);
    c.due = new Date(now.getTime() + 10 * 60_000).toISOString();
  }
  c.last = now.toISOString();
  return c;
}

export function dueCards(srs: Record<string, SrsCard>, now = new Date()) {
  return Object.entries(srs)
    .filter(([, c]) => new Date(c.due).getTime() <= now.getTime())
    .sort(([, a], [, b]) => b.lapses - a.lapses || a.due.localeCompare(b.due))
    .map(([qid, c]) => ({ qid, card: c }));
}

/** Estimated recall probability (simple exponential forgetting curve). */
export function retention(card: SrsCard, now = Date.now()) {
  const elapsed = (now - new Date(card.last).getTime()) / DAY;
  const stability = Math.max(0.5, card.interval || 0.3) * (card.ease / 2.3);
  return Math.exp(-elapsed / (stability * 1.6));
}

/* ============================== streaks ============================== */

const ACTIVE_KINDS = new Set(["lesson", "check", "question", "revision", "mock", "focus", "challenge"]);

export function activeDays(xp: XpEvent[], attempts: Attempt[]): Set<string> {
  const s = new Set<string>();
  xp.forEach((e) => ACTIVE_KINDS.has(e.kind) && s.add(dayKey(e.at)));
  attempts.forEach((a) => s.add(dayKey(a.at)));
  return s;
}

/**
 * Current streak with forgiveness: a single missed day is bridged by a grace day, at most one
 * grace day in any rolling 7-day window. Today not yet being active does not break the streak.
 */
export function streakInfo(days: Set<string>, today = dayKey()) {
  let cursor = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  const graceUsed: string[] = [];
  const atRisk = !days.has(today);
  if (!days.has(cursor)) return { current: 0, atRisk, graceUsed, best: bestStreak(days) };
  for (;;) {
    if (days.has(cursor)) {
      count++;
      cursor = addDays(cursor, -1);
      continue;
    }
    const prev = addDays(cursor, -1);
    const recentGrace = graceUsed.some((g) => daysBetween(cursor, g) < 7);
    if (days.has(prev) && count >= 2 && !recentGrace) {
      graceUsed.push(cursor);
      cursor = prev;
      continue;
    }
    break;
  }
  return { current: count, atRisk, graceUsed, best: Math.max(count, bestStreak(days)) };
}

export function bestStreak(days: Set<string>) {
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/** Active days in the Monday-start week containing `today`. */
export function weekActivity(days: Set<string>, today = dayKey()) {
  const d = new Date(today + "T00:00:00");
  const dow = (d.getDay() + 6) % 7;
  const monday = addDays(today, -dow);
  return Array.from({ length: 7 }, (_, i) => {
    const k = addDays(monday, i);
    return { day: k, active: days.has(k), future: k > today };
  });
}
