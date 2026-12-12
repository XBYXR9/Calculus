import { Fn, toFn } from './numeric';
import { rng } from './rng';

export interface DeltaCheck {
  ok: boolean;
  escape?: { x: number; fx: number; distance: number };
  message: string;
  tested: number;
}

/**
 * Does delta work for eps? Tests many x with 0 < |x - a| < delta (dense near both ends and near a)
 * and reports the worst point that leaves the eps-tube around L.
 */
export function checkDelta(f: Fn | string, a: number, L: number, eps: number, delta: number, samples = 4000, requireCenter = false): DeltaCheck {
  const g = toFn(f);
  if (!(delta > 0)) return { ok: false, message: 'delta must be positive.', tested: 0 };
  const r = rng(99);
  const xs: number[] = [];
  for (let i = 1; i <= samples / 4; i++) {
    const t = i / (samples / 4);
    xs.push(a + delta * t * 0.999999, a - delta * t * 0.999999);
  }
  for (let i = 0; i < samples / 4; i++) {
    const t = r.next();
    xs.push(a + delta * t, a - delta * t);
  }
  if (requireCenter) xs.push(a);
  let worst: { x: number; fx: number; distance: number } | undefined;
  let tested = 0;
  for (const x of xs) {
    if (x === a && !requireCenter) continue;
    const fx = g(x);
    if (!Number.isFinite(fx)) continue;
    tested++;
    const dist = Math.abs(fx - L);
    if (dist >= eps && (!worst || dist > worst.distance)) worst = { x, fx, distance: dist };
  }
  if (worst) {
    return {
      ok: false,
      escape: worst,
      tested,
      message: `x = ${round(worst.x)} is within delta of ${round(a)}, but f(x) = ${round(worst.fx)} is ${round(worst.distance)} away from ${round(L)} (needs < ${eps}). Shrink delta.`,
    };
  }
  return { ok: true, tested, message: `All ${tested} tested points with 0 < |x - ${round(a)}| < ${round(delta)} land inside the tube. Delta works!` };
}

/** Largest delta (approximately) that works for this eps, found by bisection. */
export function bestDelta(f: Fn | string, a: number, L: number, eps: number, maxDelta = 10): number {
  let lo = 0;
  let hi = maxDelta;
  if (checkDelta(f, a, L, eps, hi, 1200).ok) return hi;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (checkDelta(f, a, L, eps, mid, 1200).ok) lo = mid; else hi = mid;
  }
  return lo;
}

const round = (x: number) => String(Math.round(x * 1e6) / 1e6);

/** For uniform continuity: given eps and delta, search x, y in [lo, hi] with |x-y|<delta but |f(x)-f(y)| >= eps. */
export function uniformEscape(f: Fn | string, lo: number, hi: number, eps: number, delta: number): { x: number; y: number } | null {
  const g = toFn(f);
  const N = 4000;
  for (let i = 0; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N;
    const y = Math.min(hi, x + delta * 0.999);
    const fx = g(x);
    const fy = g(y);
    if (Number.isFinite(fx) && Number.isFinite(fy) && Math.abs(fx - fy) >= eps) return { x, y };
  }
  return null;
}
