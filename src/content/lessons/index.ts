import type { Lesson } from "../types";
import { FOUNDATION_LESSONS } from "./foundations";
import { ML_LESSONS } from "./ml";

export const LESSONS: Lesson[] = [...FOUNDATION_LESSONS, ...ML_LESSONS];
export const LESSON_BY_TOPIC: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.topicId, l]));
