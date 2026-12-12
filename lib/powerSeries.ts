import { SeqFn, toSeq } from './sequences';
import { recognize } from './numeric';

/**
 * Numeric radius of convergence for sum a_n (x - x0)^n.
 * Ratio formula (Thm 6.5): r = lim |a_n / a_{n+1}| when all coefficients are non zero.
 * Cauchy-Hadamard (Def 6.1): r = 1 / limsup |a_n|^(1/n), needed for gap series.
 */
export function radiusEstimate(a: SeqFn | string): { radius: number; pretty: string; method: 'root' | 'ratio' } {
  const f = toSeq(a);
  const finiteNonZero = (n: number) => { const v = f(n); return Number.isFinite(v) && v !== 0; };
  // largest N (up to 800) where a_N, a_{N+1} are still representable
  let N = 0;
  for (const cand of [800, 400, 200, 140, 100, 70, 40]) {
    if (finiteNonZero(cand) && finiteNonZero(cand + 1) && finiteNonZero(cand / 2) && finiteNonZero(cand / 2 + 1)) { N = cand; break; }
  }
  const allNonZero = N > 0 && [N - 3, N - 2, N - 1].every(finiteNonZero);
  if (allNonZero) {
    const q = (n: number) => Math.abs(f(n) / f(n + 1));
    const r1 = q(N / 2);
    const r2 = q(N);
    const r = Math.abs(2 * r2 - r1 - r2) < 0.1 * (1 + r2) ? 2 * r2 - r1 : r2;
    if (r2 > 1e5 || r > 1e5 || (r2 > 20 && r2 > 1.6 * r1)) return { radius: Infinity, pretty: 'inf', method: 'ratio' };
    if (r2 < 1e-5 || (r2 < 0.05 && r2 < r1 / 1.6)) return { radius: 0, pretty: '0', method: 'ratio' };
    if (Number.isFinite(r) && r > 0) return { radius: r, pretty: recognize(r, 2e-3) ?? String(Math.round(r * 1e4) / 1e4), method: 'ratio' };
  }
  // root formula with limsup over a window (works for gap series)
  let best = 0;
  let any = false;
  for (let n = 40; n <= 1200; n++) {
    const val = Math.abs(f(n));
    if (val === 0) continue;
    if (!Number.isFinite(val)) { best = Infinity; any = true; break; }
    any = true;
    const r = Math.exp(Math.log(val) / n);
    if (n > 300 && r > best) best = r;
  }
  if (!any || best < 1e-3) return { radius: Infinity, pretty: 'inf', method: 'root' };
  if (best > 1e3) return { radius: 0, pretty: '0', method: 'root' };
  const radius = 1 / best;
  return { radius, pretty: recognize(radius, 5e-3) ?? String(Math.round(radius * 1e4) / 1e4), method: 'root' };
}

export type Endpoint = 'converges' | 'diverges';

export interface IntervalKey { center: number; radius: number; left: Endpoint; right: Endpoint }

export function intervalText(k: IntervalKey): string {
  if (k.radius === Infinity) return '(-inf, inf)';
  if (k.radius === 0) return `{${k.center}}`;
  const l = k.center - k.radius;
  const r = k.center + k.radius;
  return `${k.left === 'converges' ? '[' : '('}${fmt(l)}, ${fmt(r)}${k.right === 'converges' ? ']' : ')'}`;
}

const fmt = (x: number) => recognize(x) ?? String(x);
