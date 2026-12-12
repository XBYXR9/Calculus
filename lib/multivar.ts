import { Node } from './expr/ast';
import { parse } from './expr/parser';
import { evaluate, Env } from './expr/evaluate';
import { derivative } from './expr/diff';

export function gradient(expr: string | Node, vars: string[]): Node[] {
  const n = typeof expr === 'string' ? parse(expr) : expr;
  return vars.map((v) => derivative(n, v));
}

export function hessian(expr: string | Node, vars: string[]): Node[][] {
  const g = gradient(expr, vars);
  return g.map((gi) => vars.map((v) => derivative(gi, v)));
}

export type CriticalType = 'local min' | 'local max' | 'saddle point' | 'no decision';

/** Classify a critical point by the definiteness of the Hessian (Thm 11.17, 24/25). Uses Sylvester for 2x2 / 3x3. */
export function classifyCritical(expr: string, vars: string[], point: Env): { type: CriticalType; hessian: number[][]; gradientZero: boolean; det: number } {
  const H = hessian(expr, vars).map((row) => row.map((e) => evaluate(e, point)));
  const g = gradient(expr, vars).map((e) => evaluate(e, point));
  const gradientZero = g.every((c) => Math.abs(c) < 1e-8);
  const minors = H.map((_, k) => det(H.slice(0, k + 1).map((r) => r.slice(0, k + 1))));
  const d = minors[minors.length - 1];
  let type: CriticalType = 'no decision';
  if (minors.every((m) => m > 1e-12)) type = 'local min';
  else if (minors.every((m, k) => (k % 2 === 0 ? m < -1e-12 : m > 1e-12))) type = 'local max';
  else if (Math.abs(d) > 1e-12) type = vars.length === 2 && d < 0 ? 'saddle point' : indefinite(H) ? 'saddle point' : 'no decision';
  return { type, hessian: H, gradientZero, det: d };
}

function indefinite(H: number[][]): boolean {
  // check signs of quadratic form on unit vectors and diagonals
  const n = H.length;
  let pos = false;
  let negv = false;
  const vecs: number[][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const s of [1, -1]) { const vv = Array(n).fill(0); vv[i] += 1; vv[j] += s; vecs.push(vv); }
  for (const vv of vecs) {
    let q = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) q += vv[i] * H[i][j] * vv[j];
    if (q > 1e-12) pos = true;
    if (q < -1e-12) negv = true;
  }
  return pos && negv;
}

export function det(M: number[][]): number {
  const n = M.length;
  if (n === 1) return M[0][0];
  if (n === 2) return M[0][0] * M[1][1] - M[0][1] * M[1][0];
  let s = 0;
  for (let j = 0; j < n; j++) {
    const minor = M.slice(1).map((r) => r.filter((_, c) => c !== j));
    s += (j % 2 ? -1 : 1) * M[0][j] * det(minor);
  }
  return s;
}

/** Numeric critical points of f(x, y) on a box (grid + Newton refinement). */
export function criticalPoints2D(expr: string, box: [number, number, number, number] = [-3, 3, -3, 3]): Env[] {
  const [gx, gy] = gradient(expr, ['x', 'y']);
  const H = hessian(expr, ['x', 'y']);
  const out: Env[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) for (let j = 0; j <= steps; j++) {
    let x = box[0] + ((box[1] - box[0]) * i) / steps;
    let y = box[2] + ((box[3] - box[2]) * j) / steps;
    for (let it = 0; it < 30; it++) {
      const p = { x, y };
      const a = evaluate(gx, p);
      const b = evaluate(gy, p);
      const h11 = evaluate(H[0][0], p), h12 = evaluate(H[0][1], p), h22 = evaluate(H[1][1], p);
      const dt = h11 * h22 - h12 * h12;
      if (!Number.isFinite(dt) || Math.abs(dt) < 1e-14) break;
      x -= (h22 * a - h12 * b) / dt;
      y -= (-h12 * a + h11 * b) / dt;
    }
    const p = { x, y };
    if (Math.abs(evaluate(gx, p)) < 1e-9 && Math.abs(evaluate(gy, p)) < 1e-9 && x >= box[0] && x <= box[1] && y >= box[2] && y <= box[3]) {
      if (!out.some((q) => Math.hypot(q.x - x, q.y - y) < 1e-5)) out.push({ x: Math.round(x * 1e8) / 1e8, y: Math.round(y * 1e8) / 1e8 });
    }
  }
  return out;
}
