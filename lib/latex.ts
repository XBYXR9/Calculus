/**
 * A small LaTeX subset parser for offline math rendering. One tree, three outputs:
 * - the React Native renderer (2D layout: fractions, roots, limits under sums),
 * - Unicode text for inline math inside paragraphs,
 * - HTML for the printable cheat sheet.
 */

export type LNode =
  | { t: 'text'; s: string; italic?: boolean; bold?: boolean }
  | { t: 'row'; items: LNode[] }
  | { t: 'frac'; num: LNode; den: LNode }
  | { t: 'sqrt'; body: LNode; index?: LNode }
  | { t: 'script'; base: LNode; sup?: LNode; sub?: LNode }
  | { t: 'bigop'; op: string; lower?: LNode; upper?: LNode }
  | { t: 'delim'; left: string; right: string; body: LNode }
  | { t: 'space'; w: number }
  | { t: 'overline'; body: LNode }
  | { t: 'table'; rows: LNode[][]; kind: 'cases' | 'matrix' | 'aligned' };

export const SYMBOLS: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ',
  iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ',
  chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', sim: '∼', cdot: '·', times: '×', div: '÷',
  pm: '±', mp: '∓', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔', iff: '⇔', implies: '⇒',
  mapsto: '↦', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', cup: '∪', cap: '∩', setminus: '∖', emptyset: '∅', varnothing: '∅',
  forall: '∀', exists: '∃', nexists: '∄', neg: '¬', lnot: '¬', land: '∧', wedge: '∧', lor: '∨', vee: '∨', partial: '∂', nabla: '∇',
  ldots: '…', dots: '…', cdots: '⋯', vdots: '⋮', circ: '∘', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
  mid: '|', vert: '|', Vert: '‖', ell: 'ℓ', prime: '′', star: '⋆', ast: '∗', square: '□', checkmark: '✓', lightning: '↯', downarrow: '↓', uparrow: '↑',
  nearrow: '↗', searrow: '↘', searrow2: '↘', colon: ':', '{': '{', '}': '}', '|': '‖', '%': '%', '#': '#', '&': '&', ',': ' ', ';': ' ', '!': '', ' ': ' ',
  quad: '  ', qquad: '    ', blacksquare: '■', Box: '□', angle: '∠', hbar: 'ħ', lt: '<', gt: '>',
};

const NAMED_OPS = ['sin', 'cos', 'tan', 'cot', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp', 'sup', 'inf', 'max', 'min', 'det', 'dim', 'ker', 'deg', 'sgn', 'Re', 'Im', 'grad', 'limsup', 'liminf', 'lim'];
const BIG_OPS: Record<string, string> = { sum: '∑', prod: '∏', int: '∫', iint: '∬', oint: '∮', bigcup: '⋃', bigcap: '⋂', lim: 'lim', limsup: 'lim sup', liminf: 'lim inf', sup: 'sup', inf: 'inf', max: 'max', min: 'min' };
const BB: Record<string, string> = { R: 'ℝ', N: 'ℕ', Q: 'ℚ', Z: 'ℤ', C: 'ℂ', K: '𝕂', F: '𝔽' };

export function parseLatex(src: string): LNode {
  let i = 0;
  const s = src;

  const readGroup = (): LNode => {
    skipSpaces();
    if (s[i] === '{') {
      i++;
      const r = parseRow('}');
      i++; // }
      return r;
    }
    return parseAtom() ?? { t: 'row', items: [] };
  };
  const readRawGroup = (): string => {
    skipSpaces();
    if (s[i] !== '{') { const c = s[i]; i++; return c ?? ''; }
    let depth = 0;
    const start = i + 1;
    for (; i < s.length; i++) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}') { depth--; if (depth === 0) { i++; return s.slice(start, i - 1); } }
    }
    return s.slice(start);
  };
  const readOptional = (): LNode | undefined => {
    if (s[i] !== '[') return undefined;
    i++;
    const r = parseRow(']');
    i++;
    return r;
  };
  function skipSpaces() { while (s[i] === ' ' || s[i] === '\n') i++; }

  const readDelim = (): string => {
    skipSpaces();
    if (s[i] === '\\') {
      i++;
      let name = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) name += s[i++];
      if (!name) { const c = s[i++]; return c === '{' ? '{' : c === '}' ? '}' : c === '|' ? '‖' : c; }
      return SYMBOLS[name] ?? (name === 'lbrace' ? '{' : name === 'rbrace' ? '}' : '');
    }
    const c = s[i++];
    return c === '.' ? '' : c;
  };

  function parseCommand(): LNode | null {
    i++; // backslash
    let name = '';
    while (i < s.length && /[a-zA-Z]/.test(s[i])) name += s[i++];
    if (!name) { const c = s[i++]; if (c === '\\') return { t: 'text', s: '\n' }; return { t: 'text', s: SYMBOLS[c] ?? c }; }
    switch (name) {
      case 'frac': case 'dfrac': case 'tfrac': { const num = readGroup(); const den = readGroup(); return { t: 'frac', num, den }; }
      case 'binom': { const a = readGroup(); const b = readGroup(); return { t: 'delim', left: '(', right: ')', body: { t: 'table', kind: 'matrix', rows: [[a], [b]] } }; }
      case 'sqrt': { const index = readOptional(); const body = readGroup(); return { t: 'sqrt', body, index }; }
      case 'text': case 'textrm': case 'mathrm': case 'textnormal': case 'operatorname': return { t: 'text', s: readRawGroup() };
      case 'textbf': case 'mathbf': case 'boldsymbol': return { t: 'text', s: readRawGroup(), bold: true };
      case 'textit': case 'mathit': case 'emph': return { t: 'text', s: readRawGroup(), italic: true };
      case 'mathbb': { const g = readRawGroup(); return { t: 'text', s: g.split('').map((c) => BB[c] ?? c).join('') }; }
      case 'mathcal': return { t: 'text', s: readRawGroup(), italic: true };
      case 'overline': case 'bar': return { t: 'overline', body: readGroup() };
      case 'hat': case 'tilde': case 'vec': { const g = readGroup(); return { t: 'row', items: [g, { t: 'text', s: name === 'hat' ? '̂' : name === 'tilde' ? '̃' : '⃗' }] }; }
      case 'left': {
        const left = readDelim();
        const body = parseRow('\\right');
        i += 6; // \right
        const right = readDelim();
        return { t: 'delim', left, right, body };
      }
      case 'big': case 'Big': case 'bigg': case 'Bigg': case 'bigl': case 'bigr': case 'Bigl': case 'Bigr': return { t: 'text', s: readDelim() };
      case 'begin': {
        const env = readRawGroup();
        const rows: LNode[][] = [[]];
        for (;;) {
          const cell = parseRow('&', '\\\\', '\\end');
          rows[rows.length - 1].push(cell);
          if (s.startsWith('&', i)) { i++; continue; }
          if (s.startsWith('\\\\', i)) { i += 2; rows.push([]); continue; }
          if (s.startsWith('\\end', i)) { i += 4; readRawGroup(); break; }
          break;
        }
        const clean = rows.filter((r) => r.some((c) => !(c.t === 'row' && c.items.length === 0)));
        if (env === 'cases') return { t: 'delim', left: '{', right: '', body: { t: 'table', kind: 'cases', rows: clean } };
        if (env === 'pmatrix') return { t: 'delim', left: '(', right: ')', body: { t: 'table', kind: 'matrix', rows: clean } };
        if (env === 'bmatrix') return { t: 'delim', left: '[', right: ']', body: { t: 'table', kind: 'matrix', rows: clean } };
        return { t: 'table', kind: env.startsWith('align') ? 'aligned' : 'matrix', rows: clean };
      }
      case 'not': { const nxt = parseAtom(); const str = nxt && nxt.t === 'text' ? nxt.s : ''; return { t: 'text', s: str === '=' ? '≠' : str === '∈' ? '∉' : str + '̸' }; }
      case 'quad': return { t: 'space', w: 1 };
      case 'qquad': return { t: 'space', w: 2 };
      default:
        if (name in BIG_OPS && ['sum', 'prod', 'int', 'iint', 'oint', 'bigcup', 'bigcap', 'lim', 'limsup', 'liminf'].includes(name)) return { t: 'bigop', op: BIG_OPS[name] };
        if (NAMED_OPS.includes(name)) return { t: 'text', s: name === 'limsup' ? 'lim sup' : name === 'liminf' ? 'lim inf' : name };
        if (SYMBOLS[name] !== undefined) return { t: 'text', s: SYMBOLS[name] };
        return { t: 'text', s: name };
    }
  }

  function parseAtom(): LNode | null {
    skipSpaces();
    const c = s[i];
    if (c === undefined) return null;
    if (c === '\\') return parseCommand();
    if (c === '{') { i++; const r = parseRow('}'); i++; return r; }
    i++;
    if (/[a-zA-Z]/.test(c)) return { t: 'text', s: c, italic: true };
    if (c === '~') return { t: 'space', w: 0.3 };
    if (c === "'") return { t: 'text', s: '′' };
    if (c === '-') return { t: 'text', s: '-' };
    return { t: 'text', s: c };
  }

  function parseRow(...stops: string[]): LNode {
    const items: LNode[] = [];
    for (;;) {
      skipSpacesKeep();
      if (i >= s.length) break;
      if (stops.some((st) => s.startsWith(st, i))) break;
      if (s[i] === '^' || s[i] === '_') {
        const base = items.pop() ?? { t: 'text', s: '' };
        let sup: LNode | undefined;
        let sub: LNode | undefined;
        while (s[i] === '^' || s[i] === '_') {
          const which = s[i];
          i++;
          const g = readGroup();
          if (which === '^') sup = g; else sub = g;
          skipSpaces();
        }
        if (base.t === 'bigop') items.push({ ...base, upper: sup ?? base.upper, lower: sub ?? base.lower });
        else if (base.t === 'script') items.push({ ...base, sup: sup ?? base.sup, sub: sub ?? base.sub });
        else items.push({ t: 'script', base, sup, sub });
        continue;
      }
      const a = parseAtom();
      if (a) items.push(a);
    }
    return items.length === 1 ? items[0] : { t: 'row', items: mergeText(items) };
  }
  function skipSpacesKeep() {
    // a single space between words in \text is kept by readRawGroup; in math mode spaces are ignored
    while (s[i] === ' ' || s[i] === '\n') i++;
  }

  return parseRow();
}

function mergeText(items: LNode[]): LNode[] {
  const out: LNode[] = [];
  for (const it of items) {
    const prev = out[out.length - 1];
    if (it.t === 'text' && prev && prev.t === 'text' && !it.italic && !prev.italic && !it.bold && !prev.bold && /^[0-9.]+$/.test(it.s) && /[0-9.]$/.test(prev.s)) prev.s += it.s;
    else out.push(it.t === 'text' ? { ...it } : it);
  }
  return out;
}

/** Operators get spaces around them in text output. */
const SPACED = new Set(['=', '<', '>', '≤', '≥', '≠', '≈', '→', '⇒', '⇔', '∈', '∉', '⊂', '⊆', '+', '·', '×', '∀', '∃', '↦', '∪', '∩', '±']);

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', k: 'ᵏ', x: 'ˣ', m: 'ᵐ', '′': '′', 'T': 'ᵀ', a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', j: 'ʲ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', '∗': '*', '*': '*' };
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', n: 'ₙ', k: 'ₖ', i: 'ᵢ', j: 'ⱼ', m: 'ₘ', x: 'ₓ', a: 'ₐ', e: 'ₑ', o: 'ₒ', l: 'ₗ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', h: 'ₕ', u: 'ᵤ', v: 'ᵥ' };

function mapAll(str: string, table: Record<string, string>): string | null {
  let out = '';
  for (const ch of str) {
    if (ch === ' ') continue;
    const m = table[ch];
    if (!m) return null;
    out += m;
  }
  return out;
}

/** A '-' with an operand on its left is a binary minus and gets spaces. */
export function isBinaryMinus(items: LNode[], k: number): boolean {
  const it = items[k];
  if (it.t !== 'text' || it.s !== '-' || k === 0) return false;
  const prev = items[k - 1];
  if (prev.t === 'text' && (SPACED.has(prev.s) || prev.s === '(' || prev.s === '[' || prev.s === ',' || prev.s === '-')) return false;
  if (prev.t === 'bigop') return false;
  return true;
}

/** Unicode text version for inline math. */
export function toUnicode(n: LNode): string {
  switch (n.t) {
    case 'text': return SPACED.has(n.s) ? ` ${n.s} ` : n.s;
    case 'space': return n.w >= 1 ? '  ' : ' ';
    case 'row': return n.items.map((it, k) => (isBinaryMinus(n.items, k) ? ' - ' : toUnicode(it))).join('').replace(/ {2,}/g, ' ');
    case 'frac': {
      const a = toUnicode(n.num).trim();
      const b = toUnicode(n.den).trim();
      const wrap = (x: string) => (/^[\w.′π∞εδ]+$/.test(x) || /^\(.*\)$/.test(x) ? x : `(${x})`);
      return `${wrap(a)}/${wrap(b)}`;
    }
    case 'sqrt': {
      const b = toUnicode(n.body).trim();
      const idx = n.index ? toUnicode(n.index).trim() : '';
      const root = idx === '3' ? '∛' : idx === '4' ? '∜' : idx ? `${mapAll(idx, SUP) ?? idx}√` : '√';
      return /^[\w.]+$/.test(b) ? `${root}${b}` : `${root}(${b})`;
    }
    case 'script': {
      const base = toUnicode(n.base);
      let out = base;
      if (n.sub) {
        const t = toUnicode(n.sub).trim();
        out += mapAll(t, SUB) ?? `_(${t})`;
      }
      if (n.sup) {
        const t = toUnicode(n.sup).trim();
        out += mapAll(t, SUP) ?? `^(${t})`;
      }
      return out;
    }
    case 'bigop': {
      const lo = n.lower ? toUnicode(n.lower).trim() : '';
      const hi = n.upper ? toUnicode(n.upper).trim() : '';
      if (n.op === 'lim' || n.op === 'lim sup' || n.op === 'lim inf' || n.op === 'sup' || n.op === 'inf' || n.op === 'max' || n.op === 'min') return lo ? `${n.op}(${lo}) ` : `${n.op} `;
      if (!lo && !hi) return `${n.op} `;
      return `${n.op}${lo ? `[${lo}` : '['}${hi ? `..${hi}]` : ']'} `;
    }
    case 'delim': {
      const body = toUnicode(n.body);
      return `${n.left}${body}${n.right}`;
    }
    case 'overline': return toUnicode(n.body).split('').map((c) => c + '̅').join('');
    case 'table': return n.rows.map((r) => r.map(toUnicode).join(' ')).join('; ');
  }
}

export function latexToUnicode(src: string): string {
  try {
    return toUnicode(parseLatex(src)).replace(/\s+/g, ' ').trim();
  } catch {
    return src;
  }
}

const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** HTML version (for the printable cheat sheet). */
export function toHtml(n: LNode): string {
  switch (n.t) {
    case 'text': {
      const t = esc(n.s);
      if (n.bold) return `<b>${t}</b>`;
      if (n.italic) return `<i>${t}</i>`;
      return SPACED.has(n.s) ? `&nbsp;${t}&nbsp;` : t;
    }
    case 'space': return '&nbsp;&nbsp;';
    case 'row': return n.items.map(toHtml).join('');
    case 'frac': return `<span class="fr"><span class="nu">${toHtml(n.num)}</span><span class="de">${toHtml(n.den)}</span></span>`;
    case 'sqrt': return `${n.index ? `<sup>${toHtml(n.index)}</sup>` : ''}√<span class="ov">${toHtml(n.body)}</span>`;
    case 'script': return `${toHtml(n.base)}${n.sub ? `<sub>${toHtml(n.sub)}</sub>` : ''}${n.sup ? `<sup>${toHtml(n.sup)}</sup>` : ''}`;
    case 'bigop': return `<span class="op"><span class="lim">${n.upper ? toHtml(n.upper) : '&nbsp;'}</span><span class="sym">${esc(n.op)}</span><span class="lim">${n.lower ? toHtml(n.lower) : '&nbsp;'}</span></span>`;
    case 'delim': return `${esc(n.left)}${toHtml(n.body)}${esc(n.right)}`;
    case 'overline': return `<span class="ov">${toHtml(n.body)}</span>`;
    case 'table': return `<span class="tb">${n.rows.map((r) => `<span class="tr">${r.map((c) => `<span class="td">${toHtml(c)}</span>`).join('')}</span>`).join('')}</span>`;
  }
}

/** Split rich text into paragraphs of prose, inline math ($...$) and display math ($$...$$). */
export type RichPiece = { kind: 'text'; value: string } | { kind: 'inline'; value: string } | { kind: 'display'; value: string } | { kind: 'bold'; value: string };

export function splitRich(src: string): RichPiece[] {
  const out: RichPiece[] = [];
  let i = 0;
  let buf = '';
  const flush = () => { if (buf) { pushText(buf); buf = ''; } };
  const pushText = (t: string) => {
    // **bold** inside prose
    const parts = t.split(/(\*\*[^*]+\*\*)/);
    for (const p of parts) {
      if (!p) continue;
      if (p.startsWith('**') && p.endsWith('**')) out.push({ kind: 'bold', value: p.slice(2, -2) });
      else out.push({ kind: 'text', value: p });
    }
  };
  while (i < src.length) {
    if (src.startsWith('$$', i)) {
      const end = src.indexOf('$$', i + 2);
      if (end < 0) { buf += src.slice(i); break; }
      flush();
      out.push({ kind: 'display', value: src.slice(i + 2, end).trim() });
      i = end + 2;
    } else if (src[i] === '$') {
      const end = src.indexOf('$', i + 1);
      if (end < 0) { buf += src.slice(i); break; }
      flush();
      out.push({ kind: 'inline', value: src.slice(i + 1, end) });
      i = end + 1;
    } else if (src[i] === '\\' && src[i + 1] === '$') {
      buf += '$';
      i += 2;
    } else {
      buf += src[i];
      i++;
    }
  }
  flush();
  return out;
}

export function richToHtml(src: string): string {
  return splitRich(src).map((p) => {
    if (p.kind === 'text') return esc(p.value).replace(/\n/g, '<br/>');
    if (p.kind === 'bold') return `<b>${esc(p.value)}</b>`;
    const html = toHtml(parseLatex(p.value));
    return p.kind === 'display' ? `<div class="dm">${html}</div>` : `<span class="im">${html}</span>`;
  }).join('');
}

export function richToPlain(src: string): string {
  return splitRich(src).map((p) => (p.kind === 'text' || p.kind === 'bold' ? p.value : latexToUnicode(p.value))).join('');
}
