import { describe, expect, it } from "vitest";
import { mockXp, grade, levelInfo, parseNumeric, questionXp, schedule, streakInfo, xpForLevel, topicMastery, tierOf } from "@/lib/engine/core";
import { buildMock, generateMissions, missionProgress, planStudy, targetedSet, weaknessModel, ACHIEVEMENTS, topoOrder } from "@/lib/engine/analysis";
import { CASES, QUESTIONS, QUESTION_BY_ID } from "@/content/questions";
import { freshState } from "@/lib/store";
import { addDays, dayKey } from "@/lib/engine/util";
import { LearnerStateSchema } from "@/lib/schema";
import type { Attempt } from "@/lib/types";

const att = (qid: string, correct: boolean, at: string, mode: Attempt["mode"] = "topic"): Attempt => ({
  id: Math.random().toString(36), qid, topic: QUESTION_BY_ID[qid].topic, at, correct, ms: 30000, mode, response: null,
});

describe("grading", () => {
  it("handles mcq, numeric tolerance and multi", () => {
    expect(grade(QUESTION_BY_ID["pat-01"], 1)).toBe(true);
    expect(grade(QUESTION_BY_ID["pat-01"], 0)).toBe(false);
    expect(grade(QUESTION_BY_ID["bayes-01"], 0.092)).toBe(true);
    expect(grade(QUESTION_BY_ID["bayes-01"], 0.2)).toBe(false);
    expect(grade(QUESTION_BY_ID["prob-07"], [2, 0, 1])).toBe(true);
    expect(grade(QUESTION_BY_ID["prob-07"], [0, 1])).toBe(false);
    expect(grade(QUESTION_BY_ID["pat-01"], null)).toBe(false);
  });
  it("parses fractions, decimals and percentages", () => {
    expect(parseNumeric("5/14")).toBeCloseTo(5 / 14);
    expect(parseNumeric(" 1,080 ")).toBe(1080);
    expect(parseNumeric("9%", true)).toBeCloseTo(0.09);
    expect(parseNumeric("abc")).toBeNull();
    expect(parseNumeric("1/0")).toBeNull();
  });
});

describe("levels", () => {
  it("thresholds are increasing and consistent", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(99).level).toBe(1);
    expect(levelInfo(100).level).toBe(2);
    expect(levelInfo(1000).level).toBe(5);
    expect(levelInfo(1000).rank.name).toBe("Observer");
  });
});

describe("xp economy resists grinding", () => {
  it("awards only first correct, then only due revisions", () => {
    const s = freshState();
    const q = QUESTION_BY_ID["pat-03"];
    expect(questionXp(s, q, true)?.amount).toBe(10);
    expect(questionXp(s, q, false)).toBeNull();
    s.attempts.push(att("pat-03", true, new Date().toISOString()));
    s.srs["pat-03"] = schedule(undefined, true, 1000);
    expect(questionXp(s, q, true)).toBeNull();
    s.srs["pat-03"] = { ...s.srs["pat-03"], due: new Date(Date.now() - 1000).toISOString() };
    expect(questionXp(s, q, true)?.kind).toBe("revision");
  });
});

describe("mock xp", () => {
  it("pays nothing for blank or half-hearted papers and once per day", () => {
    expect(mockXp(0, 0)).toBe(0);
    expect(mockXp(80, 0.4)).toBe(0);
    expect(mockXp(50, 1)).toBe(220);
    expect(mockXp(50, 1, true)).toBe(0);
  });
});

describe("spaced repetition", () => {
  it("grows intervals on success and resets on failure", () => {
    const now = new Date("2026-11-01T10:00:00");
    let c = schedule(undefined, true, 1000, now);
    expect(c.interval).toBe(1);
    c = schedule(c, true, 1000, now);
    expect(c.interval).toBe(3);
    c = schedule(c, true, 1000, now);
    expect(c.interval).toBeGreaterThan(3);
    c = schedule(c, false, 1000, now);
    expect(c.interval).toBe(0);
    expect(c.lapses).toBe(1);
  });
});

describe("streaks", () => {
  const today = "2026-11-10";
  it("counts consecutive days and tolerates today being inactive", () => {
    const days = new Set([addDays(today, -1), addDays(today, -2), addDays(today, -3)]);
    const s = streakInfo(days, today);
    expect(s.current).toBe(3);
    expect(s.atRisk).toBe(true);
  });
  it("bridges a single missed day with a grace day but not two", () => {
    const one = new Set([today, addDays(today, -1), addDays(today, -3), addDays(today, -4)]);
    expect(streakInfo(one, today).current).toBe(4);
    const two = new Set([today, addDays(today, -1), addDays(today, -4)]);
    expect(streakInfo(two, today).current).toBe(2);
  });
  it("returns zero when the last activity is old", () => {
    expect(streakInfo(new Set([addDays(today, -5)]), today).current).toBe(0);
  });
});

describe("mastery", () => {
  it("rises with correct evidence and needs volume for the top tier", () => {
    const now = Date.now();
    const list = Array.from({ length: 10 }, (_, i) => att("pat-0" + ((i % 6) + 1), true, new Date(now - i * 60000).toISOString()));
    const m = topicMastery(list, "patterns", () => 2, true, now);
    expect(m.mastery).toBeGreaterThan(0.85);
    expect(tierOf(m.mastery, m.attempts, true)).toBe(4);
    const few = topicMastery(list.slice(0, 2), "patterns", () => 2, false, now);
    expect(tierOf(few.mastery, few.attempts, false)).toBeLessThan(3);
  });
});

describe("missions", () => {
  it("are deterministic per day and carry rewards, duration and difficulty", () => {
    const s = freshState();
    const a = generateMissions(s, "2026-11-05");
    const b = generateMissions(s, "2026-11-05");
    expect(a).toEqual(b);
    expect(a).toHaveLength(3);
    a.forEach((m) => {
      expect(m.reward).toBeGreaterThan(0);
      expect(m.minutes).toBeGreaterThan(0);
      expect([1, 2, 3]).toContain(m.difficulty);
    });
  });
  it("tracks lesson mission progress from real activity", () => {
    const s = freshState();
    const [m] = generateMissions(s, dayKey());
    expect(missionProgress(s, m, dayKey())).toBe(0);
    s.lessons[m.topicId!] = { completedAt: new Date().toISOString() };
    expect(missionProgress(s, m, dayKey())).toBe(1);
  });
});

describe("mock exam", () => {
  it("builds a full paper with standalone and case sections, no duplicates", () => {
    const p = buildMock("full", 42, new Set(), QUESTIONS, CASES);
    expect(p.durationMin).toBe(120);
    expect(p.sections[0].items).toHaveLength(16);
    expect(p.sections.length).toBe(4);
    const ids = p.sections.flatMap((s) => s.items.map((i) => i.qid));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("targeted practice", () => {
  it("prioritises topics missed in mocks and explains the score", () => {
    const s = freshState();
    const now = new Date().toISOString();
    ["bayes-01", "bayes-02", "bayes-03"].forEach((q) => s.attempts.push(att(q, false, now, "mock")));
    ["pat-01", "pat-02"].forEach((q) => s.attempts.push(att(q, true, now, "mock")));
    s.mocks.push({} as never);
    const w = weaknessModel(s, QUESTIONS);
    expect(w[0].topicId).toBe("bayes");
    expect(w[0].parts.reduce((a, p) => a + p.weight, 0)).toBeCloseTo(1);
    const set = targetedSet(s, QUESTIONS, 12, 7);
    expect(set.length).toBeGreaterThan(0);
    expect(set[0].topic).toBe("bayes");
  });
});

describe("planner", () => {
  it("schedules every remaining lesson before the exam in prerequisite order", () => {
    const s = freshState();
    s.profile.examDate = addDays(dayKey(), 40);
    const plan = planStudy(s);
    const lessons = plan.filter((e) => e.type === "lesson").map((e) => e.topicId);
    expect(lessons).toHaveLength(32);
    const order = topoOrder();
    expect(lessons).toEqual(order);
    expect(plan.some((e) => e.type === "revision")).toBe(true);
  });
});

describe("achievements and schema", () => {
  it("unlocks first contact after a lesson", () => {
    const s = freshState();
    expect(ACHIEVEMENTS.find((a) => a.id === "first-contact")!.test(s)).toBe(false);
    s.lessons.patterns = { completedAt: new Date().toISOString() };
    expect(ACHIEVEMENTS.find((a) => a.id === "first-contact")!.test(s)).toBe(true);
  });
  it("fresh state validates against the persistence schema", () => {
    expect(LearnerStateSchema.safeParse(freshState()).success).toBe(true);
  });
});
