// Expression tree used by every engine in lib/. No UI imports allowed in lib/.

export type BinOp = '+' | '-' | '*' | '/' | '^';

export type Node =
  | { type: 'num'; value: number }
  | { type: 'const'; name: 'pi' | 'e' | 'inf' }
  | { type: 'var'; name: string }
  | { type: 'bin'; op: BinOp; left: Node; right: Node }
  | { type: 'neg'; arg: Node }
  | { type: 'call'; fn: string; args: Node[] }
  | { type: 'fact'; arg: Node };

export const num = (value: number): Node => ({ type: 'num', value });
export const v = (name: string): Node => ({ type: 'var', name });
export const bin = (op: BinOp, left: Node, right: Node): Node => ({ type: 'bin', op, left, right });
export const add = (a: Node, b: Node) => bin('+', a, b);
export const sub = (a: Node, b: Node) => bin('-', a, b);
export const mul = (a: Node, b: Node) => bin('*', a, b);
export const div = (a: Node, b: Node) => bin('/', a, b);
export const pow = (a: Node, b: Node) => bin('^', a, b);
export const neg = (a: Node): Node => ({ type: 'neg', arg: a });
export const call = (fn: string, ...args: Node[]): Node => ({ type: 'call', fn, args });

/** Functions of one argument that the parser knows. Aliases map to a canonical name. */
export const FUNCTIONS: Record<string, string> = {
  sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot',
  arcsin: 'arcsin', asin: 'arcsin', arccos: 'arccos', acos: 'arccos', arctan: 'arctan', atan: 'arctan',
  sinh: 'sinh', cosh: 'cosh', tanh: 'tanh',
  ln: 'ln', log: 'ln', exp: 'exp', sqrt: 'sqrt', abs: 'abs', floor: 'floor', ceil: 'ceil', sgn: 'sgn', sign: 'sgn',
};

/** Functions with several arguments: sum(expr, k, a, b), prod(...), int(expr, x, a, b), root(n, x), binom(n, k). */
export const MULTI_FUNCTIONS = new Set(['sum', 'prod', 'int', 'root', 'binom', 'max', 'min']);

export function equalsNode(a: Node, b: Node): boolean {
  if (a.type !== b.type) return false;
  switch (a.type) {
    case 'num': return a.value === (b as typeof a).value;
    case 'const': return a.name === (b as typeof a).name;
    case 'var': return a.name === (b as typeof a).name;
    case 'neg': return equalsNode(a.arg, (b as typeof a).arg);
    case 'fact': return equalsNode(a.arg, (b as typeof a).arg);
    case 'bin': {
      const bb = b as typeof a;
      return a.op === bb.op && equalsNode(a.left, bb.left) && equalsNode(a.right, bb.right);
    }
    case 'call': {
      const bb = b as typeof a;
      return a.fn === bb.fn && a.args.length === bb.args.length && a.args.every((x, i) => equalsNode(x, bb.args[i]));
    }
  }
}

/** Free variables of an expression (bound variables of sum/prod/int are excluded). */
export function freeVars(n: Node, bound: Set<string> = new Set()): Set<string> {
  const out = new Set<string>();
  const walk = (m: Node, b: Set<string>) => {
    switch (m.type) {
      case 'var': if (!b.has(m.name)) out.add(m.name); break;
      case 'bin': walk(m.left, b); walk(m.right, b); break;
      case 'neg': case 'fact': walk(m.arg, b); break;
      case 'call':
        if ((m.fn === 'sum' || m.fn === 'prod' || m.fn === 'int') && m.args.length === 4 && m.args[1].type === 'var') {
          const nb = new Set(b); nb.add(m.args[1].name);
          walk(m.args[0], nb); walk(m.args[2], b); walk(m.args[3], b);
        } else m.args.forEach((a) => walk(a, b));
        break;
      default: break;
    }
  };
  walk(n, bound);
  return out;
}

export function contains(n: Node, varName: string): boolean {
  return freeVars(n).has(varName);
}
