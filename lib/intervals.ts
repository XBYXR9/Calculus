import { tryParse } from './expr/parser';
import { evaluate } from './expr/evaluate';

/** A union of intervals, used for answers like "[-8/3, 2]" or "(-inf, 1) u (3, inf)". */
export interface Interval { lo: number; hi: number; loClosed: boolean; hiClosed: boolean }

export type SetParse = { ok: true; set: Interval[] } | { ok: false; error: string };

function num(s: string): number | null {
  const t = s.trim().toLowerCase();
  if (['inf', '+inf', 'infinity', '∞', '+∞', 'oo'].includes(t)) return Infinity;
  if (['-inf', '-infinity', '-∞', '-oo'].includes(t)) return -Infinity;
  const p = tryParse(t);
  if (!p.ok) return null;
  const v = evaluate(p.node, {});
  return Number.isNaN(v) ? null : v;
}

export function parseSet(src: string): SetParse {
  const s = src.trim().replace(/∪/g, 'u').replace(/\bunion\b/gi, 'u').replace(/ℝ/g, 'R');
  if (!s) return { ok: false, error: 'Type a set, like [0, 1) or (-inf, 2] u {5}' };
  if (/^(empty|∅|\{\s*\})$/i.test(s)) return { ok: true, set: [] };
  if (/^R$/i.test(s)) return { ok: true, set: [{ lo: -Infinity, hi: Infinity, loClosed: false, hiClosed: false }] };
  const parts = s.split(/\s+u\s+|\s*U\s*(?=[[({])|\s*u\s*(?=[[({])/);
  const out: Interval[] = [];
  for (const raw of parts) {
    const part = raw.trim();
    const m = /^([[(])\s*(.+?)\s*[,;]\s*(.+?)\s*([\])])$/.exec(part);
    if (m) {
      const lo = num(m[2]);
      const hi = num(m[3]);
      if (lo === null || hi === null) return { ok: false, error: `Cannot read the endpoints in ${part}` };
      if (lo > hi) return { ok: false, error: `In ${part} the left end is bigger than the right end` };
      if ((m[1] === '[' && lo === -Infinity) || (m[4] === ']' && hi === Infinity)) return { ok: false, error: 'Infinity is never included: use ( or ) next to inf' };
      out.push({ lo, hi, loClosed: m[1] === '[', hiClosed: m[4] === ']' });
      continue;
    }
    const pt = /^\{(.+)\}$/.exec(part);
    if (pt) {
      for (const p of pt[1].split(',')) {
        const v = num(p);
        if (v === null) return { ok: false, error: `Cannot read ${p}` };
        out.push({ lo: v, hi: v, loClosed: true, hiClosed: true });
      }
      continue;
    }
    return { ok: false, error: `Cannot read "${part}". Use brackets like [a, b), (a, inf) or {a}` };
  }
  return { ok: true, set: out };
}

function contains(set: Interval[], x: number): boolean {
  return set.some((iv) => (x > iv.lo || (iv.loClosed && x === iv.lo)) && (x < iv.hi || (iv.hiClosed && x === iv.hi)));
}

/** Compare two sets by probing all endpoints and points between them. */
export function sameSet(a: Interval[], b: Interval[]): { same: boolean; witness?: number; inA?: boolean } {
  const ends = [...a, ...b].flatMap((iv) => [iv.lo, iv.hi]).filter(Number.isFinite);
  const sorted = [...new Set(ends.map((e) => Math.round(e * 1e9) / 1e9))].sort((x, y) => x - y);
  const probes: number[] = [];
  if (sorted.length === 0) probes.push(0, 1e6, -1e6);
  else {
    probes.push(sorted[0] - 1, sorted[sorted.length - 1] + 1, sorted[0] - 1e6, sorted[sorted.length - 1] + 1e6);
    sorted.forEach((e, i) => { probes.push(e); if (i > 0) probes.push((e + sorted[i - 1]) / 2); });
  }
  const snap = (set: Interval[], x: number) => contains(set.map((iv) => ({ ...iv, lo: Math.round(iv.lo * 1e9) / 1e9, hi: Math.round(iv.hi * 1e9) / 1e9 })), x);
  for (const x of probes) {
    const ia = snap(a, x);
    const ib = snap(b, x);
    if (ia !== ib) return { same: false, witness: x, inA: ia };
  }
  return { same: true };
}

export function checkSet(answer: string, reference: string): { ok: boolean; message: string } {
  const a = parseSet(answer);
  if (!a.ok) return { ok: false, message: a.error };
  const r = parseSet(reference);
  if (!r.ok) throw new Error(`bad reference set ${reference}`);
  const cmp = sameSet(a.set, r.set);
  if (cmp.same) return { ok: true, message: 'Correct!' };
  const w = Math.round((cmp.witness ?? 0) * 1e4) / 1e4;
  return { ok: false, message: cmp.inA ? `Your set contains x = ${w}, but that x is not a solution. Check this endpoint or region.` : `x = ${w} is a solution, but your set misses it. Check the endpoints (open vs closed).` };
}
