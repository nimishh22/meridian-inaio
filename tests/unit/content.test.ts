import { describe, expect, it } from "vitest";
import { QUESTIONS, QUESTION_BY_ID, CASES } from "@/content/questions";
import { LESSONS, LESSON_BY_TOPIC } from "@/content/lessons";
import { TOPICS, TOPIC_BY_ID } from "@/content/syllabus";

describe("syllabus coverage", () => {
  it("has 32 Stage 1 stations with unique ids and valid prerequisites", () => {
    expect(TOPICS).toHaveLength(32);
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(32);
    TOPICS.forEach((t) => t.prereqs.forEach((p) => expect(TOPIC_BY_ID[p], `${t.id} -> ${p}`).toBeDefined()));
  });
  it("every station has a complete lesson", () => {
    TOPICS.forEach((t) => {
      const l = LESSON_BY_TOPIC[t.id];
      expect(l, t.id).toBeDefined();
      expect(l.objectives.length).toBeGreaterThanOrEqual(3);
      expect(l.sections.length).toBeGreaterThanOrEqual(1);
      expect(l.examples.length).toBeGreaterThanOrEqual(1);
      expect(l.formulas.length).toBeGreaterThanOrEqual(1);
      expect(l.mistakes.length).toBeGreaterThanOrEqual(3);
      expect(l.check.length).toBe(3);
      l.check.forEach((id) => {
        expect(QUESTION_BY_ID[id], `${t.id} check ${id}`).toBeDefined();
        expect(QUESTION_BY_ID[id].topic).toBe(t.id);
      });
    });
    expect(LESSONS).toHaveLength(32);
  });
  it("every station has at least 5 practice questions", () => {
    TOPICS.forEach((t) => expect(QUESTIONS.filter((q) => q.topic === t.id && !q.caseId).length, t.id).toBeGreaterThanOrEqual(5));
  });
});

describe("question bank integrity", () => {
  it("ids are unique", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });
  it("answers are well-formed for their type", () => {
    QUESTIONS.forEach((q) => {
      expect(q.explanation.length, q.id).toBeGreaterThan(10);
      expect(q.hint.length, q.id).toBeGreaterThan(3);
      if (q.type === "mcq") {
        expect(q.options!.length).toBeGreaterThanOrEqual(3);
        expect(typeof q.answer).toBe("number");
        expect(q.answer as number).toBeLessThan(q.options!.length);
        expect(new Set(q.options).size, `${q.id} duplicate options`).toBe(q.options!.length);
      } else if (q.type === "multi") {
        (q.answer as number[]).forEach((i) => expect(i).toBeLessThan(q.options!.length));
      } else {
        expect(typeof q.answer).toBe("number");
        expect(q.tolerance).toBeGreaterThanOrEqual(0);
      }
    });
  });
  it("every question carries provenance and is marked original (no fabricated past-paper claims)", () => {
    QUESTIONS.forEach((q) => {
      expect(q.provenance.origin).toBe("original-supplementary");
      expect(q.provenance.author.length).toBeGreaterThan(0);
      expect(q.verification).not.toBe("unverified");
    });
  });
  it("case questions reference existing cases", () => {
    const ids = new Set(CASES.map((c) => c.id));
    QUESTIONS.filter((q) => q.caseId).forEach((q) => expect(ids.has(q.caseId!)).toBe(true));
  });
});

/** Independent recomputation of numeric answers that involve real arithmetic. */
describe("numeric answers recomputed", () => {
  const near = (id: string, v: number) => {
    const q = QUESTION_BY_ID[id];
    expect(Math.abs(v - (q.answer as number)), `${id}: expected ${v}, stored ${q.answer}`).toBeLessThanOrEqual((q.tolerance ?? 0) + 1e-9);
  };
  const log2 = Math.log2;
  it("probability and bayes", () => {
    near("bayes-01", (0.01 * 0.9) / (0.01 * 0.9 + 0.99 * 0.09));
    near("bayes-03", (0.4 * 0.05) / (0.6 * 0.02 + 0.4 * 0.05));
    near("bayes-05", (0.3 * 0.6) / (0.3 * 0.6 + 0.7 * 0.05));
    near("prob-02", 1 - 1 / 8);
    near("prob-05", 0.1 / 0.4);
  });
  it("series and algebra", () => {
    let s = 0;
    for (let k = 1; k <= 99; k++) s += 1 / (k * (k + 1));
    near("ser-05", s);
    near("ser-03", [0, 1, 2, 3, 4, 5, 6, 7].reduce((a, i) => a + 3 * 2 ** i, 0));
    near("ser-06", Array.from({ length: 10 }, (_, i) => (i + 1) ** 2).reduce((a, b) => a + b, 0));
    near("poly-04", 8 - 8 + 8 - 5);
    let min = Infinity;
    for (let x = 0.01; x < 10; x += 0.001) min = Math.min(min, 2 * x + 8 / x ** 2);
    expect(Math.abs(min - 6)).toBeLessThan(1e-3);
  });
  it("statistics and metrics", () => {
    const v = [2, 4, 4, 4, 5, 5, 7, 9];
    const m = v.reduce((a, b) => a + b) / v.length;
    near("desc-03", v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
    near("rm-02", Math.sqrt((1 + 0 + 4) / 3));
    near("rm-05", Math.sqrt((4 + 36) / 5));
    near("cm-04", (2 * 0.8 * (2 / 3)) / (0.8 + 2 / 3));
    near("case-clinic-4", 80 / 130);
    near("dt-04", 1 - -(0.75 * log2(0.75) + 0.25 * log2(0.25)));
    near("nb-02", 0.04 / (0.04 + 0.018));
    near("case-inbox-3", (0.4 * 0.5 * 0.1) / (0.4 * 0.5 * 0.1 + 0.6 * 0.1 * 0.5));
    near("pr-05", 0.05 + 0.85 * (1 / 3 + 1 / 6));
  });
  it("programs trace correctly", () => {
    let n = 100, c = 0;
    while (n > 1) { n = Math.floor(n / 2); c++; }
    near("prog-06", c);
    let a = 0, b = 1;
    for (let k = 1; k <= 6; k++) { const t = a + b; a = b; b = t; }
    near("prog-05", a);
  });
  it("case study regression", () => {
    const xs = [10, 20, 30, 40], ys = [3, 5, 6, 10];
    const mx = 25, my = 6;
    const mm = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    const bb = my - mm * mx;
    near("case-rain-1", mm);
    near("case-rain-2", bb);
    near("case-rain-4", xs.reduce((s, x, i) => s + Math.abs(mm * x + bb - ys[i]), 0) / 4);
  });
});
