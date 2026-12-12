import { compile1 } from './expr/evaluate';
import { sequenceLimit } from './sequences';
import { limit as fnLimit } from './numeric';

/**
 * Counterexample finder. A library of classic sequences and functions, each with known
 * properties (checked numerically where possible). A statement is "hypotheses => conclusion";
 * the finder searches for an object that satisfies all hypotheses but not the conclusion and
 * reports which assumption of the real theorem is missing.
 */

export type SeqProp =
  | 'convergent' | 'bounded' | 'monotone' | 'null' | 'seriesConverges' | 'seriesAbsConverges' | 'positive'
  | 'cauchy' | 'oneAccumulationPoint' | 'alternatingSigns' | 'decreasingAbs';

export interface SeqSpecimen { id: string; expr: string; latex: string; props: Partial<Record<SeqProp, boolean>> }

export const SEQUENCES: SeqSpecimen[] = [
  { id: 'harmonic', expr: '1/n', latex: '\\frac{1}{n}', props: { convergent: true, bounded: true, monotone: true, null: true, seriesConverges: false, seriesAbsConverges: false, positive: true, cauchy: true, oneAccumulationPoint: true, alternatingSigns: false, decreasingAbs: true } },
  { id: 'inv-square', expr: '1/n^2', latex: '\\frac{1}{n^2}', props: { convergent: true, bounded: true, monotone: true, null: true, seriesConverges: true, seriesAbsConverges: true, positive: true, cauchy: true, oneAccumulationPoint: true, alternatingSigns: false, decreasingAbs: true } },
  { id: 'alt-harmonic', expr: '(-1)^n/n', latex: '\\frac{(-1)^n}{n}', props: { convergent: true, bounded: true, monotone: false, null: true, seriesConverges: true, seriesAbsConverges: false, positive: false, cauchy: true, oneAccumulationPoint: true, alternatingSigns: true, decreasingAbs: true } },
  { id: 'alt-sign', expr: '(-1)^n', latex: '(-1)^n', props: { convergent: false, bounded: true, monotone: false, null: false, seriesConverges: false, seriesAbsConverges: false, positive: false, cauchy: false, oneAccumulationPoint: false, alternatingSigns: true, decreasingAbs: false } },
  { id: 'n', expr: 'n', latex: 'n', props: { convergent: false, bounded: false, monotone: true, null: false, seriesConverges: false, seriesAbsConverges: false, positive: true, cauchy: false, oneAccumulationPoint: false, alternatingSigns: false, decreasingAbs: false } },
  { id: 'odd-n', expr: 'n*(1-(-1)^n)/2', latex: 'a_n = n \\text{ (n odd)},\\ 0 \\text{ (n even)}', props: { convergent: false, bounded: false, monotone: false, null: false, seriesConverges: false, positive: false, cauchy: false, oneAccumulationPoint: true, alternatingSigns: false, decreasingAbs: false } },
  { id: 'sqrt-diff', expr: 'sqrt(n+1)-sqrt(n)', latex: '\\sqrt{n+1}-\\sqrt{n}', props: { convergent: true, bounded: true, monotone: true, null: true, seriesConverges: false, seriesAbsConverges: false, positive: true, cauchy: true, oneAccumulationPoint: true, decreasingAbs: true } },
  { id: 'log-partial', expr: 'ln(n)', latex: '\\ln n', props: { convergent: false, bounded: false, monotone: true, null: false, positive: true, cauchy: false, oneAccumulationPoint: false } },
  { id: 'geometric-half', expr: '(1/2)^n', latex: '(1/2)^n', props: { convergent: true, bounded: true, monotone: true, null: true, seriesConverges: true, seriesAbsConverges: true, positive: true, cauchy: true, oneAccumulationPoint: true, decreasingAbs: true } },
  { id: 'alt-nonmonotone', expr: '(-1)^n*(2+(-1)^n)/n', latex: '(-1)^n\\frac{2+(-1)^n}{n}', props: { convergent: true, bounded: true, monotone: false, null: true, seriesConverges: false, seriesAbsConverges: false, alternatingSigns: true, decreasingAbs: false, cauchy: true, oneAccumulationPoint: true } },
];

export type FnProp =
  | 'continuous' | 'differentiable' | 'boundedOnDomain' | 'attainsMax' | 'uniformlyContinuous' | 'lipschitz'
  | 'closedDomain' | 'boundedDomain' | 'integrable' | 'hasAntiderivative' | 'ivtProperty' | 'derivativeContinuous';

export interface FnSpecimen { id: string; expr: string; latex: string; domain: string; props: Partial<Record<FnProp, boolean>>; note: string }

export const FUNCTIONS: FnSpecimen[] = [
  { id: 'abs', expr: 'abs(x)', latex: '|x|', domain: '[-1, 1]', note: 'kink at 0', props: { continuous: true, differentiable: false, boundedOnDomain: true, attainsMax: true, uniformlyContinuous: true, lipschitz: true, closedDomain: true, boundedDomain: true, integrable: true, hasAntiderivative: true, ivtProperty: true } },
  { id: 'inv-open', expr: '1/x', latex: '\\frac{1}{x}', domain: '(0, 1]', note: 'blows up at the open end', props: { continuous: true, differentiable: true, boundedOnDomain: false, attainsMax: false, uniformlyContinuous: false, lipschitz: false, closedDomain: false, boundedDomain: true, integrable: false } },
  { id: 'x-open', expr: 'x', latex: 'x', domain: '(0, 1)', note: 'sup 1 is never reached', props: { continuous: true, differentiable: true, boundedOnDomain: true, attainsMax: false, uniformlyContinuous: true, lipschitz: true, closedDomain: false, boundedDomain: true, ivtProperty: true } },
  { id: 'square-R', expr: 'x^2', latex: 'x^2', domain: '[0, inf)', note: 'gets steeper and steeper', props: { continuous: true, differentiable: true, boundedOnDomain: false, attainsMax: false, uniformlyContinuous: false, lipschitz: false, closedDomain: true, boundedDomain: false } },
  { id: 'sqrt', expr: 'sqrt(x)', latex: '\\sqrt{x}', domain: '[0, 1]', note: 'vertical tangent at 0', props: { continuous: true, differentiable: false, boundedOnDomain: true, attainsMax: true, uniformlyContinuous: true, lipschitz: false, closedDomain: true, boundedDomain: true, integrable: true } },
  { id: 'step', expr: 'sgn(x)', latex: '\\operatorname{sgn}(x)', domain: '[-1, 1]', note: 'jump at 0', props: { continuous: false, differentiable: false, boundedOnDomain: true, attainsMax: true, closedDomain: true, boundedDomain: true, integrable: true, hasAntiderivative: false, ivtProperty: false } },
  { id: 'dirichlet', expr: '0', latex: '\\mathbb{1}_{\\mathbb{Q}}(x)', domain: '[0, 1]', note: 'Dirichlet function: 1 on rationals, 0 otherwise', props: { continuous: false, boundedOnDomain: true, closedDomain: true, boundedDomain: true, integrable: false, attainsMax: true } },
  { id: 'x2sin', expr: 'x^2*sin(1/x)', latex: 'x^2\\sin(1/x),\\ f(0)=0', domain: '[-1, 1]', note: 'differentiable, but f\' is not continuous at 0', props: { continuous: true, differentiable: true, derivativeContinuous: false, boundedOnDomain: true, closedDomain: true, boundedDomain: true, integrable: true } },
  { id: 'sin-inv', expr: 'sin(1/x)', latex: '\\sin(1/x)', domain: '(0, 1]', note: 'oscillates infinitely fast near 0', props: { continuous: true, differentiable: true, boundedOnDomain: true, attainsMax: true, uniformlyContinuous: false, closedDomain: false, boundedDomain: true } },
];

export interface Statement {
  id: string;
  text: string;
  kind: 'sequence' | 'function';
  hypotheses: string[]; // property names that must be true
  conclusion: string; // property that should follow
  isTrue: boolean;
  missing?: string; // assumption that the real theorem has
  theorem?: string; // the correct theorem
}

export const STATEMENTS: Statement[] = [
  { id: 'null-series', kind: 'sequence', text: 'If a_n -> 0, then sum a_n converges.', hypotheses: ['null'], conclusion: 'seriesConverges', isTrue: false, missing: 'The term test (Thm 5.5) only goes the other way: convergence of the series implies a_n -> 0.', theorem: 'Thm 5.5' },
  { id: 'bounded-convergent', kind: 'sequence', text: 'Every bounded sequence converges.', hypotheses: ['bounded'], conclusion: 'convergent', isTrue: false, missing: 'Monotone convergence (Thm 4.16) needs monotone AND bounded. Bounded alone only gives a convergent subsequence (Bolzano-Weierstrass).', theorem: 'Thm 4.16 / Thm 4.25' },
  { id: 'monotone-convergent', kind: 'sequence', text: 'Every monotone sequence converges.', hypotheses: ['monotone'], conclusion: 'convergent', isTrue: false, missing: 'Thm 4.16 also needs the sequence to be bounded.', theorem: 'Thm 4.16' },
  { id: 'one-acc-point', kind: 'sequence', text: 'If a sequence has exactly one accumulation point, it converges.', hypotheses: ['oneAccumulationPoint'], conclusion: 'convergent', isTrue: false, missing: 'It must also be bounded (Sheet 4 T4.1b). Then it converges by Bolzano-Weierstrass.', theorem: 'Thm 4.25' },
  { id: 'alternating-converges', kind: 'sequence', text: 'If a_n -> 0 and the signs alternate, then sum a_n converges.', hypotheses: ['null', 'alternatingSigns'], conclusion: 'seriesConverges', isTrue: false, missing: 'Leibniz (Thm 5.6) needs |a_n| to be monotonically decreasing.', theorem: 'Thm 5.6' },
  { id: 'convergent-cauchy', kind: 'sequence', text: 'Every convergent sequence in R is a Cauchy sequence.', hypotheses: ['convergent'], conclusion: 'cauchy', isTrue: true, theorem: 'Thm 4.27' },
  { id: 'convergent-bounded', kind: 'sequence', text: 'Every convergent sequence is bounded.', hypotheses: ['convergent'], conclusion: 'bounded', isTrue: true, theorem: 'Thm 4.9' },
  { id: 'series-abs', kind: 'sequence', text: 'If sum a_n converges, then sum |a_n| converges.', hypotheses: ['seriesConverges'], conclusion: 'seriesAbsConverges', isTrue: false, missing: 'Only the other direction holds (Thm 5.10): absolute convergence implies convergence.', theorem: 'Thm 5.10' },
  { id: 'cont-bounded', kind: 'function', text: 'Every continuous function on a bounded interval is bounded.', hypotheses: ['continuous', 'boundedDomain'], conclusion: 'boundedOnDomain', isTrue: false, missing: 'The interval must be closed too (compact). Thm 9.17 (24/25) needs a compact domain.', theorem: 'Extreme value theorem' },
  { id: 'cont-max', kind: 'function', text: 'Every bounded continuous function on a bounded interval attains its maximum.', hypotheses: ['continuous', 'boundedOnDomain', 'boundedDomain'], conclusion: 'attainsMax', isTrue: false, missing: 'The domain must be closed (compact), see Thm 9.17 (24/25).', theorem: 'Extreme value theorem' },
  { id: 'cont-diff', kind: 'function', text: 'Every continuous function is differentiable.', hypotheses: ['continuous'], conclusion: 'differentiable', isTrue: false, missing: 'Only differentiable => continuous holds (Thm 10.3, 24/25).', theorem: 'Thm 10.3 (24/25)' },
  { id: 'cont-uniform', kind: 'function', text: 'Every continuous function on a bounded interval is uniformly continuous.', hypotheses: ['continuous', 'boundedDomain'], conclusion: 'uniformlyContinuous', isTrue: false, missing: 'The domain must be compact (closed and bounded), Thm 9.26 (24/25).', theorem: 'Thm 9.26 (24/25)' },
  { id: 'uniform-lipschitz', kind: 'function', text: 'Every uniformly continuous function is Lipschitz continuous.', hypotheses: ['uniformlyContinuous'], conclusion: 'lipschitz', isTrue: false, missing: 'Only Lipschitz => uniformly continuous holds (Remark 9.28, 24/25).', theorem: 'Remark 9.28 (24/25)' },
  { id: 'bounded-integrable', kind: 'function', text: 'Every bounded function on [a, b] is Riemann integrable.', hypotheses: ['boundedOnDomain', 'closedDomain', 'boundedDomain'], conclusion: 'integrable', isTrue: false, missing: 'You need more: monotone (Thm 12.6) or continuous (Thm 12.7) or finitely many discontinuities (Thm 12.30).', theorem: 'Thm 12.6 / 12.7 (24/25)' },
  { id: 'diff-c1', kind: 'function', text: 'If f is differentiable, then f\' is continuous.', hypotheses: ['differentiable'], conclusion: 'derivativeContinuous', isTrue: false, missing: 'Differentiable does not mean C^1 (Ex 10.19, 24/25).', theorem: 'Ex 10.19 (24/25)' },
  { id: 'integrable-antiderivative', kind: 'function', text: 'Every Riemann integrable function has an antiderivative.', hypotheses: ['integrable'], conclusion: 'hasAntiderivative', isTrue: false, missing: 'Remark 12.13 (24/25): a jump function is integrable but no derivative has a jump (derivatives have the intermediate value property).', theorem: 'Remark 12.13 (24/25)' },
];

export interface CounterexampleResult {
  found: boolean;
  specimen?: SeqSpecimen | FnSpecimen;
  explanation: string;
  numericEvidence?: string;
}

export function findCounterexample(statementId: string): CounterexampleResult {
  const st = STATEMENTS.find((s) => s.id === statementId);
  if (!st) return { found: false, explanation: 'Unknown statement' };
  const pool: (SeqSpecimen | FnSpecimen)[] = st.kind === 'sequence' ? SEQUENCES : FUNCTIONS;
  for (const sp of pool) {
    const props = sp.props as Record<string, boolean | undefined>;
    if (st.hypotheses.every((h) => props[h] === true) && props[st.conclusion] === false) {
      return {
        found: true,
        specimen: sp,
        explanation: `${st.text.replace(/\.$/, '')} is false. Counterexample: ${sp.expr}${'domain' in sp ? ` on ${sp.domain}` : ''}. ${st.missing ?? ''}`,
        numericEvidence: evidence(sp, st.conclusion),
      };
    }
  }
  if (st.isTrue) return { found: false, explanation: `No counterexample exists: this is ${st.theorem}.` };
  return { found: false, explanation: 'No counterexample in my library.' };
}

/** A short numeric demonstration that the specimen really breaks the conclusion. */
function evidence(sp: SeqSpecimen | FnSpecimen, conclusion: string): string | undefined {
  try {
    if ('domain' in sp) {
      if (conclusion === 'boundedOnDomain' || conclusion === 'attainsMax') {
        const f = compile1(sp.expr);
        const vals = [0.1, 0.01, 0.001, 0.999, 0.9999].map((x) => `f(${x}) = ${round(f(x))}`);
        return vals.join(', ');
      }
      if (conclusion === 'differentiable') {
        const f = compile1(sp.expr);
        const l = (f(0) - f(-1e-6)) / 1e-6;
        const r = (f(1e-6) - f(0)) / 1e-6;
        return `left difference quotient at 0 = ${round(l)}, right = ${round(r)}`;
      }
      if (conclusion === 'uniformlyContinuous' || conclusion === 'lipschitz') {
        const f = compile1(sp.expr);
        return `|f(0.001) - f(0.002)| = ${round(Math.abs(f(0.001) - f(0.002)))} although the points are only 0.001 apart`;
      }
      const lim = fnLimit(sp.expr, 0);
      return `limit at 0: ${lim.limit.kind}`;
    }
    const lim = sequenceLimit(sp.expr);
    const f = compile1(sp.expr, 'n');
    const terms = [1, 2, 3, 4, 5, 6].map((n) => round(f(n))).join(', ');
    if (conclusion === 'seriesConverges' || conclusion === 'seriesAbsConverges') {
      let s = 0;
      const marks: string[] = [];
      for (let n = 1; n <= 1e6; n++) {
        s += conclusion === 'seriesAbsConverges' ? Math.abs(f(n)) : f(n);
        if (n === 10 || n === 1000 || n === 1e6) marks.push(`S_${n} = ${round(s)}`);
      }
      return `terms: ${terms}, ... partial sums ${marks.join(', ')} keep growing`;
    }
    return `terms: ${terms}, ... (numeric limit: ${lim.kind === 'finite' ? lim.pretty : lim.kind})`;
  } catch {
    return undefined;
  }
}

const round = (x: number) => String(Math.round(x * 1e4) / 1e4);

/** Generic numeric search: find x in [lo, hi] where a claimed identity/inequality fails. */
export function searchInequality(claim: (x: number) => boolean, lo: number, hi: number, samples = 5000): number | null {
  for (let i = 0; i <= samples; i++) {
    const x = lo + ((hi - lo) * i) / samples;
    if (!claim(x)) return x;
  }
  return null;
}
