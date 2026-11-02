"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { del, get, set } from "idb-keyval";
import { QUESTION_BY_ID } from "@/content/questions";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { EXAM_FACTS } from "@/content/syllabus";
import type {
  ActiveMock,
  Attempt,
  CalEvent,
  ChallengeRun,
  FocusSession,
  LearnerState,
  Mission,
  MockResult,
  Note,
  PracticeMode,
  Profile,
  XpEvent,
  XpKind,
} from "./types";
import { activeDays, grade, levelInfo, mockXp, questionXp, schedule, streakInfo, totalXp, XP_RULES } from "./engine/core";
import { ACHIEVEMENTS, buildMock, generateMissions, missionProgress, planStudy, topicSnapshot } from "./engine/analysis";
import { dayKey, uid } from "./engine/util";
import { LearnerStateSchema } from "./schema";

/* ---------------------------------------------------------------------------------------------- */

export const STORAGE_KEY = "meridian.learner.v1";

const idbStorage: StateStorage = {
  getItem: async (name) => {
    try {
      return (await get(name)) ?? null;
    } catch {
      return typeof localStorage !== "undefined" ? localStorage.getItem(name) : null;
    }
  },
  setItem: async (name, value) => {
    try {
      await set(name, value);
    } catch {
      try {
        localStorage.setItem(name, value);
      } catch {
        /* storage unavailable; state lives in memory for this session */
      }
    }
  },
  removeItem: async (name) => {
    try {
      await del(name);
    } catch {
      /* noop */
    }
  },
};

export function freshState(): LearnerState {
  const now = new Date().toISOString();
  return {
    version: 1,
    updatedAt: now,
    profile: {
      handle: "operator",
      avatar: { frame: "round", visor: "band", hue: "teal", mark: "none" },
      createdAt: now,
      examDate: EXAM_FACTS.stage1Date,
      dailyMinutes: 45,
      weeklyDaysTarget: 5,
      theme: "night",
      motion: "system",
      cursor: true,
      smoothScroll: true,
      leaderboardOptIn: false,
      onboarded: false,
    },
    xp: [],
    attempts: [],
    lessons: {},
    quizzes: {},
    mocks: [],
    activeMock: null,
    srs: {},
    bookmarks: { questions: [], lessons: [] },
    notes: [],
    events: [],
    missions: null,
    achievements: {},
    focus: [],
    challenges: [],
    external: [],
    masteryTiers: {},
    streakRewards: [],
  };
}

/* ------------------------------------- celebrations (UI only) ------------------------------------- */

export type Celebration =
  | { id: string; type: "xp"; amount: number; label: string }
  | { id: string; type: "level"; level: number; rank: string }
  | { id: string; type: "achievement"; achId: string }
  | { id: string; type: "tier"; topicId: string; tier: number }
  | { id: string; type: "streak"; days: number };

type NewCelebration = Celebration extends infer C ? (C extends Celebration ? Omit<C, "id"> : never) : never;

interface UiState {
  queue: Celebration[];
  push: (c: NewCelebration) => void;
  shift: () => void;
}

export const useUi = create<UiState>((setU) => ({
  queue: [],
  push: (c) => setU((s) => ({ queue: [...s.queue, { ...c, id: uid() } as Celebration] })),
  shift: () => setU((s) => ({ queue: s.queue.slice(1) })),
}));

/* ------------------------------------------- store ------------------------------------------- */

interface Actions {
  hydrated: boolean;
  setHydrated: () => void;
  updateProfile: (p: Partial<Profile>) => void;
  completeLesson: (topicId: string) => void;
  submitCheck: (topicId: string, items: { qid: string; response: number | number[] | null; ms: number }[]) => { score: number; total: number; passed: boolean };
  answer: (qid: string, response: number | number[] | null, ms: number, mode: PracticeMode, usedHint?: boolean) => { correct: boolean; xp: number };
  toggleBookmark: (kind: "questions" | "lessons", id: string) => void;
  // mock
  startMock: (kind: "full" | "short") => void;
  mockAnswer: (qid: string, response: number | number[] | null) => void;
  mockFlag: (qid: string) => void;
  mockGoto: (qid: string, msSpentOnPrev: number) => void;
  submitMock: (auto: boolean) => MockResult | null;
  abandonMock: () => void;
  logExternal: (refId: string, score: number, max: number, note: string) => void;
  // missions
  ensureMissions: () => Mission[];
  claimMission: (id: string) => void;
  // notes
  saveNote: (n: Omit<Note, "id" | "createdAt" | "updatedAt"> & { id?: string }) => string;
  deleteNote: (id: string) => void;
  // calendar
  saveEvent: (e: Omit<CalEvent, "id" | "source"> & { id?: string; source?: CalEvent["source"] }) => void;
  deleteEvent: (id: string) => void;
  toggleEvent: (id: string) => void;
  autoPlan: () => number;
  // focus / challenges
  logFocus: (f: Omit<FocusSession, "id">) => void;
  logChallenge: (c: Omit<ChallengeRun, "id" | "at">) => void;
  // data
  replaceState: (s: LearnerState) => void;
  reset: () => void;
}

export type Store = LearnerState & Actions;

const touch = () => ({ updatedAt: new Date().toISOString() });

export const useStore = create<Store>()(
  persist(
    (setS, getS) => {
      /** Award XP, then re-evaluate everything that can be triggered by it. */
      function award(amount: number, kind: XpKind, label: string, ref?: string) {
        if (amount <= 0) return;
        const before = levelInfo(totalXp(getS())).level;
        const ev: XpEvent = { id: uid("xp"), at: new Date().toISOString(), amount, kind, label, ref };
        setS((s) => ({ xp: [...s.xp, ev], ...touch() }));
        useUi.getState().push({ type: "xp", amount, label });
        const after = levelInfo(totalXp(getS()));
        if (after.level > before) useUi.getState().push({ type: "level", level: after.level, rank: after.rank.name });
      }

      /** Post-activity sweep: achievements, mastery tier rewards, streak milestones. Idempotent. */
      function sweep() {
        const s = getS();
        ACHIEVEMENTS.forEach((a) => {
          if (!s.achievements[a.id] && a.test(getS())) {
            setS((x) => ({ achievements: { ...x.achievements, [a.id]: new Date().toISOString() } }));
            useUi.getState().push({ type: "achievement", achId: a.id });
            award(a.reward, "achievement", `Achievement: ${a.title}`, a.id);
          }
        });
        topicSnapshot(getS()).forEach((t) => {
          const prev = getS().masteryTiers[t.topic.id] ?? 0;
          if (t.tier > prev) {
            setS((x) => ({ masteryTiers: { ...x.masteryTiers, [t.topic.id]: t.tier } }));
            const r = XP_RULES.masteryTier[t.tier] ?? 0;
            if (r > 0) {
              useUi.getState().push({ type: "tier", topicId: t.topic.id, tier: t.tier });
              award(r, "mastery", `${t.topic.title} reached tier ${t.tier}`, t.topic.id);
            }
          }
        });
        const st = streakInfo(activeDays(getS().xp, getS().attempts));
        Object.entries(XP_RULES.streakMilestones).forEach(([d, amt]) => {
          const days = Number(d);
          if (st.current >= days && !getS().streakRewards.includes(days)) {
            setS((x) => ({ streakRewards: [...x.streakRewards, days] }));
            useUi.getState().push({ type: "streak", days });
            award(amt, "streak", `${days}-day streak`, String(days));
          }
        });
      }

      function record(qid: string, response: number | number[] | null, ms: number, mode: PracticeMode, usedHint?: boolean) {
        const q = QUESTION_BY_ID[qid];
        const correct = grade(q, response);
        const s = getS();
        const xp = mode === "mock" ? null : questionXp(s, q, correct);
        const att: Attempt = { id: uid("att"), qid, topic: q.topic, at: new Date().toISOString(), correct, ms, mode, response, usedHint };
        setS((x) => ({ attempts: [...x.attempts, att], srs: { ...x.srs, [qid]: schedule(x.srs[qid], correct, ms) }, ...touch() }));
        if (xp) award(usedHint ? Math.ceil(xp.amount / 2) : xp.amount, xp.kind, xp.label, qid);
        return { correct, xp: xp ? (usedHint ? Math.ceil(xp.amount / 2) : xp.amount) : 0 };
      }

      return {
        ...freshState(),
        hydrated: false,
        setHydrated: () => setS({ hydrated: true }),

        updateProfile: (p) => setS((s) => ({ profile: { ...s.profile, ...p }, ...touch() })),

        completeLesson: (topicId) => {
          if (getS().lessons[topicId]) return;
          setS((s) => ({ lessons: { ...s.lessons, [topicId]: { completedAt: new Date().toISOString() } }, ...touch() }));
          award(XP_RULES.lessonFirst, "lesson", `Lesson ${TOPIC_BY_ID[topicId]?.code ?? topicId}`, topicId);
          sweep();
        },

        submitCheck: (topicId, items) => {
          const already = (getS().quizzes[topicId] ?? []).some((r) => r.passed);
          let score = 0;
          items.forEach((it) => {
            const r = record(it.qid, it.response, it.ms, "lesson-check");
            if (r.correct) score++;
          });
          const total = items.length;
          const passed = score >= Math.ceil(total * 0.67);
          setS((s) => ({ quizzes: { ...s.quizzes, [topicId]: [...(s.quizzes[topicId] ?? []), { at: new Date().toISOString(), score, total, passed }] }, ...touch() }));
          if (passed && !already) award(XP_RULES.checkFirstPass, "check", `Knowledge check ${TOPIC_BY_ID[topicId]?.code}`, topicId);
          sweep();
          return { score, total, passed };
        },

        answer: (qid, response, ms, mode, usedHint) => {
          const r = record(qid, response, ms, mode, usedHint);
          sweep();
          return r;
        },

        toggleBookmark: (kind, id) =>
          setS((s) => {
            const list = s.bookmarks[kind];
            return { bookmarks: { ...s.bookmarks, [kind]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] }, ...touch() };
          }),

        startMock: (kind) => {
          const used = new Set(getS().mocks.flatMap((m) => m.paper.sections.flatMap((x) => x.items.map((i) => i.qid))));
          const paper = buildMock(kind, Date.now() & 0xffffffff, used);
          const first = paper.sections[0].items[0].qid;
          const active: ActiveMock = { paper, startedAt: new Date().toISOString(), answers: {}, current: first };
          setS({ activeMock: active, ...touch() });
        },

        mockAnswer: (qid, response) =>
          setS((s) => {
            if (!s.activeMock) return {};
            const prev = s.activeMock.answers[qid] ?? { response: null, flagged: false, ms: 0, visited: true };
            return { activeMock: { ...s.activeMock, answers: { ...s.activeMock.answers, [qid]: { ...prev, response, visited: true } } }, ...touch() };
          }),

        mockFlag: (qid) =>
          setS((s) => {
            if (!s.activeMock) return {};
            const prev = s.activeMock.answers[qid] ?? { response: null, flagged: false, ms: 0, visited: true };
            return { activeMock: { ...s.activeMock, answers: { ...s.activeMock.answers, [qid]: { ...prev, flagged: !prev.flagged } } } };
          }),

        mockGoto: (qid, msSpent) =>
          setS((s) => {
            if (!s.activeMock) return {};
            const cur = s.activeMock.current;
            const prev = s.activeMock.answers[cur] ?? { response: null, flagged: false, ms: 0, visited: true };
            const nxt = s.activeMock.answers[qid] ?? { response: null, flagged: false, ms: 0, visited: true };
            return {
              activeMock: {
                ...s.activeMock,
                current: qid,
                answers: { ...s.activeMock.answers, [cur]: { ...prev, ms: prev.ms + msSpent, visited: true }, [qid]: { ...nxt, visited: true } },
              },
            };
          }),

        submitMock: (auto) => {
          const am = getS().activeMock;
          if (!am) return null;
          const now = new Date();
          let score = 0;
          let max = 0;
          const correct: Record<string, boolean> = {};
          am.paper.sections.forEach((sec) =>
            sec.items.forEach((it) => {
              max += it.points;
              const a = am.answers[it.qid];
              const ok = grade(QUESTION_BY_ID[it.qid], a?.response ?? null);
              correct[it.qid] = ok;
              if (ok) score += it.points;
            }),
          );
          const usedSec = Math.min(am.paper.durationMin * 60, Math.round((now.getTime() - new Date(am.startedAt).getTime()) / 1000));
          const result: MockResult = {
            id: am.paper.id,
            kind: am.paper.kind,
            startedAt: am.startedAt,
            submittedAt: now.toISOString(),
            auto,
            durationMin: am.paper.durationMin,
            usedSec,
            score,
            max,
            paper: am.paper,
            answers: am.answers,
            correct,
          };
          // Answered items feed attempts (mode "mock") so mastery and targeting see them; SRS too.
          const atts: Attempt[] = [];
          let srs = { ...getS().srs };
          am.paper.sections.forEach((sec) =>
            sec.items.forEach((it) => {
              const a = am.answers[it.qid];
              if (a?.response == null) return;
              const q = QUESTION_BY_ID[it.qid];
              atts.push({ id: uid("att"), qid: it.qid, topic: q.topic, at: now.toISOString(), correct: correct[it.qid], ms: a.ms, mode: "mock", response: a.response });
              srs = { ...srs, [it.qid]: schedule(srs[it.qid], correct[it.qid], a.ms, now) };
            }),
          );
          setS((s) => ({ mocks: [...s.mocks, result], activeMock: null, attempts: [...s.attempts, ...atts], srs, ...touch() }));
          const total = am.paper.sections.reduce((a, s2) => a + s2.items.length, 0);
          const paidToday = getS().xp.some((e) => e.kind === "mock" && dayKey(e.at) === dayKey(now));
          award(mockXp((score / max) * 100, atts.length / Math.max(1, total), paidToday), "mock", `Mock exam ${Math.round((score / max) * 100)}%`, result.id);
          sweep();
          return result;
        },

        abandonMock: () => setS({ activeMock: null, ...touch() }),

        logExternal: (refId, score, max, note) =>
          setS((s) => ({ external: [...s.external, { id: uid("ext"), refId, at: new Date().toISOString(), score, max, note }], ...touch() })),

        ensureMissions: () => {
          const today = dayKey();
          const cur = getS().missions;
          if (cur && cur.date === today) return cur.list;
          const list = generateMissions(getS(), today);
          setS({ missions: { date: today, list }, ...touch() });
          return list;
        },

        claimMission: (id) => {
          const m = getS().missions;
          if (!m) return;
          const mission = m.list.find((x) => x.id === id);
          if (!mission || mission.claimedAt) return;
          if (missionProgress(getS(), mission, m.date) < mission.target) return;
          setS((s) => ({ missions: s.missions && { ...s.missions, list: s.missions.list.map((x) => (x.id === id ? { ...x, claimedAt: new Date().toISOString() } : x)) }, ...touch() }));
          award(mission.reward, "mission", `Mission: ${mission.title}`, id);
          sweep();
        },

        saveNote: (n) => {
          const now = new Date().toISOString();
          const id = n.id ?? uid("note");
          setS((s) => {
            const exists = s.notes.find((x) => x.id === id);
            const notes = exists ? s.notes.map((x) => (x.id === id ? { ...x, ...n, id, updatedAt: now } : x)) : [{ ...n, id, createdAt: now, updatedAt: now }, ...s.notes];
            return { notes, ...touch() };
          });
          sweep();
          return id;
        },
        deleteNote: (id) => setS((s) => ({ notes: s.notes.filter((n) => n.id !== id), ...touch() })),

        saveEvent: (e) => {
          const id = e.id ?? uid("ev");
          setS((s) => {
            const ev: CalEvent = { ...e, id, source: e.source ?? "manual" } as CalEvent;
            const exists = s.events.some((x) => x.id === id);
            return { events: exists ? s.events.map((x) => (x.id === id ? ev : x)) : [...s.events, ev], ...touch() };
          });
        },
        deleteEvent: (id) => setS((s) => ({ events: s.events.filter((e) => e.id !== id), ...touch() })),
        toggleEvent: (id) => setS((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, done: !e.done } : e)), ...touch() })),
        autoPlan: () => {
          const today = dayKey();
          const plan = planStudy(getS(), today);
          setS((s) => ({
            events: [
              ...s.events.filter((e) => e.source === "manual" || e.date < today || e.done),
              ...plan.map((p) => ({ ...p, id: uid("ev"), done: false, source: "auto" as const })),
            ],
            ...touch(),
          }));
          return plan.length;
        },

        logFocus: (f) => {
          const today = dayKey();
          const todayDone = getS().focus.filter((x) => x.completed && dayKey(x.startedAt) === today).length;
          setS((s) => ({ focus: [...s.focus, { ...f, id: uid("focus") }], ...touch() }));
          if (f.completed && f.minutes >= 20 && todayDone < XP_RULES.focusDailyCap) award(XP_RULES.focusSession, "focus", `Focus session ${f.minutes} min`);
          sweep();
        },

        logChallenge: (c) => {
          const run = { ...c, id: uid("ch"), at: new Date().toISOString() };
          const today = dayKey();
          const bonusTaken = getS().xp.some((e) => e.kind === "challenge" && e.ref === `${c.kind}:${today}:bonus`);
          setS((s) => ({ challenges: [...s.challenges, run], ...touch() }));
          // Per-answer challenge XP pays on the first run of each trial per day; repeats are for practice.
          const paidRun = getS().xp.some((e) => e.kind === "challenge" && e.ref === `${c.kind}:${today}`);
          if (!paidRun) award(c.correct * XP_RULES.challengePerCorrect, "challenge", `Challenge: ${c.kind}`, `${c.kind}:${today}`);
          if (!bonusTaken && c.total > 0 && c.correct / c.total >= 0.8) award(XP_RULES.challengeBonus, "challenge", "Challenge accuracy bonus", `${c.kind}:${today}:bonus`);
          sweep();
        },

        replaceState: (next) => setS({ ...next }),
        reset: () => setS({ ...freshState() }),
      };
    },
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { hydrated, ...rest } = s;
        const data: Record<string, unknown> = {};
        Object.entries(rest).forEach(([k, v]) => typeof v !== "function" && (data[k] = v));
        return data as unknown as Store;
      },
      merge: (persisted, current) => {
        const parsed = LearnerStateSchema.safeParse(persisted);
        if (!parsed.success) return current;
        const data = parsed.data as unknown as LearnerState;
        return { ...current, ...data, profile: { ...current.profile, ...data.profile } };
      },
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);

/** Strip actions for export / sync. */
export function snapshot(s: Store): LearnerState {
  const out: Record<string, unknown> = {};
  Object.entries(s).forEach(([k, v]) => typeof v !== "function" && k !== "hydrated" && (out[k] = v));
  return out as unknown as LearnerState;
}
