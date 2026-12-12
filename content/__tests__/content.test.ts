import { describe, it, expect } from 'vitest';
import { MODULES, allChallenges, proofById } from '../index';
import { gradeChallenge, referenceAnswer } from '../grade';
import { gradeOrder, gradeBlank, gradeJustifications, splitBlanks } from '../../lib/proofs';
import { parseLatex } from '../../lib/latex';
import { checkOdeSolution } from '../../lib/ode';
import { tryParse } from '../../lib/expr/parser';

const ids = new Set<string>();

function richStrings(obj: unknown, out: string[] = []): string[] {
  if (typeof obj === 'string') out.push(obj);
  else if (Array.isArray(obj)) obj.forEach((o) => richStrings(o, out));
  else if (obj && typeof obj === 'object') Object.values(obj).forEach((o) => richStrings(o, out));
  return out;
}

describe('content', () => {
  it('module ids are unique and numbered in order', () => {
    MODULES.forEach((m, i) => {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.number).toBe(i + 1);
    });
  });

  it('has no em or en dashes anywhere', () => {
    for (const m of MODULES) {
      for (const s of richStrings(m)) {
        expect(s.includes('—') || s.includes('–'), `${m.id}: ${s.slice(0, 80)}`).toBe(false);
      }
    }
  });

  it('every inline math parses', () => {
    for (const m of MODULES) {
      for (const s of richStrings(m)) {
        const parts = s.match(/\$\$[^$]+\$\$|\$[^$]+\$/g) ?? [];
        for (const p of parts) {
          const tex = p.replace(/^\$+|\$+$/g, '');
          expect(() => parseLatex(tex), `${m.id}: ${tex}`).not.toThrow();
        }
      }
    }
  });

  for (const m of MODULES) {
    describe(m.id, () => {
      const chs = allChallenges(m);
      it('challenge ids unique', () => {
        const seen = new Set<string>();
        for (const c of chs) { expect(seen.has(c.id), c.id).toBe(false); seen.add(c.id); }
      });
      for (const c of chs) {
        it(`${c.id} reference answer passes`, () => {
          expect(c.hints.length).toBe(3);
          if (c.type === 'proof') { expect(proofById(c.proofId), c.proofId).toBeTruthy(); return; }
          if (c.type === 'ode') { const r = checkOdeSolution(c.reference, c.spec); expect(r.ok, `${c.id}: ${r.message}`).toBe(true); return; }
          if (c.type === 'sketch' || c.type === 'epsdelta') { expect(tryParse(c.f).ok, c.f).toBe(true); return; }
          if (c.type === 'choice') expect(c.correct).toBeLessThan(c.options.length);
          if (c.type === 'limit') expect(tryParse(c.f).ok, c.f).toBe(true);
          const ref = referenceAnswer(c);
          expect(ref).not.toBeNull();
          const g = gradeChallenge(c, ref!);
          expect(g.ok, `${c.id}: ${g.message}`).toBe(true);
        });
      }
      for (const p of m.proofs) {
        it(`proof ${p.id} is consistent`, () => {
          expect(gradeOrder(p, p.steps.map((s) => s.id)).correct).toBe(true);
          const blankIds = p.steps.flatMap((s) => splitBlanks(s.text).filter((x) => x.kind === 'blank').map((x) => (x as { id: string }).id));
          expect(blankIds.sort()).toEqual(p.blanks.map((b) => b.id).sort());
          for (const b of p.blanks) for (const a of b.accepted) expect(gradeBlank(b, a), `${p.id}/${b.id}: ${a}`).toBe(true);
          const picks = Object.fromEntries(p.steps.filter((s) => s.justification).map((s) => [s.id, s.justification!]));
          expect(gradeJustifications(p, picks).wrong).toEqual([]);
          for (const s of p.steps) if (s.justification) expect(p.justifications.some((j) => j.id === s.justification), `${p.id}/${s.id}`).toBe(true);
        });
      }
    });
  }
});
