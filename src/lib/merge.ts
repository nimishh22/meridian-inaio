import type { LearnerState } from "./types";

type WithId = { id: string };

function unionById<T extends WithId>(a: T[], b: T[], newer?: (x: T, y: T) => T): T[] {
  const map = new Map<string, T>();
  a.forEach((x) => map.set(x.id, x));
  b.forEach((y) => {
    const x = map.get(y.id);
    map.set(y.id, x && newer ? newer(x, y) : (x ?? y));
  });
  return [...map.values()];
}

const byAt = <T extends { at?: string; startedAt?: string; createdAt?: string; date?: string }>(arr: T[]) =>
  arr.sort((p, q) => String(p.at ?? p.startedAt ?? p.createdAt ?? p.date ?? "").localeCompare(String(q.at ?? q.startedAt ?? q.createdAt ?? q.date ?? "")));

/**
 * Merge two learner states without losing activity from either device. Append-only logs are
 * unioned by id; maps take the union; profile and singleton fields come from the more recently
 * updated side. Deletions of notes/events on one device are not resurrected when that device's
 * copy is newer, because those lists come from the newer side when ids conflict.
 */
export function mergeStates(local: LearnerState, remote: LearnerState): LearnerState {
  const newerIsLocal = local.updatedAt >= remote.updatedAt;
  const N = newerIsLocal ? local : remote;
  const O = newerIsLocal ? remote : local;
  return {
    ...N,
    xp: byAt(unionById(O.xp, N.xp)),
    attempts: byAt(unionById(O.attempts, N.attempts)),
    mocks: unionById(O.mocks, N.mocks).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt)),
    focus: byAt(unionById(O.focus, N.focus)),
    challenges: byAt(unionById(O.challenges, N.challenges)),
    external: byAt(unionById(O.external, N.external)),
    notes: N.notes,
    events: N.events,
    lessons: { ...O.lessons, ...N.lessons },
    quizzes: Object.fromEntries([...new Set([...Object.keys(O.quizzes), ...Object.keys(N.quizzes)])].map((k) => [k, unionAt(O.quizzes[k] ?? [], N.quizzes[k] ?? [])])),
    srs: { ...O.srs, ...N.srs },
    achievements: { ...O.achievements, ...N.achievements },
    masteryTiers: Object.fromEntries([...new Set([...Object.keys(O.masteryTiers), ...Object.keys(N.masteryTiers)])].map((k) => [k, Math.max(O.masteryTiers[k] ?? 0, N.masteryTiers[k] ?? 0)])),
    streakRewards: [...new Set([...O.streakRewards, ...N.streakRewards])],
    bookmarks: { questions: [...new Set([...N.bookmarks.questions])], lessons: [...new Set([...N.bookmarks.lessons])] },
    updatedAt: N.updatedAt,
  };
}

function unionAt<T extends { at: string }>(a: T[], b: T[]) {
  const seen = new Set<string>();
  return [...a, ...b].filter((x) => (seen.has(x.at) ? false : (seen.add(x.at), true))).sort((p, q) => p.at.localeCompare(q.at));
}
