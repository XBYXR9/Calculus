/** Spaced repetition for the mistake notebook: reviews after 1, 3 and 7 days. */
export const INTERVALS_DAYS = [1, 3, 7];
const DAY = 24 * 60 * 60 * 1000;

export interface ReviewItem { id: string; stage: number; due: number; createdAt: number; lapses: number; retired: boolean }

export function newItem(id: string, now = Date.now()): ReviewItem {
  return { id, stage: 0, due: now + INTERVALS_DAYS[0] * DAY, createdAt: now, lapses: 0, retired: false };
}

/** Correct: move to the next interval (retire after the 7 day review). Wrong: back to day 1. */
export function review(item: ReviewItem, correct: boolean, now = Date.now()): ReviewItem {
  if (!correct) return { ...item, stage: 0, due: now + INTERVALS_DAYS[0] * DAY, lapses: item.lapses + 1, retired: false };
  const stage = item.stage + 1;
  if (stage >= INTERVALS_DAYS.length) return { ...item, stage, retired: true, due: Infinity };
  return { ...item, stage, due: now + INTERVALS_DAYS[stage] * DAY };
}

export function dueItems<T extends ReviewItem>(items: T[], now = Date.now()): T[] {
  return items.filter((i) => !i.retired && i.due <= now).sort((a, b) => a.due - b.due);
}

export function nextDue(items: ReviewItem[]): number | null {
  const open = items.filter((i) => !i.retired);
  if (!open.length) return null;
  return Math.min(...open.map((i) => i.due));
}

/** Streak: consecutive days (local dates) with practice, ending today or yesterday. */
export function streak(days: string[], today = new Date()): number {
  const set = new Set(days);
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const d = new Date(today);
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
