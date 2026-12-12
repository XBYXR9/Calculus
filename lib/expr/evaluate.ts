import { Node } from './ast';
import { parse } from './parser';

export type Env = Record<string, number>;

function factorial(n: number): number {
  if (n < 0 || !Number.isFinite(n)) return NaN;
  if (Math.abs(n - Math.round(n)) > 1e-9) return gamma(n + 1);
  let r = 1;
  for (let i = 2; i <= Math.round(n); i++) r *= i;
  return r;
}

// Lanczos approximation, good enough for non-integer factorials
function gamma(z: number): number {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  z -= 1;
  let x = c[0];
  for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
  const t = z + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}

/** Real power that also handles odd roots of negative numbers, like (-8)^(1/3) = -2. */
export function realPow(a: number, b: number): number {
  if (a >= 0 || Number.isInteger(b)) return Math.pow(a, b);
  for (let q = 1; q <= 15; q += 2) {
    const p = b * q;
    if (Math.abs(p - Math.round(p)) < 1e-12) {
      const r = Math.pow(-a, b);
      return Math.round(p) % 2 === 0 ? r : -r;
    }
  }
  return NaN;
}

function simpson(f: (t: number) => number, a: number, b: number, n = 400): number {
  if (a === b) return 0;
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

export function evaluate(n: Node, env: Env = {}): number {
  switch (n.type) {
    case 'num': return n.value;
    case 'const': return n.name === 'pi' ? Math.PI : n.name === 'e' ? Math.E : Infinity;
    case 'var': {
      if (n.name in env) return env[n.name];
      if (n.name === 'i') return NaN;
      return NaN;
    }
    case 'neg': return -evaluate(n.arg, env);
    case 'fact': return factorial(evaluate(n.arg, env));
    case 'bin': {
      const a = evaluate(n.left, env);
      const b = evaluate(n.right, env);
      switch (n.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b === 0 ? (a === 0 ? NaN : a / b) : a / b;
        case '^': return realPow(a, b);
      }
      return NaN;
    }
    case 'call': return evalCall(n.fn, n.args, env);
  }
}

function evalCall(fn: string, args: Node[], env: Env): number {
  if (fn === 'sum' || fn === 'prod') {
    if (args.length !== 4 || args[1].type !== 'var') return NaN;
    const k = args[1].name;
    const lo = Math.round(evaluate(args[2], env));
    const hiRaw = evaluate(args[3], env);
    const hi = hiRaw === Infinity ? lo + 20000 : Math.round(hiRaw);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi - lo > 200000) return NaN;
    let acc = fn === 'sum' ? 0 : 1;
    for (let i = lo; i <= hi; i++) {
      const t = evaluate(args[0], { ...env, [k]: i });
      acc = fn === 'sum' ? acc + t : acc * t;
    }
    return acc;
  }
  if (fn === 'int') {
    if (args.length !== 4 || args[1].type !== 'var') return NaN;
    const x = args[1].name;
    const a = evaluate(args[2], env);
    const b = evaluate(args[3], env);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
    return simpson((t) => evaluate(args[0], { ...env, [x]: t }), a, b);
  }
  const vals = args.map((a) => evaluate(a, env));
  const x = vals[0];
  switch (fn) {
    case 'sin': return Math.sin(x);
    case 'cos': return Math.cos(x);
    case 'tan': return Math.abs(Math.cos(x)) < 1e-14 ? NaN : Math.tan(x);
    case 'cot': return Math.abs(Math.sin(x)) < 1e-14 ? NaN : Math.cos(x) / Math.sin(x);
    case 'arcsin': return Math.asin(x);
    case 'arccos': return Math.acos(x);
    case 'arctan': return Math.atan(x);
    case 'sinh': return Math.sinh(x);
    case 'cosh': return Math.cosh(x);
    case 'tanh': return Math.tanh(x);
    case 'ln': return x > 0 ? Math.log(x) : x === 0 ? -Infinity : NaN;
    case 'exp': return Math.exp(x);
    case 'sqrt': return x >= 0 ? Math.sqrt(x) : NaN;
    case 'abs': return Math.abs(x);
    case 'floor': return Math.floor(x);
    case 'ceil': return Math.ceil(x);
    case 'sgn': return Math.sign(x);
    case 'root': return realPow(vals[1], 1 / vals[0]);
    case 'binom': {
      const [nn, kk] = vals;
      if (kk < 0 || kk > nn) return 0;
      return factorial(nn) / (factorial(kk) * factorial(nn - kk));
    }
    case 'max': return Math.max(...vals);
    case 'min': return Math.min(...vals);
  }
  return NaN;
}

/** Compile an expression string or tree into a fast function of one variable. */
export function compile1(expr: string | Node, varName = 'x'): (t: number) => number {
  const node = typeof expr === 'string' ? parse(expr) : expr;
  return (t: number) => {
    try {
      return evaluate(node, { [varName]: t });
    } catch {
      return NaN;
    }
  };
}

export function compileN(expr: string | Node): (env: Env) => number {
  const node = typeof expr === 'string' ? parse(expr) : expr;
  return (env: Env) => {
    try {
      return evaluate(node, env);
    } catch {
      return NaN;
    }
  };
}
