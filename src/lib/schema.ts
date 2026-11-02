import { z } from "zod";

const iso = z.string().min(10).max(40);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const response = z.union([z.number(), z.array(z.number()), z.null()]);

export const ProfileSchema = z.object({
  handle: z.string().trim().min(2).max(24).regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, dot, dash and underscore only"),
  avatar: z.object({ frame: z.string().max(24), visor: z.string().max(24), hue: z.string().max(24), mark: z.string().max(24) }),
  createdAt: iso,
  examDate: day,
  dailyMinutes: z.number().int().min(10).max(300),
  weeklyDaysTarget: z.number().int().min(1).max(7),
  theme: z.enum(["night", "day"]),
  motion: z.enum(["system", "full", "reduced"]),
  cursor: z.boolean(),
  smoothScroll: z.boolean(),
  leaderboardOptIn: z.boolean(),
  onboarded: z.boolean(),
});

const MockAnswer = z.object({ response, flagged: z.boolean(), ms: z.number(), visited: z.boolean() });
const MockPaper = z.object({
  id: z.string(),
  kind: z.enum(["full", "short"]),
  seed: z.number(),
  durationMin: z.number(),
  sections: z.array(z.object({ id: z.string(), title: z.string(), caseId: z.string().optional(), items: z.array(z.object({ qid: z.string(), points: z.number() })) })),
});

export const LearnerStateSchema = z.object({
  version: z.literal(1),
  updatedAt: iso,
  profile: ProfileSchema,
  xp: z.array(z.object({ id: z.string(), at: iso, amount: z.number().int().min(0).max(5000), kind: z.string(), ref: z.string().optional(), label: z.string() })),
  attempts: z.array(
    z.object({ id: z.string(), qid: z.string(), topic: z.string(), at: iso, correct: z.boolean(), ms: z.number().min(0), mode: z.string(), response, usedHint: z.boolean().optional() }),
  ),
  lessons: z.record(z.string(), z.object({ completedAt: iso })),
  quizzes: z.record(z.string(), z.array(z.object({ at: iso, score: z.number(), total: z.number(), passed: z.boolean() }))),
  mocks: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(["full", "short"]),
      startedAt: iso,
      submittedAt: iso,
      auto: z.boolean(),
      durationMin: z.number(),
      usedSec: z.number(),
      score: z.number(),
      max: z.number(),
      paper: MockPaper,
      answers: z.record(z.string(), MockAnswer),
      correct: z.record(z.string(), z.boolean()),
    }),
  ),
  activeMock: z.object({ paper: MockPaper, startedAt: iso, answers: z.record(z.string(), MockAnswer), current: z.string() }).nullable(),
  srs: z.record(z.string(), z.object({ ease: z.number(), interval: z.number(), reps: z.number(), lapses: z.number(), due: iso, last: iso })),
  bookmarks: z.object({ questions: z.array(z.string()), lessons: z.array(z.string()) }),
  notes: z.array(
    z.object({ id: z.string(), kind: z.enum(["note", "formula"]), title: z.string().max(200), body: z.string().max(20000), topicId: z.string().optional(), createdAt: iso, updatedAt: iso }),
  ),
  events: z.array(
    z.object({
      id: z.string(),
      date: day,
      type: z.enum(["lesson", "practice", "mock", "revision", "mission", "custom"]),
      title: z.string().max(200),
      topicId: z.string().optional(),
      minutes: z.number().min(0).max(600),
      done: z.boolean(),
      source: z.enum(["manual", "auto"]),
    }),
  ),
  missions: z
    .object({
      date: day,
      list: z.array(
        z.object({
          id: z.string(),
          template: z.string(),
          title: z.string(),
          detail: z.string(),
          target: z.number(),
          reward: z.number(),
          minutes: z.number(),
          difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
          topicId: z.string().optional(),
          href: z.string(),
          claimedAt: z.string().optional(),
        }),
      ),
    })
    .nullable(),
  achievements: z.record(z.string(), z.string()),
  focus: z.array(z.object({ id: z.string(), startedAt: iso, minutes: z.number(), objective: z.string().max(300), completed: z.boolean(), questions: z.number() })),
  challenges: z.array(
    z.object({ id: z.string(), kind: z.enum(["speed", "accuracy", "mixed", "mastery", "gauntlet"]), topicId: z.string().optional(), at: iso, correct: z.number(), total: z.number(), seconds: z.number() }),
  ),
  external: z.array(z.object({ id: z.string(), refId: z.string(), at: iso, score: z.number(), max: z.number(), note: z.string().max(500) })),
  masteryTiers: z.record(z.string(), z.number()),
  streakRewards: z.array(z.number()),
});

export const NoteFormSchema = z.object({
  title: z.string().trim().min(1, "Give it a title").max(200),
  body: z.string().max(20000),
  kind: z.enum(["note", "formula"]),
  topicId: z.string().optional(),
});

export const EventFormSchema = z.object({
  title: z.string().trim().min(1, "Name the session").max(200),
  date: day,
  type: z.enum(["lesson", "practice", "mock", "revision", "mission", "custom"]),
  minutes: z.coerce.number().int().min(5).max(600),
  topicId: z.string().optional(),
});

export const AuthFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters").max(72),
});
