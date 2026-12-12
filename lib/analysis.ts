import { Node } from './expr/ast';
import { parse } from './expr/parser';
import { evaluate } from './expr/evaluate';
import { derivative } from './expr/diff';
import { oneSidedLimit, recognize, LimitResult } from './numeric';

export type PointKind = 'zero' | 'max' | 'min' | 'inflection' | 'hole' | 'vertical-asymptote';

export interface KeyPoint { kind: PointKind; x: number; y: number; pretty: string }

export interface IntervalInfo { from: number; to: number; increasing: boolean; concaveUp: boolean }

export interface FunctionAnalysis {
  points: KeyPoint[];
  intervals: IntervalInfo[];
  leftEnd: LimitResult;
  rightEnd: LimitResult;
  horizontalAsymptotes: { side: 'left' | 'right'; y: number }[];
}

const pretty = (x: number) => recognize(x, 1e-6) ?? String(Math.round(x * 1000) / 1000);

function rootsOf(g: (x: number) => number, lo: number, hi: number, N = 3000): number[] {
  const out: number[] = [];
  let px = lo;
  let py = g(lo);
  for (let i = 1; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N;
    const y = g(x);
    if (Number.isFinite(py) && Number.isFinite(y)) {
      if (y === 0) out.push(x);
      else if (py !== 0 && Math.sign(py) !== Math.sign(y) && Math.abs(py - y) < 1e3) {
        let a = px;
        let b = x;
        for (let k = 0; k < 60; k++) {
          const m = (a + b) / 2;
          const gm = g(m);
          if (!Number.isFinite(gm)) break;
          if (Math.sign(gm) === Math.sign(g(a))) a = m; else b = m;
        }
        out.push((a + b) / 2);
      }
    } else if (Number.isFinite(y) && Math.abs(y) < 1e-10) out.push(x);
    px = x;
    py = y;
  }
  const dedup: number[] = [];
  for (const r of out) if (!dedup.some((d) => Math.abs(d - r) < 1e-6)) dedup.push(r);
  return dedup;
}

/** Points where the function is undefined or blows up: denominators, ln, sqrt boundaries. */
function singularities(n: Node, lo: number, hi: number): number[] {
  const cands: number[] = [];
  const walk = (m: Node) => {
    if (m.type === 'bin') {
      if (m.op === '/') cands.push(...rootsOf((t) => evaluate(m.right, { x: t }), lo, hi));
      walk(m.left); walk(m.right);
    } else if (m.type === 'call') {
      if (m.fn === 'tan') {
        for (let k = Math.ceil((lo - Math.PI / 2) / Math.PI); k <= Math.floor((hi - Math.PI / 2) / Math.PI); k++) cands.push(Math.PI / 2 + k * Math.PI);
      }
      if (m.fn === 'ln') cands.push(...rootsOf((t) => evaluate(m.args[0], { x: t }), lo, hi));
      m.args.forEach(walk);
    } else if (m.type === 'neg' || m.type === 'fact') walk(m.arg);
  };
  walk(n);
  // negative powers like x^(-1)
  return [...new Set(cands.map((c) => Math.round(c * 1e9) / 1e9))].filter((c) => c > lo && c < hi).sort((a, b) => a - b);
}

export function analyze(expr: string, lo = -10, hi = 10): FunctionAnalysis {
  const n = parse(expr);
  const f = (t: number) => evaluate(n, { x: t });
  const d1n = derivative(n);
  const d2n = derivative(d1n);
  const d1 = (t: number) => evaluate(d1n, { x: t });
  const d2 = (t: number) => evaluate(d2n, { x: t });
  const points: KeyPoint[] = [];

  const sing = singularities(n, lo, hi);
  for (const s of sing) {
    const l = oneSidedLimit(f, s, -1);
    const r = oneSidedLimit(f, s, 1);
    if (l.kind === 'finite' && r.kind === 'finite' && Math.abs(l.value - r.value) < 1e-4 && !Number.isFinite(f(s))) {
      points.push({ kind: 'hole', x: s, y: l.value, pretty: `(${pretty(s)}, ${pretty(l.value)})` });
    } else if (l.kind === 'inf' || l.kind === '-inf' || r.kind === 'inf' || r.kind === '-inf') {
      points.push({ kind: 'vertical-asymptote', x: s, y: NaN, pretty: `x = ${pretty(s)}` });
    }
  }
  const near = (x: number) => sing.some((s) => Math.abs(s - x) < 1e-6);

  for (const z of rootsOf(f, lo, hi)) if (!near(z)) points.push({ kind: 'zero', x: z, y: 0, pretty: `(${pretty(z)}, 0)` });
  for (const c of rootsOf(d1, lo, hi)) {
    if (near(c)) continue;
    const l = d1(c - 1e-4);
    const r = d1(c + 1e-4);
    if (l > 0 && r < 0) points.push({ kind: 'max', x: c, y: f(c), pretty: `(${pretty(c)}, ${pretty(f(c))})` });
    else if (l < 0 && r > 0) points.push({ kind: 'min', x: c, y: f(c), pretty: `(${pretty(c)}, ${pretty(f(c))})` });
  }
  for (const c of rootsOf(d2, lo, hi)) {
    if (near(c)) continue;
    const l = d2(c - 1e-4);
    const r = d2(c + 1e-4);
    if (Math.sign(l) !== Math.sign(r) && l !== 0 && r !== 0) points.push({ kind: 'inflection', x: c, y: f(c), pretty: `(${pretty(c)}, ${pretty(f(c))})` });
  }

  // intervals between all breakpoints
  const breaks = [lo, ...points.filter((p) => p.kind !== 'zero').map((p) => p.x), ...rootsOf(d1, lo, hi), ...rootsOf(d2, lo, hi), ...sing, hi]
    .sort((a, b) => a - b)
    .filter((v, i, arr) => i === 0 || v - arr[i - 1] > 1e-6);
  const intervals: IntervalInfo[] = [];
  for (let i = 0; i < breaks.length - 1; i++) {
    const a = breaks[i];
    const b = breaks[i + 1];
    const mid = (a + b) / 2;
    if (!Number.isFinite(f(mid))) continue;
    const info = { from: a, to: b, increasing: d1(mid) > 0, concaveUp: d2(mid) > 0 };
    const prev = intervals[intervals.length - 1];
    if (prev && prev.increasing === info.increasing && prev.concaveUp === info.concaveUp && Math.abs(prev.to - a) < 1e-9 && !near(a)) prev.to = b;
    else intervals.push(info);
  }

  const leftEnd = oneSidedLimit(f, -Infinity, 1);
  const rightEnd = oneSidedLimit(f, Infinity, -1);
  const horizontalAsymptotes: { side: 'left' | 'right'; y: number }[] = [];
  if (leftEnd.kind === 'finite') horizontalAsymptotes.push({ side: 'left', y: leftEnd.value });
  if (rightEnd.kind === 'finite') horizontalAsymptotes.push({ side: 'right', y: rightEnd.value });
  points.sort((a, b) => a.x - b.x);
  return { points, intervals, leftEnd, rightEnd, horizontalAsymptotes };
}

/** Student sketch: per interval [from, to] the choice of increasing / concave up. */
export interface SketchInterval { from: number; to: number; increasing: boolean | null; concaveUp: boolean | null }
export interface SketchAnswer { points: { kind: PointKind; x: number }[]; intervals: SketchInterval[]; leftEnd?: string; rightEnd?: string }
export interface SketchFeedback { ok: boolean; issues: string[]; correctCount: number; total: number }

/** Check a sketch against the true function: key points, monotonicity and convexity per interval, end behaviour. */
export function checkSketch(expr: string, ans: SketchAnswer, lo = -10, hi = 10, tol = 0.15): SketchFeedback {
  const truth = analyze(expr, lo, hi);
  const n = parse(expr);
  const d1n = derivative(n);
  const d2n = derivative(d1n);
  const issues: string[] = [];
  let correct = 0;
  let total = 0;
  const kinds: PointKind[] = ['zero', 'max', 'min', 'inflection', 'vertical-asymptote', 'hole'];
  for (const k of kinds) {
    const real = truth.points.filter((p) => p.kind === k);
    const mine = ans.points.filter((p) => p.kind === k);
    for (const r of real) {
      total++;
      if (mine.some((m) => Math.abs(m.x - r.x) < tol)) correct++;
      else issues.push(`Missing ${label(k)} near x = ${pretty(r.x)}.`);
    }
    for (const m of mine) if (!real.some((r) => Math.abs(m.x - r.x) < tol)) issues.push(`There is no ${label(k)} at x = ${pretty(m.x)}.`);
  }
  for (const iv of ans.intervals) {
    const mid = (iv.from + iv.to) / 2;
    const s1 = evaluate(d1n, { x: mid });
    const s2 = evaluate(d2n, { x: mid });
    if (iv.increasing !== null) {
      total++;
      if ((s1 > 0) === iv.increasing) correct++;
      else issues.push(`On (${pretty(iv.from)}, ${pretty(iv.to)}) f is ${s1 > 0 ? 'increasing' : 'decreasing'}: f'(${pretty(mid)}) = ${pretty(s1)} is ${s1 > 0 ? 'positive' : 'negative'}.`);
    }
    if (iv.concaveUp !== null) {
      total++;
      if ((s2 > 0) === iv.concaveUp) correct++;
      else issues.push(`On (${pretty(iv.from)}, ${pretty(iv.to)}) f is concave ${s2 > 0 ? 'up' : 'down'}: f''(${pretty(mid)}) = ${pretty(s2)}.`);
    }
  }
  const endOk = (given: string | undefined, real: LimitResult, side: string) => {
    if (given === undefined) return;
    total++;
    const g = given.trim().toLowerCase();
    const realText = real.kind === 'finite' ? real.pretty : real.kind === 'inf' ? 'inf' : real.kind === '-inf' ? '-inf' : 'dne';
    const ok = g === realText || (real.kind === 'inf' && ['+inf', 'infinity', '∞'].includes(g)) || (real.kind === 'finite' && Math.abs(Number(g) - real.value) < 1e-3);
    if (ok) correct++; else issues.push(`As x -> ${side}, f(x) -> ${realText}.`);
  };
  endOk(ans.leftEnd, truth.leftEnd, '-inf');
  endOk(ans.rightEnd, truth.rightEnd, '+inf');
  return { ok: issues.length === 0, issues, correctCount: correct, total };
}

function label(k: PointKind): string {
  return { zero: 'zero', max: 'local maximum', min: 'local minimum', inflection: 'inflection point', hole: 'hole', 'vertical-asymptote': 'vertical asymptote' }[k];
}
