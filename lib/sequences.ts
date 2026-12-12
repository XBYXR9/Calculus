import { compile1 } from './expr/evaluate';
import { recognize, close } from './numeric';
import { Node, freeVars } from './expr/ast';
import { parse } from './expr/parser';

export type SeqFn = (n: number) => number;
export const toSeq = (s: SeqFn | string | Node): SeqFn => {
  if (typeof s === 'function') return s;
  const node = typeof s === 'string' ? parse(s) : s;
  const vars = freeVars(node);
  const name = vars.has('n') ? 'n' : vars.has('k') ? 'k' : 'n';
  return compile1(node, name);
};

export type SeqLimit =
  | { kind: 'finite'; value: number; pretty: string }
  | { kind: 'inf' }
  | { kind: '-inf' }
  | { kind: 'oscillates'; accumulationPoints: number[] };

/** Numeric guess for lim a_n: looks at large n and at even/odd subsequences. */
export function sequenceLimit(a: SeqFn | string): SeqLimit {
  const f = toSeq(a);
  const ns = [1e3, 1e4, 1e5, 1e6, 1e7];
  const even = ns.map((n) => f(n));
  const odd = ns.map((n) => f(n + 1));
  const third = ns.map((n) => f(n + 2));
  const lastE = even[even.length - 1];
  const lastO = odd[odd.length - 1];
  const lastT = third[third.length - 1];
  if ([lastE, lastO].every((v) => v === Infinity || v > 1e12) && even[4] > even[3]) return { kind: 'inf' };
  if ([lastE, lastO].every((v) => v === -Infinity || v < -1e12) && even[4] < even[3]) return { kind: '-inf' };
  const grows = (arr: number[]) => arr.every((v, i) => i === 0 || v > arr[i - 1]) && arr[4] > 1e4 && arr[4] > 3 * arr[2];
  if (grows(even) && grows(odd)) return { kind: 'inf' };
  if (grows(even.map((x) => -x)) && grows(odd.map((x) => -x))) return { kind: '-inf' };
  const tol = 2e-3 * (1 + Math.abs(lastE));
  if (Math.abs(lastE - lastO) > tol || Math.abs(lastE - lastT) > tol) {
    const pts = [...new Set([lastE, lastO, lastT].map((v) => Math.round(v * 1e4) / 1e4))].sort((x, y) => x - y);
    return { kind: 'oscillates', accumulationPoints: pts };
  }
  const value = Math.abs(lastE) < 1e-9 ? 0 : lastE;
  // convergence speed check: values at 1e6, 1e7 close
  return { kind: 'finite', value, pretty: recognize(value, 1e-5) ?? String(Math.round(value * 1e6) / 1e6) };
}

/**
 * epsilon-N: smallest N (up to `max`) such that |a_n - L| < eps for all tested n >= N.
 * Tests every n up to 20000, then sparse samples up to `max`.
 */
export function findN(a: SeqFn | string, L: number, eps: number, max = 1e9): number | null {
  const f = toSeq(a);
  const bad = (n: number) => !(Math.abs(f(n) - L) < eps);
  let lastBad = 0;
  const dense = 200000;
  for (let n = 1; n <= dense; n++) if (bad(n)) lastBad = n;
  for (let n = dense; n <= max; n = Math.ceil(n * 1.07)) if (bad(n)) lastBad = n;
  if (lastBad >= max * 0.9) return null;
  return lastBad + 1;
}

export interface NCheck { ok: boolean; escape?: { n: number; an: number; distance: number }; message: string }

/** Check a student's N: does every tested n >= N stay inside the eps-tube? */
export function checkN(a: SeqFn | string, L: number, eps: number, N: number): NCheck {
  const f = toSeq(a);
  if (!Number.isFinite(N) || N < 1) return { ok: false, message: 'N must be a natural number.' };
  const start = Math.ceil(N);
  const test = (n: number) => {
    const an = f(n);
    const dist = Math.abs(an - L);
    return dist < eps ? null : { n, an, distance: dist };
  };
  for (let n = start; n <= start + 50000; n++) {
    const e = test(n);
    if (e) return { ok: false, escape: e, message: `n = ${e.n} escapes: |a_n - L| = ${round(e.distance)} is not < ${eps}. Choose a larger N.` };
  }
  for (let n = start + 50000; n <= 1e9; n = Math.ceil(n * 1.05)) {
    const e = test(n);
    if (e) return { ok: false, escape: e, message: `n = ${e.n} escapes the tube.` };
  }
  return { ok: true, message: `Every n >= ${start} I tested stays within ${eps} of the limit.` };
}

const round = (x: number) => String(Math.round(x * 1e6) / 1e6);

/** Iterate a recursion x_{n+1} = g(x_n). */
export function iterate(g: (x: number) => number, x0: number, steps: number): number[] {
  const out = [x0];
  let x = x0;
  for (let i = 0; i < steps; i++) { x = g(x); out.push(x); }
  return out;
}

export function isMonotone(values: number[]): 'increasing' | 'decreasing' | 'constant' | 'neither' {
  let inc = true;
  let dec = true;
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[i - 1] - 1e-12) inc = false;
    if (values[i] > values[i - 1] + 1e-12) dec = false;
  }
  if (inc && dec) return 'constant';
  return inc ? 'increasing' : dec ? 'decreasing' : 'neither';
}

/** Fixed points of g on [lo, hi]: candidates for the limit of a recursive sequence. */
export function fixedPoints(g: (x: number) => number, lo: number, hi: number): number[] {
  const h = (x: number) => g(x) - x;
  const out: number[] = [];
  const N = 4000;
  let prev = h(lo);
  for (let i = 1; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N;
    const cur = h(x);
    if (Math.abs(cur) < 1e-12) out.push(x);
    else if (Number.isFinite(prev) && Number.isFinite(cur) && Math.sign(prev) !== Math.sign(cur) && prev !== 0) {
      let a = x - (hi - lo) / N;
      let b = x;
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2;
        if (Math.sign(h(m)) === Math.sign(h(a))) a = m; else b = m;
      }
      out.push((a + b) / 2);
    }
    prev = cur;
  }
  return out.filter((v, i) => i === 0 || !close(v, out[i - 1], 1e-6));
}
