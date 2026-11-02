import type { Question } from "../types";
import { FOUNDATION_QUESTIONS } from "./foundations";
import { ALGO_QUESTIONS, CASE_QUESTIONS, CASES, THEORY_QUESTIONS } from "./ml";

export { CASES };
export const QUESTIONS: Question[] = [...FOUNDATION_QUESTIONS, ...THEORY_QUESTIONS, ...ALGO_QUESTIONS, ...CASE_QUESTIONS];
export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
export const CASE_BY_ID = Object.fromEntries(CASES.map((c) => [c.id, c]));
export const questionsFor = (topic: string) => QUESTIONS.filter((q) => q.topic === topic && !q.caseId);
