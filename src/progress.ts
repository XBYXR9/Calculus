import { MODULES, allChallenges } from '../content';
import type { Module } from '../content/types';

export function moduleProgress(m: Module, solved: Record<string, unknown>, lessons: Record<string, boolean>) {
  const chs = allChallenges(m);
  const done = chs.filter((c) => solved[`${m.id}/${c.id}`]).length;
  const ls = m.topics.filter((t) => lessons[`${m.id}/${t.id}`]).length;
  return { done, total: chs.length, lessons: ls, lessonTotal: m.topics.length, frac: (done + ls) / Math.max(1, chs.length + m.topics.length) };
}

/** A module is "learned" once all lesson topics are done: the next module unlocks then. */
export function nextToUnlock(moduleId: string, lessons: Record<string, boolean>): string | null {
  const i = MODULES.findIndex((m) => m.id === moduleId);
  const m = MODULES[i];
  if (!m || !MODULES[i + 1]) return null;
  return m.topics.every((t) => lessons[`${m.id}/${t.id}`]) ? MODULES[i + 1].id : null;
}
