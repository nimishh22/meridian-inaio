import "server-only";
import { CASES, QUESTIONS } from "@/content/questions";
import { buildFreeBank } from "@/content/free-select";

const FREE = buildFreeBank();
const FREE_IDS = new Set(FREE.questions.map((q) => q.id));

/** Premium-only items: never shipped in the client bundle, served to paid tiers by API. */
export const PREMIUM_QUESTIONS = QUESTIONS.filter((q) => !FREE_IDS.has(q.id));
export const PREMIUM_CASES = CASES.filter((c) => !FREE.cases.some((f) => f.id === c.id));
export const ALL_QUESTIONS = QUESTIONS;
export const ALL_CASES = CASES;
