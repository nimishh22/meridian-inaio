import { create } from "zustand";
import { get, set } from "idb-keyval";
import FREE from "@/content/free-bank.generated.json";
import type { CaseStudy, Question } from "@/content/types";
import type { Tier } from "./plans";

/**
 * Client question bank. Only the free set ships in the JavaScript bundle. Premium questions are
 * fetched from /api/bank after a server-side tier check and cached in IndexedDB on this device.
 */
const FREE_QUESTIONS = FREE.questions as Question[];
const FREE_CASES = FREE.cases as CaseStudy[];
const FREE_IDS = new Set(FREE_QUESTIONS.map((q) => q.id));
const CACHE_KEY = "meridian.bank.v1";

const byId = new Map<string, Question>(FREE_QUESTIONS.map((q) => [q.id, q]));
const cases = new Map<string, CaseStudy>(FREE_CASES.map((c) => [c.id, c]));
let premium: Question[] = [];

export const isFree = (id: string) => FREE_IDS.has(id);
export const freeQuestions = () => FREE_QUESTIONS;

/** Any known question (free or cached premium). Used for history, recall and reports. */
export const getQuestion = (id: string) => byId.get(id);
export const getCase = (id: string) => cases.get(id);

/** Questions available to practise at this tier. Free tier never sees premium items. */
export function bankFor(tier: Tier): Question[] {
  return tier === "free" ? FREE_QUESTIONS : [...FREE_QUESTIONS, ...premium];
}
export const standaloneFor = (tier: Tier, topic?: string) => bankFor(tier).filter((q) => !q.caseId && (!topic || q.topic === topic));
export const casesFor = (tier: Tier) => (tier === "free" ? FREE_CASES : [...cases.values()]);

/** Registers questions delivered with a paid mock paper so they can be shown and graded later. */
export function remember(qs: Question[], cs: CaseStudy[]) {
  qs.forEach((q) => byId.set(q.id, q));
  cs.forEach((c) => cases.set(c.id, c));
  useBank.setState((s) => ({ version: s.version + 1 }));
}

function absorb(qs: Question[], cs: CaseStudy[]) {
  premium = qs.filter((q) => !FREE_IDS.has(q.id));
  premium.forEach((q) => byId.set(q.id, q));
  cs.forEach((c) => cases.set(c.id, c));
}

interface BankState {
  version: number;
  premiumCount: number;
  status: "idle" | "loading" | "ready" | "error";
  /** Loads the cached premium set from IndexedDB (no network). */
  hydrate: () => Promise<void>;
  /** Fetches the premium set from the server (requires a paid tier). */
  fetchPremium: () => Promise<boolean>;
}

export const useBank = create<BankState>((setS, getS) => ({
  version: 0,
  premiumCount: 0,
  status: "idle",
  hydrate: async () => {
    try {
      const cached = (await get(CACHE_KEY)) as { questions: Question[]; cases: CaseStudy[] } | undefined;
      if (cached?.questions?.length) {
        absorb(cached.questions, cached.cases ?? []);
        setS((s) => ({ version: s.version + 1, premiumCount: premium.length }));
      }
    } catch {
      /* storage unavailable: the free bank still works */
    }
  },
  fetchPremium: async () => {
    if (getS().status === "loading") return false;
    setS({ status: "loading" });
    try {
      const r = await fetch("/api/bank", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const data = (await r.json()) as { questions: Question[]; cases: CaseStudy[] };
      absorb(data.questions, data.cases);
      try {
        await set(CACHE_KEY, data);
      } catch {
        /* cache is best effort */
      }
      setS((s) => ({ version: s.version + 1, premiumCount: premium.length, status: "ready" }));
      return true;
    } catch {
      setS({ status: "error" });
      return false;
    }
  },
}));

/** Re-render when the bank changes. */
export const useBankVersion = () => useBank((s) => s.version);
