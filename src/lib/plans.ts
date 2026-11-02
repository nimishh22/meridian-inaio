/**
 * Single source of truth for Meridian's plans, prices and limits.
 * Prices are in INR (whole rupees). Razorpay amounts are in paise (x100).
 */
export type Tier = "free" | "pro" | "elite";
export type Billing = "monthly" | "pass";

/** The Stage 1 Pass is valid until the end of this instant (exam is 13 Dec 2026). */
export const PASS_VALID_UNTIL = "2026-12-14T23:59:59+05:30";

export const PLANS: Record<
  Tier,
  { tier: Tier; name: string; rank: string; monthly: number; pass: number | null; tagline: string; aiPerDay: number; highlight?: boolean }
> = {
  free: { tier: "free", name: "Cadet", rank: "Free", monthly: 0, pass: null, tagline: "The whole syllabus, lessons and spaced recall.", aiPerDay: 0 },
  pro: { tier: "pro", name: "Navigator", rank: "Pro", monthly: 99, pass: 149, tagline: "Unlimited drills, every mock, Targeted Practice.", aiPerDay: 15, highlight: true },
  elite: { tier: "elite", name: "Architect", rank: "Elite", monthly: 199, pass: 249, tagline: "More AI help, mock debriefs and every challenge.", aiPerDay: 60 },
};

export const TIER_ORDER: Tier[] = ["free", "pro", "elite"];
export const atLeast = (have: Tier, need: Tier) => TIER_ORDER.indexOf(have) >= TIER_ORDER.indexOf(need);

/** Daily AI companion messages per tier. Free has none (the offline library answers instead). */
export const aiDailyLimit = (t: Tier) => PLANS[t].aiPerDay;

/** An AI mock debrief costs this many companion messages. */
export const DEBRIEF_COST = 3;

/** Free-tier usage caps enforced in the app. */
export const FREE_LIMITS = { drillPerDay: 25, shortMocksTotal: 1 } as const;

export type Feature =
  | "drill-unlimited"
  | "drill-modes"
  | "mock-full"
  | "mock-unlimited"
  | "targeted"
  | "autoplan"
  | "archive"
  | "trials"
  | "sync"
  | "ai"
  | "ai-debrief"
  | "challenge-elite"
  | "leaderboard";

export const FEATURE_TIER: Record<Feature, Tier> = {
  "drill-unlimited": "pro",
  "drill-modes": "pro",
  "mock-full": "pro",
  "mock-unlimited": "pro",
  targeted: "pro",
  autoplan: "pro",
  archive: "pro",
  trials: "pro",
  sync: "pro",
  ai: "pro",
  "ai-debrief": "elite",
  "challenge-elite": "elite",
  leaderboard: "elite",
};

export const can = (tier: Tier, f: Feature) => atLeast(tier, FEATURE_TIER[f]);

/** Comparison rows for /pricing. `true` = included, string = detail. */
export const COMPARISON: { label: string; free: boolean | string; pro: boolean | string; elite: boolean | string }[] = [
  { label: "All 32 lessons, instruments and knowledge checks", free: true, pro: true, elite: true },
  { label: "Field map, XP, levels, streaks, missions, insignia", free: true, pro: true, elite: true },
  { label: "Recall (spaced repetition)", free: true, pro: true, elite: true },
  { label: "Drill by station", free: "25 questions/day", pro: "Unlimited", elite: "Unlimited" },
  { label: "Drill modes: mixed, wrong answers, bookmarked, timer", free: false, pro: true, elite: true },
  { label: "Mock exams with full reports", free: "1 short mock", pro: "Unlimited, full and short", elite: "Unlimited, full and short" },
  { label: "Targeted Practice", free: false, pro: true, elite: true },
  { label: "Auto study plan in Calendar", free: false, pro: true, elite: true },
  { label: "Archive notes and formula cards", free: false, pro: true, elite: true },
  { label: "Trials (challenge modes)", free: false, pro: "Precision, Cross-field, Mastery", elite: "All, incl. Gauntlet and Speed round" },
  { label: "Cloud sync across devices", free: false, pro: true, elite: true },
  { label: "Companion", free: "Offline library answers", pro: "AI, 15 messages/day", elite: "AI, 60 messages/day" },
  { label: "AI mock debrief after each mock", free: false, pro: false, elite: true },
  { label: "Crew leaderboard with badge", free: false, pro: false, elite: true },
  { label: "Priority email support", free: false, pro: false, elite: true },
];
