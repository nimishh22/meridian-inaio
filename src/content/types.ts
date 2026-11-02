export type SectorId = "foundations" | "theory" | "algorithms";

export interface Topic {
  id: string;
  code: string; // station code, e.g. F-03
  title: string;
  sector: SectorId;
  group: string; // official syllabus group heading
  subtopics: string[]; // official syllabus bullet(s) this station covers
  prereqs: string[]; // topic ids
  blurb: string;
  /** polar placement on the field map: angle in degrees, radius 0..1 */
  pos: { a: number; r: number };
}

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "math"; tex: string }
  | { kind: "callout"; title: string; text: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "demo"; demo: DemoId; caption?: string };

export type DemoId =
  | "quadratic"
  | "bayes"
  | "confusion"
  | "roc"
  | "knn"
  | "kmeans"
  | "regression"
  | "base"
  | "series"
  | "pagerank"
  | "gradient"
  | "matrix";

export interface WorkedExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface Lesson {
  topicId: string;
  minutes: number;
  objectives: string[];
  sections: { title: string; blocks: Block[] }[];
  examples: WorkedExample[];
  formulas: { name: string; tex: string }[];
  mistakes: string[];
  /** ids of questions used in the knowledge check */
  check: string[];
}

export type QuestionType = "mcq" | "numeric" | "multi";

export type Origin =
  | "original-supplementary" // written for this platform; never presented as a past paper question
  | "authentic-licensed"; // reproduced from an existing source under a compatible licence

export type Verification = "computed" | "peer-checked" | "self-checked" | "unverified";

export interface Provenance {
  origin: Origin;
  author: string;
  created: string; // ISO date
  sourceTitle?: string;
  sourceUrl?: string;
  licence?: string;
  notes?: string;
}

export interface Question {
  id: string;
  topic: string;
  subtopic: string;
  difficulty: 1 | 2 | 3;
  type: QuestionType;
  prompt: string;
  options?: string[];
  /** mcq: option index; multi: sorted option indices; numeric: value */
  answer: number | number[];
  tolerance?: number;
  explanation: string;
  hint: string;
  verification: Verification;
  provenance: Provenance;
  /** optional shared context id (case-study block in mocks) */
  caseId?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  topic: string;
  context: string;
}

export interface ExternalResource {
  id: string;
  title: string;
  kind: "official-paper" | "official-syllabus" | "official-site";
  url: string;
  publisher: string;
  retrieved: string;
  licence: string;
  notes: string;
}
