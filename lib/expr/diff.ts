import { Node, add, call, contains, div, mul, neg, num, pow, sub } from './ast';
import { simplify } from './simplify';

/**
 * Deliberate mistakes the differentiator can make. Used by the mistake detector:
 * if the student's answer equals a "mutant" derivative we know exactly what went wrong.
 * `at` restricts the mistake to one node (by identity) so we can name it.
 */
export interface DiffMistakes {
  forgetInner?: Node | true; // chain rule: outer'(inner) without * inner'
  productNoSum?: Node | true; // (fg)' = f'g'
  quotientSignFlip?: Node | true; // (f'g + fg')/g^2
  quotientNoSquare?: Node | true; // (f'g - fg')/g
  powerNoDecrement?: Node | true; // (x^n)' = n x^n
  expPowerRule?: Node | true; // (a^x)' = x a^(x-1)
}

function active(m: Node | true | undefined, node: Node): boolean {
  return m === true || m === node;
}

const ONE = num(1);

export function derivative(n: Node, x = 'x', mistakes: DiffMistakes = {}): Node {
  return simplify(d(n, x, mistakes));
}

function d(n: Node, x: string, m: DiffMistakes): Node {
  if (!contains(n, x)) return num(0);
  switch (n.type) {
    case 'num': case 'const': return num(0);
    case 'var': return n.name === x ? ONE : num(0);
    case 'neg': return neg(d(n.arg, x, m));
    case 'fact': return num(NaN);
    case 'bin': {
      const f = n.left;
      const g = n.right;
      switch (n.op) {
        case '+': return add(d(f, x, m), d(g, x, m));
        case '-': return sub(d(f, x, m), d(g, x, m));
        case '*': {
          if (!contains(f, x)) return mul(f, d(g, x, m));
          if (!contains(g, x)) return mul(d(f, x, m), g);
          if (active(m.productNoSum, n)) return mul(d(f, x, m), d(g, x, m));
          return add(mul(d(f, x, m), g), mul(f, d(g, x, m)));
        }
        case '/': {
          if (!contains(g, x)) return div(d(f, x, m), g);
          const top = active(m.quotientSignFlip, n)
            ? add(mul(d(f, x, m), g), mul(f, d(g, x, m)))
            : sub(mul(d(f, x, m), g), mul(f, d(g, x, m)));
          return div(top, active(m.quotientNoSquare, n) ? g : pow(g, num(2)));
        }
        case '^': {
          if (!contains(g, x)) {
            // power rule with chain rule
            const outer = active(m.powerNoDecrement, n) ? mul(g, pow(f, g)) : mul(g, pow(f, sub(g, ONE)));
            if ((f.type === 'var' && f.name === x) || active(m.forgetInner, n)) return outer;
            return mul(outer, d(f, x, m));
          }
          if (!contains(f, x)) {
            // a^g = e^(g ln a)
            if (active(m.expPowerRule, n)) return mul(g, pow(f, sub(g, ONE)));
            const outer = mul(pow(f, g), call('ln', f));
            if (active(m.forgetInner, n)) return outer;
            return mul(outer, d(g, x, m));
          }
          // f^g = e^(g ln f)
          const inner = add(mul(d(g, x, m), call('ln', f)), mul(g, div(d(f, x, m), f)));
          return mul(pow(f, g), inner);
        }
      }
      return num(NaN);
    }
    case 'call': {
      if (n.args.length !== 1) return num(NaN);
      const u = n.args[0];
      const outer = outerDerivative(n.fn, u);
      if (!outer) return num(NaN);
      if (active(m.forgetInner, n) || (u.type === 'var' && u.name === x)) return outer;
      return mul(outer, d(u, x, m));
    }
  }
}

/** f'(u) for f in the function zoo (without the inner derivative). */
export function outerDerivative(fn: string, u: Node): Node | null {
  switch (fn) {
    case 'sin': return call('cos', u);
    case 'cos': return neg(call('sin', u));
    case 'tan': return div(ONE, pow(call('cos', u), num(2)));
    case 'cot': return neg(div(ONE, pow(call('sin', u), num(2))));
    case 'arcsin': return div(ONE, call('sqrt', sub(ONE, pow(u, num(2)))));
    case 'arccos': return neg(div(ONE, call('sqrt', sub(ONE, pow(u, num(2))))));
    case 'arctan': return div(ONE, add(ONE, pow(u, num(2))));
    case 'sinh': return call('cosh', u);
    case 'cosh': return call('sinh', u);
    case 'tanh': return div(ONE, pow(call('cosh', u), num(2)));
    case 'ln': return div(ONE, u);
    case 'exp': return call('exp', u);
    case 'sqrt': return div(ONE, mul(num(2), call('sqrt', u)));
    case 'abs': return call('sgn', u);
    default: return null;
  }
}

/** All composite / product / quotient / power nodes, so the mistake detector can try each one. */
export function interestingNodes(n: Node): Node[] {
  const out: Node[] = [];
  const walk = (m: Node) => {
    if (m.type === 'call') { out.push(m); m.args.forEach(walk); }
    else if (m.type === 'bin') { if (m.op === '*' || m.op === '/' || m.op === '^') out.push(m); walk(m.left); walk(m.right); }
    else if (m.type === 'neg' || m.type === 'fact') walk(m.arg);
  };
  walk(n);
  return out;
}

export function nthDerivative(n: Node, k: number, x = 'x'): Node {
  let cur = n;
  for (let i = 0; i < k; i++) cur = derivative(cur, x);
  return cur;
}
