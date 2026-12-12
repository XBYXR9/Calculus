import { Node } from './ast';

const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4, call: 5, atom: 6, fact: 5 };

function prec(n: Node): number {
  switch (n.type) {
    case 'bin': return PREC[n.op];
    case 'neg': return PREC.neg;
    case 'num': return n.value < 0 ? PREC.neg : PREC.atom;
    case 'fact': return PREC.fact;
    case 'call': return PREC.call;
    default: return PREC.atom;
  }
}

export function formatNumber(x: number): string {
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : x < 0 ? '-inf' : 'undefined';
  if (Number.isInteger(x)) return String(x);
  const r = Math.round(x * 1e10) / 1e10;
  return String(r);
}

/** Plain text form that the parser reads back. */
export function toText(n: Node): string {
  switch (n.type) {
    case 'num': return formatNumber(n.value);
    case 'const': return n.name;
    case 'var': return n.name;
    case 'neg': {
      const s = toText(n.arg);
      return prec(n.arg) <= PREC.neg && n.arg.type !== 'bin' ? `-${s}` : prec(n.arg) < PREC['^'] ? `-(${s})` : `-${s}`;
    }
    case 'fact': {
      const s = toText(n.arg);
      return prec(n.arg) < PREC.atom ? `(${s})!` : `${s}!`;
    }
    case 'call': return `${n.fn}(${n.args.map(toText).join(', ')})`;
    case 'bin': {
      const p = PREC[n.op];
      let l = toText(n.left);
      let r = toText(n.right);
      if (n.op === '^') {
        if (prec(n.left) <= p) l = `(${l})`;
        if (prec(n.right) < p || n.right.type === 'neg' || (n.right.type === 'num' && n.right.value < 0)) r = `(${r})`;
        return `${l}^${r}`;
      }
      if (prec(n.left) < p) l = `(${l})`;
      const rightNeedsParens = prec(n.right) < p || (prec(n.right) === p && (n.op === '-' || n.op === '/')) || n.right.type === 'neg' || (n.right.type === 'num' && n.right.value < 0);
      if (rightNeedsParens) r = `(${r})`;
      if (n.op === '*') {
        // 2x, 3sin(x) look nicer without the star
        if (n.left.type === 'num' && n.left.value >= 0 && (n.right.type === 'var' || n.right.type === 'call' || n.right.type === 'const' || (n.right.type === 'bin' && n.right.op === '^' && n.right.left.type === 'var'))) return `${l}${r}`;
        return `${l}*${r}`;
      }
      return `${l} ${n.op} ${r}`;
    }
  }
}

const LATEX_FN: Record<string, string> = {
  sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot', arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan',
  sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh', ln: '\\ln', exp: '\\exp',
};

function latexNumber(x: number): string {
  if (!Number.isFinite(x)) return x > 0 ? '\\infty' : '-\\infty';
  return formatNumber(x);
}

/** LaTeX form for the math renderer. */
export function toLatex(n: Node): string {
  switch (n.type) {
    case 'num': return latexNumber(n.value);
    case 'const': return n.name === 'pi' ? '\\pi' : n.name === 'e' ? 'e' : '\\infty';
    case 'var': {
      const m = /^([a-zA-Z])_?(\d+)$/.exec(n.name);
      if (m) return `${m[1]}_{${m[2]}}`;
      const greek = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'lambda', 'mu', 'theta', 'xi', 'eta', 'phi', 'rho', 'sigma', 'tau', 'omega'];
      return greek.includes(n.name) ? `\\${n.name}` : n.name;
    }
    case 'neg': {
      const s = toLatex(n.arg);
      return n.arg.type === 'bin' && (n.arg.op === '+' || n.arg.op === '-') ? `-\\left(${s}\\right)` : `-${s}`;
    }
    case 'fact': return prec(n.arg) < PREC.atom ? `\\left(${toLatex(n.arg)}\\right)!` : `${toLatex(n.arg)}!`;
    case 'call': {
      const a = n.args.map(toLatex);
      switch (n.fn) {
        case 'sqrt': return `\\sqrt{${a[0]}}`;
        case 'abs': return `\\left|${a[0]}\\right|`;
        case 'root': return `\\sqrt[${a[0]}]{${a[1]}}`;
        case 'binom': return `\\binom{${a[0]}}{${a[1]}}`;
        case 'floor': return `\\lfloor ${a[0]} \\rfloor`;
        case 'ceil': return `\\lceil ${a[0]} \\rceil`;
        case 'sum': return `\\sum_{${a[1]}=${a[2]}}^{${a[3]}} ${a[0]}`;
        case 'prod': return `\\prod_{${a[1]}=${a[2]}}^{${a[3]}} ${a[0]}`;
        case 'int': return `\\int_{${a[2]}}^{${a[3]}} ${a[0]} \\, d${a[1]}`;
        default: {
          const f = LATEX_FN[n.fn] ?? `\\operatorname{${n.fn}}`;
          return `${f}\\left(${a.join(', ')}\\right)`;
        }
      }
    }
    case 'bin': {
      const p = PREC[n.op];
      if (n.op === '/') return `\\frac{${toLatex(n.left)}}{${toLatex(n.right)}}`;
      let l = toLatex(n.left);
      let r = toLatex(n.right);
      if (n.op === '^') {
        if (n.left.type === 'call' && n.left.fn !== 'abs' && n.left.fn !== 'sqrt' && LATEX_FN[n.left.fn] && n.right.type === 'num') {
          // sin^2(x)
          return `${LATEX_FN[n.left.fn]}^{${r}}\\left(${toLatex(n.left.args[0])}\\right)`;
        }
        if (prec(n.left) <= p || n.left.type === 'call') l = `\\left(${l}\\right)`;
        if (n.left.type === 'call' && (n.left.fn === 'abs' || n.left.fn === 'sqrt')) l = toLatex(n.left);
        if (n.left.type === 'const' && n.left.name === 'e') return `e^{${r}}`;
        return `${l}^{${r}}`;
      }
      if (prec(n.left) < p) l = `\\left(${l}\\right)`;
      if (prec(n.right) < p || (prec(n.right) === p && n.op === '-') || n.right.type === 'neg' || (n.right.type === 'num' && n.right.value < 0)) r = `\\left(${r}\\right)`;
      if (n.op === '*') {
        const implicit = n.left.type === 'num' && (n.right.type === 'var' || n.right.type === 'call' || n.right.type === 'const' || (n.right.type === 'bin' && n.right.op === '^'));
        return implicit ? `${l}${r}` : `${l} \\cdot ${r}`;
      }
      return `${l} ${n.op} ${r}`;
    }
  }
}
