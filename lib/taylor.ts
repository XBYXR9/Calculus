import { Node, num, mul, pow, sub, add, v, div } from './expr/ast';
import { parse } from './expr/parser';
import { evaluate } from './expr/evaluate';
import { derivative } from './expr/diff';
import { simplify } from './expr/simplify';
import { recognize } from './numeric';

function fact(n: number) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }

/** Taylor coefficients f^(k)(x0)/k! for k = 0..n (symbolic derivatives, numeric values). */
export function taylorCoefficients(expr: string | Node, x0: number, n: number): number[] {
  let cur = typeof expr === 'string' ? parse(expr) : expr;
  const out: number[] = [];
  for (let k = 0; k <= n; k++) {
    out.push(evaluate(cur, { x: x0 }) / fact(k));
    cur = derivative(cur);
  }
  return out;
}

/** T_n(x) as an expression tree. */
export function taylorPolynomial(expr: string | Node, x0: number, n: number): Node {
  const c = taylorCoefficients(expr, x0, n);
  let acc: Node | null = null;
  c.forEach((ck, k) => {
    if (Math.abs(ck) < 1e-13) return;
    const coef = coefNode(ck);
    const base = x0 === 0 ? v('x') : sub(v('x'), num(x0));
    const term = k === 0 ? coef : mul(coef, k === 1 ? base : pow(base, num(k)));
    acc = acc ? add(acc, term) : term;
  });
  return simplify(acc ?? num(0));
}

function coefNode(c: number): Node {
  const r = recognize(c, 1e-9);
  if (r && /^-?\d+\/\d+$/.test(r)) {
    const [p, q] = r.split('/').map(Number);
    return div(num(p), num(q));
  }
  return num(Math.round(c * 1e12) / 1e12);
}

/**
 * Lagrange remainder bound: |R_n(x)| <= max |f^(n+1)(xi)| / (n+1)! * |x - x0|^(n+1),
 * with the max over xi between x0 and x (sampled).
 */
export function lagrangeBound(expr: string | Node, x0: number, x: number, n: number): number {
  let d = typeof expr === 'string' ? parse(expr) : expr;
  for (let k = 0; k <= n; k++) d = derivative(d);
  const lo = Math.min(x0, x);
  const hi = Math.max(x0, x);
  let M = 0;
  for (let i = 0; i <= 400; i++) {
    const t = lo + ((hi - lo) * i) / 400;
    const val = Math.abs(evaluate(d, { x: t }));
    if (Number.isFinite(val)) M = Math.max(M, val);
  }
  return (M / fact(n + 1)) * Math.pow(Math.abs(x - x0), n + 1);
}

/** Smallest n with Lagrange bound below tol ("how many terms for 10^-4 accuracy?"). */
export function termsForAccuracy(expr: string, x0: number, x: number, tol: number, maxN = 30): number | null {
  for (let n = 0; n <= maxN; n++) if (lagrangeBound(expr, x0, x, n) < tol) return n;
  return null;
}

export function evalTaylor(coeffs: number[], x0: number, x: number): number {
  return coeffs.reduce((s, c, k) => s + c * Math.pow(x - x0, k), 0);
}
