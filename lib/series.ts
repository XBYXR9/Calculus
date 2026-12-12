import { SeqFn, toSeq } from './sequences';
import { recognize } from './numeric';

export function partialSums(a: SeqFn | string, from: number, count: number): number[] {
  const f = toSeq(a);
  const out: number[] = [];
  let s = 0;
  for (let k = from; k < from + count; k++) { s += f(k); out.push(s); }
  return out;
}

/** Estimated lim |a_{n+1}/a_n| (ratio test quantity). */
export function ratioEstimate(a: SeqFn | string): number {
  const f = toSeq(a);
  const ns = [200, 400, 800];
  const vals = ns.map((n) => Math.abs(f(n + 1) / f(n)));
  return extrapolate(vals);
}

/** Estimated limsup |a_n|^(1/n) (root test quantity). Uses logs to avoid overflow. */
export function rootEstimate(a: SeqFn | string): number {
  const f = toSeq(a);
  const ns = [200, 400, 800, 801];
  const vals = ns.map((n) => Math.exp(Math.log(Math.abs(f(n))) / n));
  return Math.max(extrapolate(vals.slice(0, 3)), vals[3]);
}

function extrapolate(vals: number[]): number {
  const [a, b, c] = vals;
  if (![a, b, c].every(Number.isFinite)) return c;
  // values approach L like C/n: Richardson with doubling n
  const r = 2 * c - b;
  return Math.abs(r - c) < 0.05 * (1 + Math.abs(c)) ? r : c;
}

export type Verdict = 'convergent' | 'divergent';
export type SeriesTest =
  | 'term' | 'geometric' | 'harmonic' | 'p-series' | 'telescoping' | 'comparison' | 'limit-comparison' | 'ratio' | 'root' | 'leibniz' | 'condensation' | 'integral' | 'absolute';

export const TEST_NAMES: Record<SeriesTest, string> = {
  term: 'Term test (Thm 5.5: terms must go to 0)',
  geometric: 'Geometric series',
  harmonic: 'Harmonic series',
  'p-series': 'Sum 1/n^s (s > 1 converges)',
  telescoping: 'Telescoping',
  comparison: 'Comparison test (Thm 5.11)',
  'limit-comparison': 'Limit comparison test',
  ratio: 'Ratio test (Thm 5.17)',
  root: 'Root test (Thm 5.15)',
  leibniz: 'Leibniz criterion (Thm 5.6)',
  condensation: 'Cauchy condensation test',
  integral: 'Integral test',
  absolute: 'Absolute convergence (Thm 5.10)',
};

export interface SeriesKey {
  verdict: Verdict;
  absolutely?: boolean;
  tests: SeriesTest[]; // tests that work
  value?: string; // sum if known, as expression text
  reason: string; // one-line justification
  testValue?: string; // e.g. the ratio limit "1/2"
}

export interface SeriesAnswer { verdict: Verdict | null; test: SeriesTest | null; detail: string }

export interface SeriesGrade { verdictOk: boolean; testOk: boolean; detailOk: boolean; messages: string[] }

/** Grade the three parts of a series answer: verdict, test, limit/reason. */
export function gradeSeries(ans: SeriesAnswer, key: SeriesKey, detailCheck: (detail: string) => boolean): SeriesGrade {
  const messages: string[] = [];
  const verdictOk = ans.verdict === key.verdict;
  if (!ans.verdict) messages.push('Say whether the series converges or diverges.');
  else if (!verdictOk) messages.push(`The series is ${key.verdict}, not ${ans.verdict}.`);
  const testOk = !!ans.test && key.tests.includes(ans.test);
  if (!ans.test) messages.push('Name the test you use.');
  else if (!testOk) {
    if (ans.test === 'ratio' || ans.test === 'root') messages.push(`The ${ans.test} test does not decide this one (the limit is 1 or the test does not apply). Try: ${key.tests.map((t) => TEST_NAMES[t]).join(', ')}.`);
    else if (ans.test === 'term' && key.verdict === 'convergent') messages.push('The term test can only show divergence. Terms going to 0 is necessary, not sufficient (harmonic series!).');
    else if (ans.test === 'leibniz' && key.verdict === 'divergent') messages.push('Leibniz can only prove convergence, and it needs an alternating series with a monotone null sequence.');
    else messages.push(`That test does not work here. Working tests: ${key.tests.map((t) => TEST_NAMES[t]).join(', ')}.`);
  }
  const detailOk = detailCheck(ans.detail);
  if (!detailOk) messages.push(key.testValue ? 'The value you computed for the test is not right.' : 'Your limit or reason is missing or not right.');
  return { verdictOk, testOk, detailOk, messages };
}

/** Numeric partial sum hint that also tries to recognise the value. */
export function sumEstimate(a: SeqFn | string, from = 1, terms = 200000): { value: number; pretty: string | null } {
  const f = toSeq(a);
  let s = 0;
  for (let k = from; k < from + terms; k++) s += f(k);
  return { value: s, pretty: recognize(s, 1e-4) };
}

/** Cauchy product coefficients c_n = sum_{k=0}^n a_k b_{n-k}. */
export function cauchyProduct(a: SeqFn, b: SeqFn, count: number): number[] {
  const out: number[] = [];
  for (let n = 0; n < count; n++) {
    let c = 0;
    for (let k = 0; k <= n; k++) c += a(k) * b(n - k);
    out.push(c);
  }
  return out;
}
