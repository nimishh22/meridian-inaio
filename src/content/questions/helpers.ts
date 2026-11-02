import type { Provenance, Question, Verification } from "../types";

/**
 * Every question in this bank is ORIGINAL SUPPLEMENTARY PRACTICE written for this platform.
 * None are reproduced from past INAIO papers (the 2026 Stage 1 paper is public but carries
 * no reuse licence, so it is linked as an external resource instead of copied).
 * Provenance is stored on every record and surfaced only in the audit view (/audit).
 */
export const ORIGINAL: Provenance = {
  origin: "original-supplementary",
  author: "Meridian content set v1 (AI-assisted authoring, answers recomputed in tests)",
  created: "2026-11-02",
  licence: "Project content, same licence as this repository",
  notes: "Written against the official INAIO Stage 1 syllabus bullet named in `subtopic`.",
};

type Common = {
  hint: string;
  explanation: string;
  verification?: Verification;
  caseId?: string;
  note?: string;
};

export function mcq(
  id: string,
  topic: string,
  subtopic: string,
  difficulty: 1 | 2 | 3,
  prompt: string,
  options: string[],
  answer: number,
  c: Common,
): Question {
  return {
    id,
    topic,
    subtopic,
    difficulty,
    type: "mcq",
    prompt,
    options,
    answer,
    hint: c.hint,
    explanation: c.explanation,
    verification: c.verification ?? "self-checked",
    caseId: c.caseId,
    provenance: c.note ? { ...ORIGINAL, notes: c.note } : ORIGINAL,
  };
}

export function num(
  id: string,
  topic: string,
  subtopic: string,
  difficulty: 1 | 2 | 3,
  prompt: string,
  answer: number,
  tolerance: number,
  c: Common,
): Question {
  return {
    id,
    topic,
    subtopic,
    difficulty,
    type: "numeric",
    prompt,
    answer,
    tolerance,
    hint: c.hint,
    explanation: c.explanation,
    verification: c.verification ?? "computed",
    caseId: c.caseId,
    provenance: c.note ? { ...ORIGINAL, notes: c.note } : ORIGINAL,
  };
}

export function multi(
  id: string,
  topic: string,
  subtopic: string,
  difficulty: 1 | 2 | 3,
  prompt: string,
  options: string[],
  answer: number[],
  c: Common,
): Question {
  return {
    id,
    topic,
    subtopic,
    difficulty,
    type: "multi",
    prompt,
    options,
    answer: [...answer].sort((a, b) => a - b),
    hint: c.hint,
    explanation: c.explanation,
    verification: c.verification ?? "self-checked",
    caseId: c.caseId,
    provenance: c.note ? { ...ORIGINAL, notes: c.note } : ORIGINAL,
  };
}
