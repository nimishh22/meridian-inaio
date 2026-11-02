import type { ExternalResource } from "./types";

/**
 * Authentic official materials. These are LINKED, never reproduced: the 2026 paper is
 * publicly available but no reuse licence is stated, so the platform does not copy its items.
 */
export const REFERENCES: ExternalResource[] = [
  {
    id: "ref-site",
    title: "INAIO official website",
    kind: "official-site",
    url: "https://inaio.in",
    publisher: "Indian National AI Olympiad (ACM India)",
    retrieved: "2026-11-02",
    licence: "Linked only",
    notes: "Lists the 2027 Stage 1 date (13 Dec 2026, 10:00 to 12:00), in-person, no AI assistants.",
  },
  {
    id: "ref-syllabus",
    title: "Stage 1 and Stage 2 syllabus document",
    kind: "official-syllabus",
    url: "https://docs.google.com/document/d/12W5EHzt_qJc4kUHApT9UW3feAX25yIHaMezlC2dJX1E/edit",
    publisher: "INAIO",
    retrieved: "2026-11-02",
    licence: "Linked only. Topic list mirrored as the platform's structure.",
    notes: "Only the Stage 1 section is used by this platform.",
  },
  {
    id: "ref-2026-stage1",
    title: "INAIO 2026 Stage 1 test paper (18 Jan 2026)",
    kind: "official-paper",
    url: "https://drive.google.com/file/d/1PeQb3nTJOTzmBRUoJt_qVgsoizCS_Acu/view",
    publisher: "INAIO",
    retrieved: "2026-11-02",
    licence: "No reuse licence stated. Not reproduced.",
    notes:
      "Authentic past paper. Sections A1-A2 (standalone 3-point problems, six options) and B1-B4 (case studies, 1 to 4 points per part). Attempt it on paper under timed conditions, then log your score in the Chamber.",
  },
];
