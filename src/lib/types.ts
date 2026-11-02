export type PracticeMode = "lesson-check" | "topic" | "mixed" | "revision" | "targeted" | "challenge" | "mock";

export interface AvatarConfig {
  frame: string; // silhouette id
  visor: string; // visor id
  hue: string; // accent token key
  mark: string; // insignia id
}

export interface Profile {
  handle: string;
  avatar: AvatarConfig;
  createdAt: string;
  examDate: string; // YYYY-MM-DD
  dailyMinutes: number;
  weeklyDaysTarget: number;
  theme: "night" | "day";
  motion: "system" | "full" | "reduced";
  cursor: boolean;
  smoothScroll: boolean;
  leaderboardOptIn: boolean;
  onboarded: boolean;
}

export type XpKind =
  | "lesson"
  | "check"
  | "question"
  | "revision"
  | "mock"
  | "mission"
  | "streak"
  | "mastery"
  | "focus"
  | "challenge"
  | "achievement";

export interface XpEvent {
  id: string;
  at: string; // ISO
  amount: number;
  kind: XpKind;
  ref?: string;
  label: string;
}

export interface Attempt {
  id: string;
  qid: string;
  topic: string;
  at: string;
  correct: boolean;
  ms: number;
  mode: PracticeMode;
  response: number | number[] | null;
  usedHint?: boolean;
}

export interface SrsCard {
  ease: number;
  interval: number; // days
  reps: number;
  lapses: number;
  due: string; // ISO
  last: string;
}

export interface QuizRecord {
  at: string;
  score: number;
  total: number;
  passed: boolean;
}

export interface MockAnswer {
  response: number | number[] | null;
  flagged: boolean;
  ms: number;
  visited: boolean;
}

export interface MockPaper {
  id: string;
  kind: "full" | "short";
  seed: number;
  durationMin: number;
  sections: { id: string; title: string; caseId?: string; items: { qid: string; points: number }[] }[];
}

export interface ActiveMock {
  paper: MockPaper;
  startedAt: string;
  answers: Record<string, MockAnswer>;
  current: string;
}

export interface MockResult {
  id: string;
  kind: "full" | "short";
  startedAt: string;
  submittedAt: string;
  auto: boolean;
  durationMin: number;
  usedSec: number;
  score: number;
  max: number;
  paper: MockPaper;
  answers: Record<string, MockAnswer>;
  correct: Record<string, boolean>;
}

export interface Note {
  id: string;
  kind: "note" | "formula";
  title: string;
  body: string;
  topicId?: string;
  createdAt: string;
  updatedAt: string;
}

export type EventType = "lesson" | "practice" | "mock" | "revision" | "mission" | "custom";

export interface CalEvent {
  id: string;
  date: string; // YYYY-MM-DD
  type: EventType;
  title: string;
  topicId?: string;
  minutes: number;
  done: boolean;
  source: "manual" | "auto";
}

export interface Mission {
  id: string;
  template: string;
  title: string;
  detail: string;
  target: number;
  reward: number;
  minutes: number;
  difficulty: 1 | 2 | 3;
  topicId?: string;
  href: string;
  claimedAt?: string;
}

export interface FocusSession {
  id: string;
  startedAt: string;
  minutes: number;
  objective: string;
  completed: boolean;
  questions: number;
}

export interface ChallengeRun {
  id: string;
  kind: "speed" | "accuracy" | "mixed" | "mastery" | "gauntlet";
  topicId?: string;
  at: string;
  correct: number;
  total: number;
  seconds: number;
}

export interface ExternalScore {
  id: string;
  refId: string;
  at: string;
  score: number;
  max: number;
  note: string;
}

export interface LearnerState {
  version: 1;
  updatedAt: string;
  profile: Profile;
  xp: XpEvent[];
  attempts: Attempt[];
  lessons: Record<string, { completedAt: string }>;
  quizzes: Record<string, QuizRecord[]>;
  mocks: MockResult[];
  activeMock: ActiveMock | null;
  srs: Record<string, SrsCard>;
  bookmarks: { questions: string[]; lessons: string[] };
  notes: Note[];
  events: CalEvent[];
  missions: { date: string; list: Mission[] } | null;
  achievements: Record<string, string>;
  focus: FocusSession[];
  challenges: ChallengeRun[];
  external: ExternalScore[];
  masteryTiers: Record<string, number>; // highest tier index reached (for one-time rewards)
  streakRewards: number[]; // milestones already rewarded
}
