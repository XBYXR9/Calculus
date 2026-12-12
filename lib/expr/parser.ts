import { FUNCTIONS, MULTI_FUNCTIONS, Node } from './ast';

export class ParseError extends Error {
  constructor(message: string, public position: number) {
    super(message);
  }
}

type Tok =
  | { k: 'num'; v: number; p: number }
  | { k: 'id'; v: string; p: number }
  | { k: 'op'; v: string; p: number }
  | { k: 'end'; p: number };

const UNICODE: Record<string, string> = {
  'π': 'pi', '∞': 'inf', '·': '*', '×': '*', '÷': '/', '−': '-', '–': '-', '—': '-', '√': 'sqrt',
  '²': '^2', '³': '^3', 'ⁿ': '^n', '⁻¹': '^(-1)', '∑': 'sum', '∏': 'prod', '∫': 'int', 'ℯ': 'e',
};

/** Normalise user text: unicode symbols, ** for powers, German decimal comma inside numbers. */
export function normalizeInput(src: string): string {
  let s = src;
  for (const [k, val] of Object.entries(UNICODE)) s = s.split(k).join(val);
  s = s.replace(/\*\*/g, '^');
  s = s.replace(/(\d),(\d)/g, (m, a, b, off, str: string) => {
    // only treat as decimal comma when not inside a function argument list
    const before = str.slice(0, off);
    const open = (before.match(/\(/g) || []).length - (before.match(/\)/g) || []).length;
    return open > 0 ? m : `${a}.${b}`;
  });
  return s.trim();
}

function tokenize(src: string): Tok[] {
  const s = normalizeInput(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t' || c === '\n') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      // scientific notation like 1e-4 (only when followed by digit or sign+digit)
      if (s[j] === 'E' || (s[j] === 'e' && /[0-9]/.test(s[j + 1] ?? '') && /[0-9]/.test(s[j - 1]))) {
        let k = j + 1;
        if (s[k] === '+' || s[k] === '-') k++;
        if (/[0-9]/.test(s[k] ?? '')) { j = k; while (j < s.length && /[0-9]/.test(s[j])) j++; }
      }
      const txt = s.slice(i, j);
      const val = Number(txt);
      if (Number.isNaN(val)) throw new ParseError(`"${txt}" is not a number`, i);
      out.push({ k: 'num', v: val, p: i });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < s.length && /[A-Za-z_0-9]/.test(s[j])) j++;
      out.push({ k: 'id', v: s.slice(i, j), p: i });
      i = j;
      continue;
    }
    if ('+-*/^()[]{},!|='.includes(c)) { out.push({ k: 'op', v: c, p: i }); i++; continue; }
    throw new ParseError(`I don't understand the symbol "${c}"`, i);
  }
  out.push({ k: 'end', p: s.length });
  return out;
}

const CONSTS = new Set(['pi', 'e', 'inf', 'infinity', 'oo']);

/** Split an identifier like "xy" or "2pix" into known pieces: function names, constants, single letters. */
function splitIdentifier(id: string): string[] {
  if (FUNCTIONS[id] || MULTI_FUNCTIONS.has(id) || CONSTS.has(id)) return [id];
  if (/^[a-zA-Z]_?\d+$/.test(id)) return [id]; // a_1, x2 as a single variable
  const names = [...Object.keys(FUNCTIONS), ...MULTI_FUNCTIONS, 'infinity', 'inf', 'pi', 'e'].sort((a, b) => b.length - a.length);
  const parts: string[] = [];
  let i = 0;
  while (i < id.length) {
    const hit = names.find((n) => id.startsWith(n, i));
    if (hit) { parts.push(hit); i += hit.length; } else { parts.push(id[i]); i++; }
  }
  return parts;
}

export function parse(src: string): Node {
  const raw = tokenize(src);
  // expand identifiers into pieces
  const toks: Tok[] = [];
  for (const t of raw) {
    if (t.k === 'id') for (const piece of splitIdentifier(t.v)) toks.push({ k: 'id', v: piece, p: t.p });
    else toks.push(t);
  }
  let pos = 0;
  const absDepth: number[] = [];
  const peek = () => toks[pos];
  const next = () => toks[pos++];
  const isOp = (t: Tok, v: string) => t.k === 'op' && t.v === v;
  const expectOp = (v: string) => {
    const t = next();
    if (!isOp(t, v)) throw new ParseError(`Expected "${v}"`, t.p);
  };

  function parseExpr(): Node {
    let left = parseTerm();
    for (;;) {
      const t = peek();
      if (isOp(t, '+') || isOp(t, '-')) {
        next();
        const right = parseTerm();
        left = { type: 'bin', op: t.k === 'op' && t.v === '+' ? '+' : '-', left, right };
      } else return left;
    }
  }

  function startsFactor(t: Tok): boolean {
    if (t.k === 'num' || t.k === 'id') return true;
    if (t.k === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) return true;
    // an opening abs bar only if we are not inside an abs waiting for its closing bar
    if (t.k === 'op' && t.v === '|') return absDepth.length === 0;
    return false;
  }

  function parseTerm(): Node {
    let left = parseUnary();
    for (;;) {
      const t = peek();
      if (isOp(t, '*') || isOp(t, '/')) {
        next();
        const right = parseUnary();
        left = { type: 'bin', op: (t as { v: string }).v as '*' | '/', left, right };
      } else if (startsFactor(t)) {
        // implicit multiplication: 2x, x(1+x), 3 sin x
        const right = parsePower();
        left = { type: 'bin', op: '*', left, right };
      } else return left;
    }
  }

  function parseUnary(): Node {
    const t = peek();
    if (isOp(t, '-')) { next(); return { type: 'neg', arg: parseUnary() }; }
    if (isOp(t, '+')) { next(); return parseUnary(); }
    return parsePower();
  }

  function parsePower(): Node {
    const base = parsePostfix();
    if (isOp(peek(), '^')) {
      next();
      const exp = parseUnary(); // right associative, allows x^-1
      return { type: 'bin', op: '^', left: base, right: exp };
    }
    return base;
  }

  function parsePostfix(): Node {
    let n = parsePrimary();
    while (isOp(peek(), '!')) { next(); n = { type: 'fact', arg: n }; }
    return n;
  }

  function parseArgs(): Node[] {
    const open = next();
    const close = isOp(open, '[') ? ']' : isOp(open, '{') ? '}' : ')';
    const args: Node[] = [];
    if (isOp(peek(), close)) { next(); return args; }
    for (;;) {
      args.push(parseExpr());
      if (isOp(peek(), ',')) { next(); continue; }
      expectOp(close);
      return args;
    }
  }

  function parsePrimary(): Node {
    const t = next();
    if (t.k === 'num') return { type: 'num', value: t.v };
    if (t.k === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) {
      const close = t.v === '(' ? ')' : t.v === '[' ? ']' : '}';
      const e = parseExpr();
      expectOp(close);
      return e;
    }
    if (t.k === 'op' && t.v === '|') {
      absDepth.push(pos);
      const e = parseExpr();
      absDepth.pop();
      expectOp('|');
      return { type: 'call', fn: 'abs', args: [e] };
    }
    if (t.k === 'id') {
      const id = t.v;
      if (id === 'pi') return { type: 'const', name: 'pi' };
      if (id === 'e') return { type: 'const', name: 'e' };
      if (id === 'inf' || id === 'infinity' || id === 'oo') return { type: 'const', name: 'inf' };
      if (MULTI_FUNCTIONS.has(id)) {
        if (!(isOp(peek(), '(') || isOp(peek(), '['))) throw new ParseError(`${id} needs brackets, like ${id}(...)`, t.p);
        return { type: 'call', fn: id, args: parseArgs() };
      }
      if (FUNCTIONS[id]) {
        const fn = FUNCTIONS[id];
        // sin^2 x means (sin x)^2
        let power: Node | null = null;
        if (isOp(peek(), '^')) { next(); power = parsePostfixNoCall(); }
        let arg: Node;
        if (isOp(peek(), '(') || isOp(peek(), '[')) {
          const args = parseArgs();
          if (args.length !== 1) throw new ParseError(`${id} takes exactly one input`, t.p);
          arg = args[0];
        } else {
          // sin x, sin 2x: take the next power-level factor
          if (!startsFactor(peek())) throw new ParseError(`${id} needs an input`, t.p);
          arg = parsePower();
        }
        const c: Node = { type: 'call', fn, args: [arg] };
        return power ? { type: 'bin', op: '^', left: c, right: power } : c;
      }
      return { type: 'var', name: id };
    }
    if (t.k === 'end') throw new ParseError('The expression ends too early', t.p);
    throw new ParseError(`Unexpected "${(t as { v: string }).v}"`, t.p);
  }

  function parsePostfixNoCall(): Node {
    const t = next();
    if (t.k === 'num') return { type: 'num', value: t.v };
    if (isOp(t, '(')) { const e = parseExpr(); expectOp(')'); return e; }
    if (isOp(t, '-')) { const u = parsePostfixNoCall(); return { type: 'neg', arg: u }; }
    if (t.k === 'id') return { type: 'var', name: t.v };
    throw new ParseError('Bad exponent', t.p);
  }

  const result = parseExpr();
  const end = peek();
  if (end.k !== 'end') {
    if (isOp(end, ')')) throw new ParseError('There is a ")" without a matching "("', end.p);
    throw new ParseError(`Unexpected "${(end as { v?: string }).v ?? ''}"`, end.p);
  }
  return result;
}

/** Parse without throwing. */
export function tryParse(src: string): { ok: true; node: Node } | { ok: false; error: string } {
  try {
    if (!src.trim()) return { ok: false, error: 'Type an answer first' };
    return { ok: true, node: parse(src) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
