import { compile1 } from './expr/evaluate';
import { Node } from './expr/ast';

export type Fn = (x: number) => number;

export function toFn(f: Fn | string | Node, v = 'x'): Fn {
  return typeof f === 'function' ? f : compile1(f, v);
}

export const close = (a: number, b: number, tol = 1e-6) =>
  a === b || Math.abs(a - b) <= tol * (1 + Math.max(Math.abs(a), Math.abs(b)));

/** Central difference derivative with step refinement. */
export function numDerivative(f: Fn | string, x: number, order = 1): number {
  const g = toFn(f);
  if (order === 0) return g(x);
  const h = order === 1 ? 1e-5 : order === 2 ? 1e-4 : 1e-3;
  if (order === 1) {
    const d1 = (g(x + h) - g(x - h)) / (2 * h);
    const d2 = (g(x + h / 2) - g(x - h / 2)) / h;
    return (4 * d2 - d1) / 3; // Richardson
  }
  const lower = (t: number) => numDerivative(g, t, order - 1);
  return (lower(x + h) - lower(x - h)) / (2 * h);
}

/** Try to recognise a decimal as a nice closed form: integers, fractions, pi, e, roots, ln 2. */
export function recognize(x: number, tol = 1e-7): string | null {
  if (!Number.isFinite(x)) return x === Infinity ? 'inf' : x === -Infinity ? '-inf' : null;
  const scale = Math.max(1, Math.abs(x));
  const fmt = (p: number, q: number, sym = '') => {
    if (sym) {
      const coef = p === 1 ? '' : p === -1 ? '-' : String(p);
      return q === 1 ? `${coef}${sym}` : `${coef}${sym}/${q}`;
    }
    return q === 1 ? String(p) : `${p}/${q}`;
  };
  const syms: [string, number][] = [['', 1], ['pi', Math.PI], ['e', Math.E], ['sqrt(2)', Math.SQRT2], ['sqrt(3)', Math.sqrt(3)], ['ln(2)', Math.LN2], ['pi^2', Math.PI ** 2], ['1/e', 1 / Math.E], ['e^2', Math.E ** 2], ['sqrt(e)', Math.sqrt(Math.E)]];
  let best: { text: string; err: number; cost: number } | null = null;
  for (const [sym, val] of syms) {
    for (let q = 1; q <= 64; q++) {
      const p = Math.round((x / val) * q);
      if (sym && (p === 0 || Math.abs(p) > 64)) continue;
      const err = Math.abs((p / q) * val - x) / scale;
      if (err > tol) continue;
      const cost = q + Math.abs(p) / 8 + (sym ? 2 : 0);
      // a clearly better fit wins; among similar fits the simpler one wins
      if (!best || err < best.err / 50 || (err < best.err * 50 && cost < best.cost)) best = { text: fmt(p, q, sym), err, cost };
      break; // smallest q for this symbol
    }
  }
  return best ? best.text : null;
}

const UNDEFINED = 'the function is not defined on this side';

export type LimitResult =
  | { kind: 'finite'; value: number; pretty: string }
  | { kind: 'inf' }
  | { kind: '-inf' }
  | { kind: 'dne'; reason: string };

export function describeLimit(r: LimitResult): string {
  if (r.kind === 'finite') return r.pretty;
  if (r.kind === 'inf') return '+inf';
  if (r.kind === '-inf') return '-inf';
  return 'does not exist';
}

/** Numeric one-sided limit. a may be +-Infinity. side: +1 from the right, -1 from the left. */
export function oneSidedLimit(f: Fn | string, a: number, side: 1 | -1): LimitResult {
  const g = toFn(f);
  const pts: number[] = [];
  if (a === Infinity || a === -Infinity) {
    const s = a === Infinity ? 1 : -1;
    for (let k = 1; k <= 9; k++) pts.push(s * Math.pow(10, k));
    // also a few non round points to catch periodic behaviour like sin(x)
    for (let k = 2; k <= 7; k++) pts.push(s * Math.pow(10, k) * 1.2345 + s * 0.377);
  } else {
    for (let k = 1; k <= 9; k++) pts.push(a + side * Math.pow(10, -k));
    for (let k = 2; k <= 7; k++) pts.push(a + side * Math.pow(10, -k) * 1.2345);
  }
  const main = pts.slice(0, 9).map(g);
  const extra = pts.slice(9).map(g);
  const all = [...main, ...extra];
  const finiteAll = all.filter(Number.isFinite);
  if (finiteAll.length < 4) {
    const last = main.slice(-3);
    if (last.every((v) => v === Infinity)) return { kind: 'inf' };
    if (last.every((v) => v === -Infinity)) return { kind: '-inf' };
    return { kind: 'dne', reason: UNDEFINED };
  }
  // blow up check on the deeper half
  const deep = main.slice(4).filter(Number.isFinite);
  const deepExtra = extra.slice(2).filter(Number.isFinite);
  const growing = deep.length >= 3 && deep.every((v, i) => i === 0 || Math.abs(v) >= Math.abs(deep[i - 1]) * 0.999) && Math.abs(deep[deep.length - 1]) > 1e5;
  if (growing) {
    const signs = [...deep, ...deepExtra].map(Math.sign);
    if (signs.every((s) => s > 0)) return { kind: 'inf' };
    if (signs.every((s) => s < 0)) return { kind: '-inf' };
    return { kind: 'dne', reason: 'the values blow up with changing sign' };
  }
  // stable region: pick consecutive values with the smallest change (avoids round-off at tiny h)
  let best = -1;
  let bestDiff = Infinity;
  // only use h >= 1e-7 (or x <= 1e7) here: smaller steps suffer from cancellation, e.g. 1 - cos(h) = 0
  for (let i = 2; i < 7; i++) {
    const diff = Math.abs(main[i] - main[i - 1]);
    if (Number.isFinite(diff) && diff < bestDiff) { bestDiff = diff; best = i; }
  }
  if (best < 0) return { kind: 'dne', reason: 'no stable values' };
  const est = main[best];
  const scale = 1 + Math.abs(est);
  // oscillation check at the same scale as the stable point: values must agree there too
  const probeAt = (t: number) => g(a === Infinity || a === -Infinity ? pts[best] * t : a + (pts[best] - a) * t);
  const probes = [1.2345, 0.7531, 1.618, 0.5813, 2.2].map(probeAt).filter(Number.isFinite);
  const spread = Math.max(0, ...probes.map((v) => Math.abs(v - est)));
  if (spread > 1e-2 * scale || bestDiff > 1e-2 * scale) {
    return { kind: 'dne', reason: 'the values keep oscillating' };
  }
  const value = Math.abs(est) < 1e-9 ? 0 : est;
  const pretty = recognize(value, 1e-6) ?? String(Math.round(value * 1e6) / 1e6);
  return { kind: 'finite', value, pretty };
}

export function sameLimit(a: LimitResult, b: LimitResult): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'finite' && b.kind === 'finite') return close(a.value, b.value, 1e-4);
  return true;
}

export interface TwoSided { left: LimitResult; right: LimitResult; limit: LimitResult }

export function limit(f: Fn | string, a: number): TwoSided {
  if (a === Infinity) { const r = oneSidedLimit(f, a, -1); return { left: r, right: r, limit: r }; }
  if (a === -Infinity) { const r = oneSidedLimit(f, a, 1); return { left: r, right: r, limit: r }; }
  const left = oneSidedLimit(f, a, -1);
  const right = oneSidedLimit(f, a, 1);
  // limits are taken inside the domain D: if one side is outside D, only the other side counts
  if (left.kind === 'dne' && left.reason === UNDEFINED) return { left, right, limit: right };
  if (right.kind === 'dne' && right.reason === UNDEFINED) return { left, right, limit: left };
  const lim: LimitResult = sameLimit(left, right) ? right : { kind: 'dne', reason: `the left limit (${describeLimit(left)}) and the right limit (${describeLimit(right)}) differ` };
  return { left, right, limit: lim };
}

/** Adaptive Simpson integration. */
export function integrate(f: Fn | string, a: number, b: number, tol = 1e-9): number {
  const g = toFn(f);
  if (a === b) return 0;
  if (a > b) return -integrate(g, b, a, tol);
  const simpson = (l: number, r: number, fl: number, fm: number, fr: number) => ((r - l) / 6) * (fl + 4 * fm + fr);
  const rec = (l: number, r: number, fl: number, fm: number, fr: number, whole: number, eps: number, depth: number): number => {
    const m = (l + r) / 2;
    const lm = (l + m) / 2;
    const rm = (m + r) / 2;
    const flm = g(lm);
    const frm = g(rm);
    const left = simpson(l, m, fl, flm, fm);
    const right = simpson(m, r, fm, frm, fr);
    if (depth > 40 || Math.abs(left + right - whole) <= 15 * eps) return left + right + (left + right - whole) / 15;
    return rec(l, m, fl, flm, fm, left, eps / 2, depth + 1) + rec(m, r, fm, frm, fr, right, eps / 2, depth + 1);
  };
  const fa = g(a);
  const fb = g(b);
  const fm = g((a + b) / 2);
  return rec(a, b, fa, fm, fb, simpson(a, b, fa, fm, fb), tol, 0);
}

/** Lower and upper Riemann sums for an equidistant decomposition (inf/sup estimated by sampling). */
export function riemannSums(f: Fn | string, a: number, b: number, n: number, samplesPerPiece = 24) {
  const g = toFn(f);
  const h = (b - a) / n;
  let lower = 0;
  let upper = 0;
  const pieces: { x0: number; x1: number; m: number; M: number }[] = [];
  for (let j = 0; j < n; j++) {
    const x0 = a + j * h;
    const x1 = x0 + h;
    let m = Infinity;
    let M = -Infinity;
    for (let s = 0; s <= samplesPerPiece; s++) {
      const y = g(x0 + (s / samplesPerPiece) * h);
      if (Number.isFinite(y)) { m = Math.min(m, y); M = Math.max(M, y); }
    }
    lower += m * h;
    upper += M * h;
    pieces.push({ x0, x1, m, M });
  }
  return { lower, upper, pieces };
}

/** Bisection on [a, b] for a sign change; returns the steps so the UI can animate them. */
export function bisection(f: Fn | string, a: number, b: number, steps = 30) {
  const g = toFn(f);
  let lo = a;
  let hi = b;
  let flo = g(lo);
  const trace: { lo: number; hi: number; mid: number; fmid: number }[] = [];
  if (Math.sign(flo) === Math.sign(g(hi))) return { root: NaN, trace, ok: false };
  for (let i = 0; i < steps; i++) {
    const mid = (lo + hi) / 2;
    const fmid = g(mid);
    trace.push({ lo, hi, mid, fmid });
    if (fmid === 0) return { root: mid, trace, ok: true };
    if (Math.sign(fmid) === Math.sign(flo)) { lo = mid; flo = fmid; } else hi = mid;
  }
  return { root: (lo + hi) / 2, trace, ok: true };
}
