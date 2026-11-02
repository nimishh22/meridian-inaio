import { LESSON_BY_TOPIC } from "@/content/lessons";
import { getQuestion } from "../bank";
import { TOPIC_BY_ID, TOPICS } from "@/content/syllabus";
import type { CaseStudy, Question } from "@/content/types";
import type { LearnerState, Mission, MockPaper, MockResult } from "../types";
import { dueCards, streakInfo, activeDays, tierOf, topicMastery, levelInfo, totalXp } from "./core";
import { addDays, clamp, dayKey, daysBetween, hash, rng, shuffle } from "./util";

export const difficultyOf = (qid: string) => (getQuestion(qid)?.difficulty ?? 2) as 1 | 2 | 3;

/* ============================== per-topic snapshot ============================== */

export function topicSnapshot(s: LearnerState, now = Date.now()) {
  return TOPICS.map((t) => {
    const lessonDone = !!s.lessons[t.id];
    const m = topicMastery(s.attempts, t.id, difficultyOf, lessonDone, now);
    const quiz = s.quizzes[t.id]?.some((r) => r.passed) ?? false;
    return { topic: t, lessonDone, quizPassed: quiz, ...m, tier: tierOf(m.mastery, m.attempts, lessonDone) };
  });
}

export type TopicSnap = ReturnType<typeof topicSnapshot>[number];

/* ============================== weakness model (Targeted Practice) ============================== */

export interface Weakness {
  topicId: string;
  score: number;
  parts: { label: string; value: number; weight: number }[];
  evidence: number;
}

/**
 * Transparent weakness score per topic, in [0, 1]. Higher means more urgent. Every factor and
 * its weight is returned so the UI can show exactly why a topic was chosen.
 */
/** `pool` is the question bank available to this learner (used for the coverage signal). */
export function weaknessModel(s: LearnerState, pool: Question[] = []): Weakness[] {
  const mockAttempts = s.attempts.filter((a) => a.mode === "mock");
  const all = s.attempts;
  const medianMs = median(all.filter((a) => a.correct).map((a) => a.ms)) || 60_000;
  return TOPICS.map((t) => {
    const mine = all.filter((a) => a.topic === t.id);
    const mock = mockAttempts.filter((a) => a.topic === t.id);
    const recent = mine.slice(-10);
    const mockAcc = mock.length ? mock.filter((a) => a.correct).length / mock.length : null;
    const recentAcc = recent.length ? recent.filter((a) => a.correct).length / recent.length : null;
    const wrongTwice = countRepeatMistakes(mine);
    const distinct = new Set(mine.map((a) => a.qid)).size || 1;
    const repeatRate = clamp(wrongTwice / distinct);
    const topicMs = median(mine.map((a) => a.ms));
    const slowness = topicMs ? clamp(topicMs / medianMs - 1, 0, 1) : 0;
    const coverage = clamp(distinct / Math.max(1, pool.filter((q) => q.topic === t.id && !q.caseId).length));
    const parts = [
      { label: "Mock exam misses", value: mockAcc === null ? 0.5 : 1 - mockAcc, weight: 0.4 },
      { label: "Recent practice misses", value: recentAcc === null ? 0.5 : 1 - recentAcc, weight: 0.25 },
      { label: "Repeated mistakes", value: repeatRate, weight: 0.15 },
      { label: "Slower than your median", value: slowness, weight: 0.1 },
      { label: "Unseen questions", value: 1 - coverage, weight: 0.1 },
    ];
    const score = parts.reduce((a, p) => a + p.value * p.weight, 0);
    return { topicId: t.id, score, parts, evidence: mine.length };
  }).sort((a, b) => b.score - a.score);
}

function countRepeatMistakes(list: { qid: string; correct: boolean }[]) {
  const wrong: Record<string, number> = {};
  list.forEach((a) => !a.correct && (wrong[a.qid] = (wrong[a.qid] ?? 0) + 1));
  return Object.values(wrong).filter((n) => n >= 2).length;
}

function median(xs: number[]) {
  if (!xs.length) return 0;
  const a = [...xs].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

export function breakdowns(s: LearnerState) {
  const by = <K extends string>(key: (a: (typeof s.attempts)[number]) => K) => {
    const out: Record<string, { n: number; c: number }> = {};
    s.attempts.forEach((a) => {
      const k = key(a);
      out[k] ??= { n: 0, c: 0 };
      out[k].n++;
      if (a.correct) out[k].c++;
    });
    return out;
  };
  return {
    difficulty: by((a) => String(difficultyOf(a.qid))),
    type: by((a) => getQuestion(a.qid)?.type ?? "mcq"),
    sector: by((a) => TOPIC_BY_ID[a.topic]?.sector ?? "foundations"),
  };
}

/** Time management insight from mocks: share of time used, unanswered items, slow items. */
export function timeInsight(mocks: MockResult[]) {
  if (!mocks.length) return null;
  const last = mocks[mocks.length - 1];
  const items = last.paper.sections.flatMap((x) => x.items);
  const unanswered = items.filter((i) => last.answers[i.qid]?.response == null).length;
  const perItem = items.map((i) => last.answers[i.qid]?.ms ?? 0);
  const avg = perItem.reduce((a, b) => a + b, 0) / Math.max(1, items.length);
  return { usedShare: last.usedSec / (last.durationMin * 60), unanswered, avgSec: avg / 1000, auto: last.auto };
}

export const targetedUnlocked = (s: LearnerState) => s.mocks.length > 0;

/** Build a targeted set from the top weaknesses: wrong-before items first, then unseen, matched to the weak difficulty band. */
export function targetedSet(s: LearnerState, bank: Question[], size = 12, seed = Date.now()): Question[] {
  const w = weaknessModel(s, bank).filter((x) => x.evidence > 0 || s.mocks.length > 0).slice(0, 3);
  const r = rng(seed);
  const bd = breakdowns(s).difficulty;
  const weakDiff = (["1", "2", "3"] as const)
    .map((d) => ({ d: Number(d) as 1 | 2 | 3, acc: bd[d] ? bd[d].c / bd[d].n : 1 }))
    .sort((a, b) => a.acc - b.acc)[0]?.d;
  const picks: Question[] = [];
  const quota = [5, 4, 3];
  w.forEach((wk, i) => {
    const pool = bank.filter((q) => q.topic === wk.topicId && !q.caseId);
    const wrongIds = new Set(s.attempts.filter((a) => a.topic === wk.topicId && !a.correct).map((a) => a.qid));
    const seen = new Set(s.attempts.map((a) => a.qid));
    const ranked = shuffle(pool, r).sort((a, b) => {
      const sa = (wrongIds.has(a.id) ? 0 : seen.has(a.id) ? 2 : 1) + (a.difficulty === weakDiff ? -0.5 : 0);
      const sb = (wrongIds.has(b.id) ? 0 : seen.has(b.id) ? 2 : 1) + (b.difficulty === weakDiff ? -0.5 : 0);
      return sa - sb;
    });
    picks.push(...ranked.slice(0, quota[i] ?? 3));
  });
  return picks.slice(0, size);
}

/* ============================== next-step recommendation ============================== */

export function nextLesson(s: LearnerState) {
  const order = TOPICS.filter((t) => !s.lessons[t.id]);
  // Prefer topics whose prerequisites are complete.
  return order.find((t) => t.prereqs.every((p) => s.lessons[p])) ?? order[0] ?? null;
}

export function recommendation(s: LearnerState, now = new Date()) {
  const due = dueCards(s.srs, now);
  const snaps = topicSnapshot(s, now.getTime());
  const weakest = snaps.filter((x) => x.attempts >= 3).sort((a, b) => a.mastery - b.mastery)[0] ?? null;
  const lesson = nextLesson(s);
  if (s.activeMock) return { kind: "resume-mock" as const, title: "Resume your mock exam", detail: "Your answers were autosaved.", href: "/chamber/live" };
  if (due.length >= 5) return { kind: "revision" as const, title: `Recall ${due.length} fading items`, detail: "Spaced repetition says these are about to slip.", href: "/recall" };
  if (weakest && weakest.mastery < 0.45 && weakest.lessonDone) return { kind: "weak" as const, title: `Reinforce ${weakest.topic.title}`, detail: `Mastery ${Math.round(weakest.mastery * 100)}%. A short drill moves this fastest.`, href: `/drill?topic=${weakest.topic.id}` };
  if (lesson) return { kind: "lesson" as const, title: `Open station ${lesson.code}: ${lesson.title}`, detail: lesson.blurb, href: `/field/${lesson.id}` };
  if (!s.mocks.length) return { kind: "mock" as const, title: "Sit your first mock exam", detail: "It unlocks Targeted Practice.", href: "/chamber" };
  return { kind: "mixed" as const, title: "Mixed practice", detail: "Keep every station warm.", href: "/drill?mode=mixed" };
}

/* ============================== missions ============================== */

/**
 * Three daily missions, generated deterministically from the date and the learner's state:
 * one learning mission, one practice mission (weak topic or revision), one stretch mission
 * (accuracy, mock or focus) weighted by how close the exam is.
 */
export function generateMissions(s: LearnerState, date = dayKey()): Mission[] {
  const r = rng(hash(date + s.profile.handle));
  const out: Mission[] = [];
  const lesson = nextLesson(s);
  const snaps = topicSnapshot(s);
  const toExam = daysBetween(date, s.profile.examDate);
  const uncheckedDone = snaps.find((x) => x.lessonDone && !x.quizPassed);

  if (lesson && (!uncheckedDone || r() < 0.6)) {
    const L = LESSON_BY_TOPIC[lesson.id];
    out.push(mk("lesson", `Open ${lesson.code}`, `Complete the lesson "${lesson.title}".`, 1, 45, L?.minutes ?? 15, lesson.sector === "foundations" ? 1 : 2, `/field/${lesson.id}`, lesson.id));
  } else if (uncheckedDone) {
    out.push(mk("check", `Verify ${uncheckedDone.topic.code}`, `Pass the knowledge check for "${uncheckedDone.topic.title}".`, 1, 35, 6, 2, `/field/${uncheckedDone.topic.id}#check`, uncheckedDone.topic.id));
  } else {
    out.push(mk("mixed", "Survey sweep", "Answer 10 mixed questions.", 10, 40, 15, 2, "/drill?mode=mixed"));
  }

  const due = dueCards(s.srs).length;
  const practised = snaps.filter((x) => x.attempts >= 3).sort((a, b) => a.mastery - b.mastery);
  if (due >= 4) {
    out.push(mk("revision", "Hold the signal", `Review ${Math.min(due, 8)} due revision cards.`, Math.min(due, 8), 40, 10, 2, "/recall"));
  } else if (practised[0]) {
    const t = practised[0].topic;
    out.push(mk("topic", `Reinforce ${t.code}`, `Answer 6 questions on "${t.title}", your weakest practised station.`, 6, 45, 12, 2, `/drill?topic=${t.id}`, t.id));
  } else {
    const t = lesson ?? TOPICS[0];
    out.push(mk("topic", `First readings at ${t.code}`, `Answer 5 questions on "${t.title}".`, 5, 35, 10, 1, `/drill?topic=${t.id}`, t.id));
  }

  const lessonsDone = Object.keys(s.lessons).length;
  const lastMock = s.mocks[s.mocks.length - 1];
  const mockDue = lessonsDone >= 8 && (!lastMock || daysBetween(dayKey(lastMock.submittedAt), date) >= (toExam < 30 ? 4 : 10));
  const stretch = r();
  if (mockDue) out.push(mk("mock", "Enter the Chamber", "Complete a mock examination (short or full).", 1, 80, 45, 3, "/chamber"));
  else if (stretch < 0.5) out.push(mk("accuracy", "Precision run", "Answer 8 questions today with at least 75% accuracy.", 8, 50, 15, 3, "/drill?mode=mixed"));
  else out.push(mk("focus", "Deep work", "Complete a focus session of 25 minutes or more.", 1, 35, 25, 2, "/focus"));
  return out;

  function mk(template: string, title: string, detail: string, target: number, reward: number, minutes: number, difficulty: 1 | 2 | 3, href: string, topicId?: string): Mission {
    return { id: `${date}:${template}`, template, title, detail, target, reward, minutes, difficulty, href, topicId };
  }
}

/** Live progress for a mission, derived only from recorded activity on the mission's date. */
export function missionProgress(s: LearnerState, m: Mission, date: string): number {
  const todays = s.attempts.filter((a) => dayKey(a.at) === date);
  switch (m.template) {
    case "lesson":
      return s.lessons[m.topicId!] && dayKey(s.lessons[m.topicId!].completedAt) === date ? 1 : 0;
    case "check":
      return (s.quizzes[m.topicId!] ?? []).some((q) => q.passed && dayKey(q.at) === date) ? 1 : 0;
    case "mixed":
      return todays.filter((a) => a.mode === "mixed").length;
    case "revision":
      return todays.filter((a) => a.mode === "revision").length;
    case "topic":
      return todays.filter((a) => a.topic === m.topicId && a.mode !== "mock").length;
    case "mock":
      return s.mocks.some((x) => dayKey(x.submittedAt) === date) ? 1 : 0;
    case "focus":
      return s.focus.some((f) => f.completed && f.minutes >= 25 && dayKey(f.startedAt) === date) ? 1 : 0;
    case "accuracy": {
      const n = todays.filter((a) => a.mode !== "mock");
      const acc = n.length ? n.filter((a) => a.correct).length / n.length : 0;
      return acc >= 0.75 ? Math.min(n.length, m.target) : Math.min(n.length, m.target - 1);
    }
    default:
      return 0;
  }
}

/* ============================== achievements ============================== */

export interface AchievementDef {
  id: string;
  title: string;
  detail: string;
  glyph: string; // id in the glyph set
  test: (s: LearnerState) => boolean;
  reward: number;
}

const SECTOR_IDS = ["foundations", "theory", "algorithms"] as const;

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-contact", title: "First Contact", detail: "Complete your first lesson.", glyph: "contact", reward: 20, test: (s) => Object.keys(s.lessons).length >= 1 },
  { id: "first-light", title: "First Light", detail: "Answer a question correctly.", glyph: "light", reward: 10, test: (s) => s.attempts.some((a) => a.correct) },
  { id: "pattern-hunter", title: "Pattern Hunter", detail: "Master a reasoning station (Patterns or Logic).", glyph: "pattern", reward: 80, test: (s) => topicSnapshot(s).some((x) => (x.topic.id === "patterns" || x.topic.id === "logic") && x.tier >= 4) },
  { id: "consistency-protocol", title: "Consistency Protocol", detail: "Hold a seven-day learning streak.", glyph: "protocol", reward: 100, test: (s) => streakInfo(activeDays(s.xp, s.attempts)).best >= 7 },
  { id: "precision", title: "Precision", detail: "90% accuracy across your last 30 answers.", glyph: "precision", reward: 80, test: (s) => s.attempts.length >= 30 && s.attempts.slice(-30).filter((a) => a.correct).length >= 27 },
  { id: "exam-ready", title: "Exam Ready", detail: "Complete a mock examination, answering at least half of it.", glyph: "exam", reward: 60, test: (s) => s.mocks.some((m) => Object.values(m.answers).filter((a) => a.response != null).length >= m.paper.sections.reduce((n, x) => n + x.items.length, 0) / 2) },
  { id: "calibrated", title: "Calibrated", detail: "Score 70% or more on a full mock.", glyph: "calibrated", reward: 120, test: (s) => s.mocks.some((m) => m.kind === "full" && m.score / m.max >= 0.7) },
  { id: "knowledge-explorer", title: "Knowledge Explorer", detail: "Complete every lesson in one syllabus section.", glyph: "explorer", reward: 100, test: (s) => SECTOR_IDS.some((sec) => TOPICS.filter((t) => t.sector === sec).every((t) => s.lessons[t.id])) },
  { id: "cartographer", title: "Cartographer", detail: "Complete all 32 lessons.", glyph: "cartographer", reward: 250, test: (s) => TOPICS.every((t) => s.lessons[t.id]) },
  { id: "deep-signal", title: "Deep Signal", detail: "100 correct answers.", glyph: "signal", reward: 100, test: (s) => s.attempts.filter((a) => a.correct).length >= 100 },
  { id: "recovery", title: "Recovery Burn", detail: "Fix 10 questions you previously got wrong.", glyph: "recovery", reward: 60, test: (s) => recoveredCount(s) >= 10 },
  { id: "sustained-focus", title: "Sustained Focus", detail: "Complete five focus sessions.", glyph: "focus", reward: 50, test: (s) => s.focus.filter((f) => f.completed).length >= 5 },
  { id: "velocity", title: "Velocity", detail: "Score 8 or more in a speed round.", glyph: "velocity", reward: 40, test: (s) => s.challenges.some((c) => c.kind === "speed" && c.correct >= 8) },
  { id: "archivist", title: "Archivist", detail: "Write ten notes or formula cards.", glyph: "archive", reward: 30, test: (s) => s.notes.length >= 10 },
];

function recoveredCount(s: LearnerState) {
  const wrongFirst = new Set<string>();
  const fixed = new Set<string>();
  s.attempts.forEach((a) => {
    if (!a.correct) wrongFirst.add(a.qid);
    else if (wrongFirst.has(a.qid)) fixed.add(a.qid);
  });
  return fixed.size;
}

/* ============================== unlocks (cosmetic + optional modes only) ============================== */

export const UNLOCKS = [
  { id: "visor-slit", kind: "avatar", label: "Slit visor", level: 2 },
  { id: "frame-hex", kind: "avatar", label: "Hex frame", level: 3 },
  { id: "overlay-retention", kind: "map", label: "Retention overlay on the Field", level: 4 },
  { id: "hue-amber", kind: "avatar", label: "Amber insignia", level: 5 },
  { id: "visor-array", kind: "avatar", label: "Array visor", level: 8 },
  { id: "frame-spire", kind: "avatar", label: "Spire frame", level: 10 },
  { id: "mark-orbit", kind: "avatar", label: "Orbit mark", level: 12 },
  { id: "hue-silver", kind: "avatar", label: "Silver insignia", level: 15 },
] as const;

export const isUnlocked = (s: LearnerState, id: string) => {
  const u = UNLOCKS.find((x) => x.id === id);
  if (!u) return true;
  return levelInfo(totalXp(s)).level >= u.level;
};

/* ============================== mock assembly ============================== */

/**
 * Mock structure is modelled on the publicly released 2026 Stage 1 paper: standalone problems
 * (Section A) followed by case-study sets (Section B). Point values here are practice weights
 * (A: 3 points; B: 1 to 3 by difficulty) and are not official marking.
 */
export function buildMock(kind: "full" | "short", seed: number, used: Set<string>, bank: Question[], allCases: CaseStudy[]): MockPaper {
  const r = rng(seed);
  const standalone = bank.filter((q) => !q.caseId && q.difficulty >= 2);
  const fresh = standalone.filter((q) => !used.has(q.id));
  const pool = fresh.length >= 20 ? fresh : standalone;
  const nA = kind === "full" ? 16 : 8;
  // Spread across sectors in roughly syllabus proportion.
  const want = kind === "full" ? { foundations: 9, theory: 3, algorithms: 4 } : { foundations: 4, theory: 2, algorithms: 2 };
  const pick: Question[] = [];
  (Object.keys(want) as (keyof typeof want)[]).forEach((sec) => {
    const byTopic = shuffle(pool.filter((q) => TOPIC_BY_ID[q.topic].sector === sec), r);
    const seenTopics = new Set<string>();
    for (const q of byTopic) {
      if (pick.filter((p) => TOPIC_BY_ID[p.topic].sector === sec).length >= want[sec]) break;
      if (seenTopics.has(q.topic)) continue;
      seenTopics.add(q.topic);
      pick.push(q);
    }
  });
  const A = pick.slice(0, nA);
  const caseCount = kind === "full" ? 3 : 1;
  const cases = shuffle(allCases, r).slice(0, caseCount);
  return {
    id: `mock_${seed.toString(36)}`,
    kind,
    seed,
    durationMin: kind === "full" ? 120 : 45,
    sections: [
      { id: "A", title: "Section A: Standalone problems", items: A.map((q) => ({ qid: q.id, points: 3 })) },
      ...cases.map((c, i) => ({
        id: `B${i + 1}`,
        title: `Section B${i + 1}: ${c.title}`,
        caseId: c.id,
        items: bank.filter((q) => q.caseId === c.id).map((q) => ({ qid: q.id, points: q.difficulty })),
      })),
    ],
  };
}

/* ============================== study planner ============================== */

/**
 * Generates a day-by-day plan from today to the exam date: lessons in prerequisite order paced by
 * daily minutes, drill sessions after each lesson, revision every third day and mocks weekly
 * during the final month. Returns only events; the caller replaces previous auto events.
 */
export function planStudy(s: LearnerState, from = dayKey()) {
  const exam = s.profile.examDate;
  const days = Math.max(1, daysBetween(from, exam));
  const remaining = topoOrder().filter((t) => !s.lessons[t]);
  const budget = s.profile.dailyMinutes;
  const events: { date: string; type: "lesson" | "practice" | "revision" | "mock"; title: string; topicId?: string; minutes: number }[] = [];
  let li = 0;
  for (let d = 0; d < days; d++) {
    const date = addDays(from, d);
    let left = budget;
    const toExam = days - d;
    if (toExam <= 28 && toExam % 7 === 0) {
      events.push({ date, type: "mock", title: "Full mock examination", minutes: 120 });
      continue;
    }
    if (d % 3 === 2) {
      events.push({ date, type: "revision", title: "Revision: due cards and weak stations", minutes: Math.min(20, left) });
      left -= 20;
    }
    while (left >= 15 && li < remaining.length) {
      const t = TOPIC_BY_ID[remaining[li]];
      const mins = LESSON_BY_TOPIC[t.id]?.minutes ?? 15;
      events.push({ date, type: "lesson", title: `Lesson ${t.code}: ${t.title}`, topicId: t.id, minutes: mins });
      left -= mins;
      if (left >= 10) {
        events.push({ date, type: "practice", title: `Drill ${t.code}`, topicId: t.id, minutes: 10 });
        left -= 10;
      }
      li++;
    }
    if (li >= remaining.length && left >= 15 && d % 3 !== 2) events.push({ date, type: "practice", title: "Mixed practice", minutes: Math.min(30, left) });
  }
  return events;
}

export function topoOrder(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const visit = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    TOPIC_BY_ID[id].prereqs.forEach(visit);
    out.push(id);
  };
  TOPICS.forEach((t) => visit(t.id));
  return out;
}
