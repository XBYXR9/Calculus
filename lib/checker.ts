import { Node, freeVars, equalsNode } from './expr/ast';
import { Env, evaluate } from './expr/evaluate';
import { tryParse } from './expr/parser';
import { toText } from './expr/print';
import { simplify } from './expr/simplify';
import { derivative } from './expr/diff';
import { rng } from './rng';
import { formatNumber } from './expr/print';

export interface CheckOptions {
  /** variables that may appear; defaults to the reference's free variables (or x) */
  vars?: string[];
  /** sampling box for each variable */
  domain?: [number, number];
  /** allow answer = reference + constant (antiderivatives) */
  upToConstant?: boolean;
  /** integer variables (sequences): sample only positive integers */
  integerVars?: string[];
  tolerance?: number;
}

export type CheckResult =
  | { ok: true; message: string; equivalentForm: boolean }
  | { ok: false; message: string; counterexample?: { point: Env; yours: number; correct: number }; parseError?: boolean };

const fmtPoint = (env: Env) =>
  Object.entries(env).map(([k, v]) => `${k} = ${formatNumber(Math.round(v * 1e6) / 1e6)}`).join(', ');

function samplePoints(vars: string[], opts: CheckOptions, seed: number): Env[] {
  const r = rng(seed);
  const [lo, hi] = opts.domain ?? [-4, 4];
  const edges = [0, 1, -1, 0.5, -0.5, 2, -2, 0.001, -0.001, 3.7, 10, -10, 100];
  const pts: Env[] = [];
  const intVars = new Set(opts.integerVars ?? []);
  const mk = (pick: (name: string) => number): Env => Object.fromEntries(vars.map((name) => [name, pick(name)]));
  for (const e of edges) pts.push(mk((name) => (intVars.has(name) ? Math.max(1, Math.round(Math.abs(e) * 3) + 1) : e)));
  for (let i = 0; i < 60; i++) pts.push(mk((name) => (intVars.has(name) ? r.int(1, 60) : r.range(lo, hi))));
  for (let i = 0; i < 10; i++) pts.push(mk((name) => (intVars.has(name) ? r.int(100, 3000) : r.range(-30, 30))));
  return pts;
}

function closeEnough(a: number, b: number, tol: number) {
  if (a === b) return true;
  return Math.abs(a - b) <= tol * (1 + Math.max(Math.abs(a), Math.abs(b)));
}

/** Compare two expression trees by evaluation at many points (plus a symbolic fast path). */
export function compareNodes(user: Node, ref: Node, opts: CheckOptions = {}): CheckResult {
  const tol = opts.tolerance ?? 1e-6;
  const refVars = [...freeVars(ref)];
  const userVars = [...freeVars(user)];
  const allowed = opts.vars ?? (refVars.length ? refVars : ['x']);
  const unknown = userVars.filter((u) => !allowed.includes(u) && u !== 'C');
  if (unknown.length) {
    return { ok: false, message: `Your answer uses ${unknown.join(', ')}, but this problem only has ${allowed.join(', ')}.` };
  }
  const vars = [...new Set([...allowed, ...userVars.filter((u) => u === 'C')])];
  if (equalsNode(simplify(user), simplify(ref))) return { ok: true, message: 'Correct!', equivalentForm: false };
  const pts = samplePoints(vars, opts, 7);
  let common = 0;
  let onlyRef = 0;
  let offset: number | null = null;
  for (const p0 of pts) {
    const p = { ...p0, C: 0 };
    const a = evaluate(user, p);
    const b = evaluate(ref, p);
    const fa = Number.isFinite(a);
    const fb = Number.isFinite(b);
    if (fb && !fa) { onlyRef++; continue; }
    if (!fa || !fb) continue;
    if (Math.abs(b) > 1e12) continue;
    common++;
    if (opts.upToConstant) {
      const diff = a - b;
      if (offset === null) offset = diff;
      else if (!closeEnough(diff, offset, tol * 10)) {
        return { ok: false, message: `Not quite. Your answer and a correct antiderivative do not differ by a constant: their difference changes from point to point.`, counterexample: { point: p0, yours: a, correct: b + offset } };
      }
    } else if (!closeEnough(a, b, tol)) {
      return {
        ok: false,
        message: `Not quite. At ${fmtPoint(p0)} your answer gives ${formatNumber(Math.round(a * 1e6) / 1e6)}, but the correct value is ${formatNumber(Math.round(b * 1e6) / 1e6)}.`,
        counterexample: { point: p0, yours: a, correct: b },
      };
    }
  }
  if (common < 5) {
    if (onlyRef > 5) return { ok: false, message: 'Your expression is undefined at points where the answer is defined. Check for division by zero or a log/root of a negative number.' };
    return { ok: false, message: 'I could not evaluate your answer at enough points. Check the syntax.' };
  }
  if (onlyRef > 5) {
    return { ok: false, message: `Your answer agrees where both are defined, but yours is undefined in places where the answer is defined (for example ${domainExample(user, ref, pts)}). Watch the domain, e.g. ln(x^2) vs 2 ln(x).` };
  }
  const same = toText(simplify(user)) === toText(simplify(ref));
  return {
    ok: true,
    equivalentForm: !same,
    message: same ? 'Correct!' : `Correct! Your form ${toText(user)} is equivalent to ${toText(simplify(ref))}.`,
  };
}

function domainExample(user: Node, ref: Node, pts: Env[]): string {
  for (const p of pts) {
    if (Number.isFinite(evaluate(ref, p)) && !Number.isFinite(evaluate(user, p))) return fmtPoint(p);
  }
  return 'some points';
}

/** Check a typed answer against a reference expression string. */
export function checkExpression(answer: string, reference: string | Node, opts: CheckOptions = {}): CheckResult {
  const u = tryParse(answer);
  if (!u.ok) return { ok: false, message: `I can't read that: ${u.error}`, parseError: true };
  const ref = typeof reference === 'string' ? tryParse(reference) : { ok: true as const, node: reference };
  if (!ref.ok) throw new Error(`Bad reference expression: ${reference}`);
  return compareNodes(u.node, ref.node, opts);
}

/** Antiderivative check: differentiate the answer and compare with the integrand. */
export function checkAntiderivative(answer: string, integrand: string, x = 'x', opts: CheckOptions = {}): CheckResult {
  const u = tryParse(answer);
  if (!u.ok) return { ok: false, message: `I can't read that: ${u.error}`, parseError: true };
  const ig = tryParse(integrand);
  if (!ig.ok) throw new Error(`Bad integrand ${integrand}`);
  const du = derivative(u.node, x);
  const res = compareNodes(du, ig.node, { ...opts, vars: [x] });
  if (res.ok) {
    const hasC = freeVars(u.node).has('C');
    return { ok: true, equivalentForm: false, message: hasC ? 'Correct! Differentiating your answer gives back the integrand.' : 'Correct! Differentiating your answer gives back the integrand. (In the exam, write + C for an indefinite integral.)' };
  }
  return { ok: false, message: `Differentiate your answer: you get ${toText(du)}, which is not the integrand ${integrand}.${res.counterexample ? ` At ${fmtPoint(res.counterexample.point)} it gives ${round(res.counterexample.yours)} instead of ${round(res.counterexample.correct)}.` : ''}`, counterexample: res.counterexample };
}

const round = (x: number) => formatNumber(Math.round(x * 1e6) / 1e6);

/** Numbers: accept 1/2, 0.5, pi/2 etc. */
export function checkNumber(answer: string, correct: number, tol = 1e-6): CheckResult {
  const u = tryParse(answer);
  if (!u.ok) return { ok: false, message: `I can't read that: ${u.error}`, parseError: true };
  const val = evaluate(u.node, {});
  if (Number.isNaN(val)) return { ok: false, message: 'Your answer should be a number (no variables).' };
  if (closeEnough(val, correct, tol)) return { ok: true, equivalentForm: false, message: 'Correct!' };
  const hint = closeEnough(-val, correct, tol) ? ' Only the sign is off.' : val > correct ? ' Your value is too big.' : ' Your value is too small.';
  return { ok: false, message: `Your value is ${round(val)}, which is not right.${hint}` };
}
