import { tryParse } from './expr/parser';
import { evaluate } from './expr/evaluate';
import { derivative } from './expr/diff';
import { Node } from './expr/ast';

export interface OdeSpec {
  /** right-hand side y' = F(x, y) for first-order problems, written with variables x and y */
  rhs?: string;
  /** for higher order: residual L(y) - b(x) written in terms of y, y1 (= y'), y2 (= y''), ... and x */
  residual?: string;
  order: number;
  initial?: { x0: number; values: number[] }; // y(x0), y'(x0), ...
  domain: [number, number]; // where to test
}

export interface OdeCheck { ok: boolean; message: string }

/** Plug the student's y(x) into the ODE and the initial conditions. */
export function checkOdeSolution(answer: string, spec: OdeSpec): OdeCheck {
  const p = tryParse(answer);
  if (!p.ok) return { ok: false, message: `I can't read that: ${p.error}` };
  const ders: Node[] = [p.node];
  for (let k = 1; k <= Math.max(spec.order, 1); k++) ders.push(derivative(ders[k - 1], 'x'));
  const [lo, hi] = spec.domain;
  let tested = 0;
  for (let i = 0; i <= 40; i++) {
    const x = lo + ((hi - lo) * (i + 0.37)) / 41;
    const env: Record<string, number> = { x };
    ders.forEach((d, k) => { env[k === 0 ? 'y' : `y${k}`] = evaluate(d, { x }); });
    if (Object.values(env).some((val) => !Number.isFinite(val))) continue;
    tested++;
    let res: number;
    if (spec.rhs) {
      const r = tryParse(spec.rhs);
      if (!r.ok) throw new Error('bad rhs');
      res = env.y1 - evaluate(r.node, env);
    } else {
      const r = tryParse(spec.residual!);
      if (!r.ok) throw new Error('bad residual');
      res = evaluate(r.node, env);
    }
    if (Math.abs(res) > 1e-5 * (1 + Math.abs(env.y1 ?? 0) + Math.abs(env.y))) {
      return { ok: false, message: `Your y does not satisfy the equation: at x = ${round(x)} the two sides differ by ${round(res)}.` };
    }
  }
  if (tested < 5) return { ok: false, message: 'Your function is not defined on the interval where the solution lives.' };
  if (spec.initial) {
    const { x0, values } = spec.initial;
    for (let k = 0; k < values.length; k++) {
      const val = evaluate(ders[k], { x: x0 });
      if (!(Math.abs(val - values[k]) < 1e-6 * (1 + Math.abs(values[k])))) {
        const name = k === 0 ? 'y' : `y${"'".repeat(k)}`;
        return { ok: false, message: `The equation is fine, but the initial condition fails: ${name}(${x0}) = ${round(val)}, it should be ${values[k]}. Fix the constant.` };
      }
    }
  }
  return { ok: true, message: 'Correct! Your function satisfies the equation' + (spec.initial ? ' and the initial condition.' : '.') };
}

const round = (x: number) => String(Math.round(x * 1e5) / 1e5);

/** Roots of a real polynomial (characteristic polynomial) by Durand-Kerner. Coefficients from highest degree. */
export function polyRoots(coeffs: number[]): { re: number; im: number }[] {
  const lead = coeffs[0];
  const c = coeffs.map((v) => v / lead);
  const n = c.length - 1;
  let roots = Array.from({ length: n }, (_, k) => ({ re: Math.cos((2 * Math.PI * k) / n + 0.4) * 0.9, im: Math.sin((2 * Math.PI * k) / n + 0.4) * 0.9 }));
  const mulC = (a: { re: number; im: number }, b: { re: number; im: number }) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
  const evalP = (z: { re: number; im: number }) => {
    let r = { re: 1, im: 0 };
    for (let i = 1; i <= n; i++) { r = mulC(r, z); r = { re: r.re + c[i], im: r.im }; }
    return r;
  };
  for (let it = 0; it < 500; it++) {
    roots = roots.map((z, i) => {
      let den = { re: 1, im: 0 };
      roots.forEach((w, j) => { if (i !== j) den = mulC(den, { re: z.re - w.re, im: z.im - w.im }); });
      const num = evalP(z);
      const d2 = den.re * den.re + den.im * den.im || 1e-30;
      const q = { re: (num.re * den.re + num.im * den.im) / d2, im: (num.im * den.re - num.re * den.im) / d2 };
      return { re: z.re - q.re, im: z.im - q.im };
    });
  }
  return roots.map((z) => ({ re: Math.round(z.re * 1e6) / 1e6, im: Math.round(z.im * 1e6) / 1e6 }));
}

/** Fundamental system as text for constant-coefficient ODEs (characteristic polynomial recipe). */
export function fundamentalSystem(coeffs: number[]): string[] {
  const roots = polyRoots(coeffs);
  const groups: { re: number; im: number; mult: number }[] = [];
  for (const r of roots) {
    const g = groups.find((q) => Math.abs(q.re - r.re) < 1e-3 && Math.abs(q.im - r.im) < 1e-3);
    if (g) g.mult++; else groups.push({ ...r, mult: 1 });
  }
  const out: string[] = [];
  const fmt = (v: number) => String(Math.round(v * 1000) / 1000);
  for (const g of groups) {
    if (g.im < -1e-6) continue; // use the conjugate with positive imaginary part
    for (let k = 0; k < g.mult; k++) {
      const xk = k === 0 ? '' : k === 1 ? 'x*' : `x^${k}*`;
      const ex = Math.abs(g.re) < 1e-9 ? '' : `exp(${fmt(g.re)}*x)`;
      if (Math.abs(g.im) < 1e-6) out.push(`${xk}${ex || '1'}`.replace(/\*$/, ''));
      else {
        out.push(`${xk}${ex ? ex + '*' : ''}cos(${fmt(g.im)}*x)`);
        out.push(`${xk}${ex ? ex + '*' : ''}sin(${fmt(g.im)}*x)`);
      }
    }
  }
  return out;
}
