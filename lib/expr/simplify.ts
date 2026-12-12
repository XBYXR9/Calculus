import { Node, equalsNode, num } from './ast';
import { evaluate } from './evaluate';

const isVal = (n: Node, v: number): boolean => n.type === 'num' && n.value === v;
const isNum = (n: Node, v?: number): n is { type: 'num'; value: number } =>
  n.type === 'num' && (v === undefined || n.value === v);

function hasVar(n: Node): boolean {
  switch (n.type) {
    case 'var': return true;
    case 'num': case 'const': return false;
    case 'neg': case 'fact': return hasVar(n.arg);
    case 'bin': return hasVar(n.left) || hasVar(n.right);
    case 'call': return n.args.some(hasVar);
  }
}

/**
 * Light algebraic simplification: constant folding (only when the result stays a "nice" number),
 * neutral elements, double negation, x*x -> x^2 and similar. It is not a CAS; equivalence is
 * decided numerically by the checker, this only makes printed answers readable.
 */
export function simplify(n: Node): Node {
  let cur = n;
  for (let i = 0; i < 8; i++) {
    const next = step(cur);
    if (equalsNode(next, cur)) return next;
    cur = next;
  }
  return cur;
}

function niceConst(n: Node): Node | null {
  if (hasVar(n) || n.type === 'num') return null;
  if (n.type === 'const') return null;
  const val = evaluate(n);
  if (!Number.isFinite(val)) return null;
  if (Number.isInteger(val) && Math.abs(val) < 1e12) return num(val);
  return null;
}

function step(n: Node): Node {
  switch (n.type) {
    case 'num': case 'const': case 'var': return n;
    case 'fact': return { type: 'fact', arg: step(n.arg) };
    case 'call': return { type: 'call', fn: n.fn, args: n.args.map(step) };
    case 'neg': {
      const a = step(n.arg);
      if (a.type === 'neg') return a.arg;
      if (isNum(a)) return num(-a.value);
      return { type: 'neg', arg: a };
    }
    case 'bin': {
      const l = step(n.left);
      const r = step(n.right);
      const folded = niceConst({ type: 'bin', op: n.op, left: l, right: r });
      if (folded) return folded;
      switch (n.op) {
        case '+':
          if (isVal(l, 0)) return r;
          if (isVal(r, 0)) return l;
          if (r.type === 'neg') return { type: 'bin', op: '-', left: l, right: r.arg };
          if (isNum(r) && r.value < 0) return { type: 'bin', op: '-', left: l, right: num(-r.value) };
          if (equalsNode(l, r)) return { type: 'bin', op: '*', left: num(2), right: l };
          break;
        case '-':
          if (isVal(r, 0)) return l;
          if (isVal(l, 0)) return { type: 'neg', arg: r };
          if (equalsNode(l, r)) return num(0);
          if (r.type === 'neg') return { type: 'bin', op: '+', left: l, right: r.arg };
          break;
        case '*':
          if (isVal(l, 0) || isVal(r, 0)) return num(0);
          if (isVal(l, 1)) return r;
          if (isVal(r, 1)) return l;
          if (isVal(l, -1)) return { type: 'neg', arg: r };
          if (isVal(r, -1)) return { type: 'neg', arg: l };
          if (l.type === 'neg') return { type: 'neg', arg: { type: 'bin', op: '*', left: l.arg, right: r } };
          if (r.type === 'neg') return { type: 'neg', arg: { type: 'bin', op: '*', left: l, right: r.arg } };
          if (isNum(r) && !isNum(l)) return { type: 'bin', op: '*', left: r, right: l };
          if (isNum(l) && r.type === 'bin' && r.op === '*' && isNum(r.left)) return { type: 'bin', op: '*', left: num(l.value * r.left.value), right: r.right };
          if (equalsNode(l, r)) return { type: 'bin', op: '^', left: l, right: num(2) };
          if (r.type === 'bin' && r.op === '/' && isVal(r.left, 1)) return { type: 'bin', op: '/', left: l, right: r.right };
          if (l.type === 'bin' && l.op === '/' && isVal(l.left, 1)) return { type: 'bin', op: '/', left: r, right: l.right };
          // x^a * x^b
          {
            const bl = l.type === 'bin' && l.op === '^' ? l : null;
            const br = r.type === 'bin' && r.op === '^' ? r : null;
            if (bl && br && equalsNode(bl.left, br.left) && isNum(bl.right) && isNum(br.right)) return { type: 'bin', op: '^', left: bl.left, right: num(bl.right.value + br.right.value) };
            if (bl && equalsNode(bl.left, r) && isNum(bl.right)) return { type: 'bin', op: '^', left: r, right: num(bl.right.value + 1) };
            if (br && equalsNode(br.left, l) && isNum(br.right)) return { type: 'bin', op: '^', left: l, right: num(br.right.value + 1) };
          }
          break;
        case '/':
          if (isVal(l, 0) && !isVal(r, 0)) return num(0);
          if (isVal(r, 1)) return l;
          if (equalsNode(l, r) && !isVal(l, 0)) return num(1);
          if (l.type === 'neg') return { type: 'neg', arg: { type: 'bin', op: '/', left: l.arg, right: r } };
          if (isNum(l) && isNum(r) && Number.isInteger(l.value) && Number.isInteger(r.value)) {
            const g = gcd(Math.abs(l.value), Math.abs(r.value));
            if (g > 1) return { type: 'bin', op: '/', left: num(l.value / g), right: num(r.value / g) };
            if (r.value < 0) return { type: 'bin', op: '/', left: num(-l.value), right: num(-r.value) };
          }
          break;
        case '^':
          if (isVal(r, 0)) return num(1);
          if (isVal(r, 1)) return l;
          if (isVal(l, 1)) return num(1);
          if (l.type === 'bin' && l.op === '^' && isNum(l.right) && isNum(r)) return { type: 'bin', op: '^', left: l.left, right: num(l.right.value * r.value) };
          break;
      }
      return { type: 'bin', op: n.op, left: l, right: r };
    }
  }
}

export function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}
