import type { Challenge } from './types';
import { checkExpression, checkAntiderivative, checkNumber } from '../lib/checker';
import { diagnoseDerivative, diagnoseIntegral, diagnoseLimit } from '../lib/mistakes';
import { tryParse } from '../lib/expr/parser';
import { evaluate } from '../lib/expr/evaluate';
import { limit as numLimit, describeLimit } from '../lib/numeric';
import { checkSet } from '../lib/intervals';
import { gradeSeries, SeriesAnswer, TEST_NAMES } from '../lib/series';
import { checkOdeSolution } from '../lib/ode';
import { checkKeyPhrases } from '../lib/proofs';
import { latexToUnicode, richToPlain } from '../lib/latex';

export type Answer =
  | string
  | number
  | number[]
  | boolean
  | { sup: string; inf: string; max: string; min: string }
  | SeriesAnswer
  | { radius: string; interval: string };

export interface GradeResult {
  ok: boolean;
  message: string;
  correctText: string; // for the notebook
  why: string; // one line
  partial?: string[]; // which parts are right / wrong
}

const NONE = ['none', 'does not exist', 'dne', 'doesnt exist', "doesn't exist", '-', 'no', 'not', 'n/a', 'nonexistent'];
const isNone = (s: string) => NONE.includes(s.trim().toLowerCase());
const INF = ['inf', '+inf', 'infinity', '∞', '+∞', 'oo'];
const NINF = ['-inf', '-infinity', '-∞', '-oo'];

function sameValue(user: string, ref: string): boolean {
  const u = user.trim().toLowerCase();
  const r = ref.trim().toLowerCase();
  if (isNone(r)) return isNone(u);
  if (INF.includes(r)) return INF.includes(u);
  if (NINF.includes(r)) return NINF.includes(u);
  if (isNone(u) || INF.includes(u) || NINF.includes(u)) return false;
  const p = tryParse(u);
  const q = tryParse(r);
  if (!p.ok || !q.ok) return false;
  const a = evaluate(p.node, {});
  const b = evaluate(q.node, {});
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-6 * (1 + Math.abs(b));
}

export function gradeChallenge(ch: Challenge, ans: Answer): GradeResult {
  const why = ch.why ?? ch.title;
  switch (ch.type) {
    case 'expr': {
      const a = String(ans ?? '');
      const r = ch.check === 'antiderivative'
        ? checkAntiderivative(a, ch.integrand ?? ch.answer, (ch.vars ?? ['x'])[0])
        : checkExpression(a, ch.answer, { vars: ch.vars, integerVars: ch.integerVars });
      let msg = r.message;
      let w = why;
      if (!r.ok && ch.diagnose) {
        const d = ch.diagnose.kind === 'derivative' ? diagnoseDerivative(ch.diagnose.f, a) : diagnoseIntegral(ch.diagnose.integrand, a);
        if (d) { msg = `${d}\n\n${r.message}`; w = d; }
      }
      return { ok: r.ok, message: msg, correctText: ch.answer, why: w };
    }
    case 'number': {
      const ref = tryParse(ch.answer);
      if (!ref.ok) throw new Error(`bad number answer in ${ch.id}`);
      const r = checkNumber(String(ans ?? ''), evaluate(ref.node, {}));
      return { ok: r.ok, message: r.message, correctText: ch.answer, why };
    }
    case 'limit': {
      const a = String(ans ?? '').trim();
      if (!a) return { ok: false, message: 'Type the value of the limit, or inf, -inf, dne.', correctText: ch.answer, why };
      const ok = sameValue(a, ch.answer);
      if (ok) return { ok, message: 'Correct!', correctText: ch.answer, why };
      const d = diagnoseLimit(a, ch.form ?? null, ch.answer);
      let evidence = '';
      try {
        const atNode = tryParse(ch.at);
        const at = INF.includes(ch.at) ? Infinity : NINF.includes(ch.at) ? -Infinity : atNode.ok ? evaluate(atNode.node, {}) : NaN;
        const L = numLimit(ch.f, at);
        if (Number.isFinite(at)) evidence = ` Numerically: from the left ${describeLimit(L.left)}, from the right ${describeLimit(L.right)}.`;
        else evidence = ` Plugging in huge x gives roughly ${describeLimit(L.limit)}.`;
        if (L.limit.kind !== 'finite' && L.limit.kind !== 'dne') evidence += ' (Which infinity? Say +inf or -inf.)';
      } catch { /* ignore */ }
      return { ok, message: `${d ? d + ' ' : ''}That is not the limit.${evidence}`, correctText: ch.answer, why: d ?? why };
    }
    case 'choice': {
      const i = Number(ans);
      const ok = i === ch.correct;
      const ex = ch.explain?.[i];
      return { ok, message: ok ? `Correct!${ex ? ' ' + ex : ''}` : ex ?? 'That option is not right. Read the others carefully.', correctText: richToPlain(ch.options[ch.correct]), why: ex && !ok ? richToPlain(ex) : why };
    }
    case 'multi': {
      const sel = (Array.isArray(ans) ? ans : []).slice().sort();
      const ref = ch.correct.slice().sort();
      const ok = sel.length === ref.length && sel.every((v, i) => v === ref[i]);
      const missing = ref.filter((r) => !sel.includes(r)).length;
      const extra = sel.filter((s) => !ref.includes(s)).length;
      return { ok, message: ok ? 'Correct!' : `Not quite: ${missing} correct option(s) missing, ${extra} wrong option(s) picked.`, correctText: ch.correct.map((c) => richToPlain(ch.options[c])).join('; '), why };
    }
    case 'set': {
      const r = checkSet(String(ans ?? ''), ch.answer);
      return { ok: r.ok, message: r.message, correctText: ch.answer, why };
    }
    case 'supinf': {
      const a = (ans ?? {}) as { sup: string; inf: string; max: string; min: string };
      const parts: string[] = [];
      let ok = true;
      for (const key of ['sup', 'inf', 'max', 'min'] as const) {
        const good = sameValue(a[key] ?? '', ch.answers[key]);
        if (!good) ok = false;
        parts.push(`${key}: ${good ? 'right' : 'wrong'}`);
      }
      const hint = !ok && isNone(ch.answers.max) && !isNone(a.max ?? '') ? ' Remember: the max must be an element of the set.' : !ok && isNone(ch.answers.min) && !isNone(a.min ?? '') ? ' Remember: the min must be an element of the set.' : '';
      return { ok, message: ok ? 'All four correct!' : `${parts.join(', ')}.${hint}`, correctText: `sup ${ch.answers.sup}, inf ${ch.answers.inf}, max ${ch.answers.max}, min ${ch.answers.min}`, why, partial: parts };
    }
    case 'series': {
      const a = (ans ?? { verdict: null, test: null, detail: '' }) as SeriesAnswer;
      const g = gradeSeries(a, ch.key, (d) => {
        if (!ch.detailAnswer) return checkKeyPhrases(d, []).ok || d.trim().length > 0;
        return sameValue(d, ch.detailAnswer) || checkExpression(d, ch.detailAnswer).ok;
      });
      const ok = g.verdictOk && g.testOk && g.detailOk;
      return {
        ok,
        message: ok ? `All three parts right. ${ch.key.reason}` : g.messages.join(' '),
        correctText: `${ch.key.verdict}${ch.key.absolutely !== undefined ? (ch.key.absolutely ? ' (absolutely)' : ' (not absolutely)') : ''}; test: ${ch.key.tests.map((t) => TEST_NAMES[t]).join(' or ')}${ch.detailAnswer ? `; value ${ch.detailAnswer}` : ''}`,
        why: ch.key.reason,
        partial: [`verdict ${g.verdictOk ? 'right' : 'wrong'}`, `test ${g.testOk ? 'right' : 'wrong'}`, `${ch.detailLabel ?? 'value'} ${g.detailOk ? 'right' : 'wrong'}`],
      };
    }
    case 'radius': {
      const a = (ans ?? { radius: '', interval: '' }) as { radius: string; interval: string };
      const rOk = sameValue(a.radius, ch.radius);
      const iv = checkSet(a.interval, ch.interval);
      const ok = rOk && iv.ok;
      return { ok, message: ok ? 'Radius and interval both correct (endpoints too)!' : `${rOk ? 'Radius right.' : 'Radius wrong.'} ${iv.ok ? 'Interval right.' : 'Interval: ' + iv.message}`, correctText: `r = ${ch.radius}, interval ${ch.interval}`, why, partial: [`radius ${rOk ? 'right' : 'wrong'}`, `interval ${iv.ok ? 'right' : 'wrong'}`] };
    }
    case 'truefalse': {
      const ok = Boolean(ans) === ch.isTrue;
      return { ok, message: ok ? `Correct! ${richToPlain(ch.explanation)}` : `The statement is ${ch.isTrue ? 'true' : 'false'}. ${richToPlain(ch.explanation)}`, correctText: ch.isTrue ? 'true' : 'false', why: richToPlain(ch.explanation) };
    }
    case 'ode': {
      const r = checkOdeSolution(String(ans ?? ''), ch.spec);
      return { ok: r.ok, message: r.message, correctText: richToPlain(ch.solution).slice(0, 200), why };
    }
    case 'text': {
      const r = checkKeyPhrases(String(ans ?? ''), ch.keyPhrases);
      return { ok: r.ok, message: r.ok ? 'All the key ingredients are there!' : `Missing key ingredient(s): ${r.missing.map((m) => `"${latexToUnicode(m)}"`).join(', ')}.`, correctText: richToPlain(ch.model), why };
    }
    case 'technique': {
      const ok = String(ans) === ch.technique;
      return { ok, message: ok ? 'Right technique!' : `Better: ${ch.technique.replace('-', ' ')}.`, correctText: ch.technique, why };
    }
    default:
      return { ok: Boolean(ans), message: ans ? 'Done!' : 'Not yet.', correctText: '', why };
  }
}

/** The reference answer in the shape the grader expects: used by tests to validate content. */
export function referenceAnswer(ch: Challenge): Answer | null {
  switch (ch.type) {
    case 'expr': return ch.answer; // for antiderivatives answer is a reference F, integrand is f
    case 'number': return ch.answer;
    case 'limit': return ch.answer;
    case 'choice': return ch.correct;
    case 'multi': return ch.correct;
    case 'set': return ch.answer;
    case 'supinf': return ch.answers;
    case 'series': return { verdict: ch.key.verdict, test: ch.key.tests[0], detail: ch.detailAnswer ?? ch.key.reason };
    case 'radius': return { radius: ch.radius, interval: ch.interval };
    case 'truefalse': return ch.isTrue;
    case 'text': return ch.keyPhrases.map((g) => g[0]).join(' ');
    case 'technique': return ch.technique;
    case 'ode': return ch.reference;
    default: return null;
  }
}
