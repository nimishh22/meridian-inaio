import { FOUNDATION_QUESTIONS } from "./questions/foundations";
import { ALGO_QUESTIONS, CASE_QUESTIONS, CASES, THEORY_QUESTIONS } from "./questions/ml";
import { LESSONS } from "./lessons";
import type { CaseStudy, Question } from "./types";

/** Case study whose questions are free (used by the free short mock). */
export const FREE_CASE_ID = "case-clinic";

export function buildFreeBank(): { questions: Question[]; cases: CaseStudy[] } {
  const checkIds = new Set(LESSONS.flatMap((l) => l.check));
  const all = [...FOUNDATION_QUESTIONS, ...THEORY_QUESTIONS, ...ALGO_QUESTIONS, ...CASE_QUESTIONS];
  return {
    questions: all.filter((q) => checkIds.has(q.id) || q.caseId === FREE_CASE_ID),
    cases: CASES.filter((c) => c.id === FREE_CASE_ID),
  };
}
