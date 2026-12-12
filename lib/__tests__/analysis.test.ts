import { describe, it, expect } from 'vitest';
import { limit, oneSidedLimit, numDerivative, recognize, integrate, riemannSums, bisection } from '../numeric';
import { sequenceLimit, findN, checkN, fixedPoints, iterate, isMonotone } from '../sequences';
import { ratioEstimate, rootEstimate, gradeSeries, partialSums, cauchyProduct } from '../series';
import { radiusEstimate, intervalText } from '../powerSeries';
import { checkDelta, bestDelta, uniformEscape } from '../epsilonDelta';
import { findCounterexample, STATEMENTS } from '../counterexample';
import { analyze, checkSketch } from '../analysis';
import { taylorCoefficients, lagrangeBound, termsForAccuracy, taylorPolynomial } from '../taylor';
import { classifyCritical, criticalPoints2D } from '../multivar';
import { checkOdeSolution, polyRoots, fundamentalSystem } from '../ode';
import { checkSet, parseSet } from '../intervals';
import { gradeOrder, gradeBlank, checkKeyPhrases, splitBlanks, Proof } from '../proofs';
import { newItem, review, dueItems, streak } from '../srs';
import { rng } from '../rng';
import { genDerivative, genIntegral, genLimit } from '../generators';
import { checkExpression, checkAntiderivative } from '../checker';
import { evaluate } from '../expr/evaluate';
import { parse } from '../expr/parser';
import { toText } from '../expr/print';

describe('numeric limits', () => {
  it('finite limits', () => {
    const r = limit('sin(x)/x', 0).limit;
    expect(r.kind).toBe('finite');
    if (r.kind === 'finite') expect(r.value).toBeCloseTo(1, 5);
    const r2 = limit('(x^2-4)/(x-2)', 2).limit;
    expect(r2.kind === 'finite' && r2.pretty).toBe('4');
    const r3 = limit('(1+1/x)^x', Infinity).limit;
    expect(r3.kind === 'finite' && r3.pretty).toBe('e');
    const r4 = limit('(1-cos(x))/x^2', 0).limit;
    expect(r4.kind === 'finite' && r4.pretty).toBe('1/2');
  });
  it('one sided and infinite', () => {
    expect(oneSidedLimit('1/x', 0, 1).kind).toBe('inf');
    expect(oneSidedLimit('1/x', 0, -1).kind).toBe('-inf');
    expect(limit('1/x', 0).limit.kind).toBe('dne');
    expect(limit('1/x^2', 0).limit.kind).toBe('inf');
    expect(limit('abs(x)/x', 0).limit.kind).toBe('dne');
  });
  it('oscillation', () => {
    expect(limit('sin(1/x)', 0).limit.kind).toBe('dne');
    expect(limit('x*sin(1/x)', 0).limit.kind).toBe('finite');
  });
  it('derivatives, recognition, integration', () => {
    expect(numDerivative('sin(x)', 0)).toBeCloseTo(1, 8);
    expect(numDerivative('x^3', 2, 2)).toBeCloseTo(12, 3);
    expect(recognize(Math.PI / 4)).toBe('pi/4');
    expect(recognize(0.75)).toBe('3/4');
    expect(integrate('x^2', 0, 3)).toBeCloseTo(9, 8);
    expect(integrate('sqrt(1-x^2)', 0, 1)).toBeCloseTo(Math.PI / 4, 5);
    const s = riemannSums('x', 0, 1, 10);
    expect(s.lower).toBeCloseTo(0.45, 6);
    expect(s.upper).toBeCloseTo(0.55, 6);
    const b = bisection('x^2 - 2', 0, 2, 40);
    expect(b.root).toBeCloseTo(Math.SQRT2, 8);
  });
});

describe('sequences', () => {
  it('limits', () => {
    const a = sequenceLimit('(n+2)/(n^2+1)');
    expect(a.kind === 'finite' && a.value).toBeCloseTo(0, 5);
    const e = sequenceLimit('(1+1/n)^n');
    expect(e.kind === 'finite' && e.pretty).toBe('e');
    const nr = sequenceLimit('n^(1/n)');
    expect(nr.kind === 'finite' && nr.pretty).toBe('1');
    expect(sequenceLimit('(-1)^n').kind).toBe('oscillates');
    expect(sequenceLimit('n^2').kind).toBe('inf');
  });
  it('epsilon N', () => {
    expect(findN('1/n', 0, 0.01)).toBe(101);
    expect(checkN('1/n', 0, 0.01, 101).ok).toBe(true);
    const bad = checkN('1/n', 0, 0.01, 50);
    expect(bad.ok).toBe(false);
    expect(bad.escape?.n).toBe(50);
  });
  it('recursive sequences', () => {
    const heron = iterate((x) => 0.5 * (x + 2 / x), 2, 8);
    expect(heron[8]).toBeCloseTo(Math.SQRT2, 10);
    expect(isMonotone(heron.slice(1))).toBe('decreasing');
    expect(fixedPoints((x) => 0.5 * (x + 2 / x), 0.5, 3)[0]).toBeCloseTo(Math.SQRT2, 8);
  });
});

describe('series and power series', () => {
  it('test quantities', () => {
    expect(ratioEstimate('n/2^n')).toBeCloseTo(0.5, 2);
    expect(rootEstimate('(n/(2n+1))^n')).toBeCloseTo(0.5, 2);
    expect(partialSums('1/(k*(k+1))', 1, 1000)[999]).toBeCloseTo(1, 2);
    const cp = cauchyProduct((k) => 1 / fact(k), (k) => 1 / fact(k), 6);
    expect(cp[3]).toBeCloseTo(8 / 6, 10); // (1+1)^3/3!
  });
  it('grades verdict, test and detail separately', () => {
    const g = gradeSeries({ verdict: 'convergent', test: 'ratio', detail: '1/2' }, { verdict: 'convergent', tests: ['ratio', 'root'], reason: '', testValue: '1/2' }, (d) => checkExpression(d, '1/2').ok);
    expect(g.verdictOk && g.testOk && g.detailOk).toBe(true);
    const g2 = gradeSeries({ verdict: 'convergent', test: 'term', detail: '' }, { verdict: 'divergent', tests: ['p-series'], reason: '' }, () => false);
    expect(g2.verdictOk).toBe(false);
    expect(g2.testOk).toBe(false);
  });
  it('radius of convergence', () => {
    expect(radiusEstimate('1/n').pretty).toBe('1');
    expect(radiusEstimate('1/n!').pretty).toBe('inf');
    expect(radiusEstimate('2^n').pretty).toBe('1/2');
    expect(radiusEstimate('n!/n^n').pretty).toBe('e');
    expect(intervalText({ center: 0, radius: 1, left: 'converges', right: 'diverges' })).toBe('[-1, 1)');
  });
});

describe('epsilon-delta', () => {
  it('finds escapes and good deltas', () => {
    expect(checkDelta('2x+1', 1, 3, 0.1, 0.04).ok).toBe(true);
    const bad = checkDelta('2x+1', 1, 3, 0.1, 0.2);
    expect(bad.ok).toBe(false);
    expect(bad.escape).toBeDefined();
    expect(bestDelta('2x+1', 1, 3, 0.1)).toBeCloseTo(0.05, 3);
    expect(bestDelta('x^2', 2, 4, 0.5)).toBeCloseTo(Math.sqrt(4.5) - 2, 3);
    expect(uniformEscape('1/x', 0.0001, 1, 0.5, 0.01)).not.toBeNull();
  });
});

describe('counterexamples', () => {
  it('finds classic counterexamples', () => {
    const r = findCounterexample('null-series');
    expect(r.found).toBe(true);
    expect(r.specimen?.id).toBe('harmonic');
    expect(findCounterexample('bounded-convergent').specimen?.id).toBe('alt-sign');
    expect(findCounterexample('alternating-converges').specimen?.id).toBe('alt-nonmonotone');
    expect(findCounterexample('cont-bounded').specimen?.id).toBe('inv-open');
    expect(findCounterexample('convergent-bounded').found).toBe(false);
  });
  it('every false statement has a counterexample', () => {
    for (const s of STATEMENTS.filter((t) => !t.isTrue)) expect(findCounterexample(s.id).found, s.id).toBe(true);
  });
});

describe('graph analysis and sketch checking', () => {
  it('finds key points', () => {
    const a = analyze('x^3 - 3x', -3, 3);
    const kinds = a.points.map((p) => p.kind);
    expect(kinds).toContain('max');
    expect(kinds).toContain('min');
    expect(kinds).toContain('inflection');
    expect(a.points.filter((p) => p.kind === 'zero').length).toBe(3);
  });
  it('asymptotes and holes', () => {
    const a = analyze('1/(x-1)', -3, 3);
    expect(a.points.some((p) => p.kind === 'vertical-asymptote' && Math.abs(p.x - 1) < 1e-6)).toBe(true);
    expect(a.horizontalAsymptotes.length).toBe(2);
    const h = analyze('(x^2-1)/(x-1)', -3, 3);
    expect(h.points.some((p) => p.kind === 'hole' && Math.abs(p.y - 2) < 1e-4)).toBe(true);
  });
  it('checks a sketch', () => {
    const good = checkSketch('x^2', { points: [{ kind: 'min', x: 0 }, { kind: 'zero', x: 0 }], intervals: [{ from: -5, to: 0, increasing: false, concaveUp: true }, { from: 0, to: 5, increasing: true, concaveUp: true }], rightEnd: 'inf' }, -5, 5);
    expect(good.ok).toBe(true);
    const bad = checkSketch('x^2', { points: [{ kind: 'max', x: 0 }], intervals: [{ from: 0, to: 5, increasing: false, concaveUp: true }] }, -5, 5);
    expect(bad.ok).toBe(false);
    expect(bad.issues.join(' ')).toMatch(/increasing/);
  });
});

describe('taylor, several variables, ODE', () => {
  it('taylor', () => {
    const c = taylorCoefficients('exp(x)', 0, 4);
    expect(c[4]).toBeCloseTo(1 / 24, 10);
    expect(lagrangeBound('sin(x)', 0, 1, 3)).toBeLessThan(1 / 24 + 1e-9);
    expect(termsForAccuracy('exp(x)', 0, 1, 1e-4)).toBe(7);
    const p = taylorPolynomial('cos(x)', 0, 4);
    expect(evaluate(p, { x: 0.1 })).toBeCloseTo(Math.cos(0.1), 7);
  });
  it('critical points', () => {
    expect(classifyCritical('x^2 - y^2', ['x', 'y'], { x: 0, y: 0 }).type).toBe('saddle point');
    expect(classifyCritical('x^2 + y^2', ['x', 'y'], { x: 0, y: 0 }).type).toBe('local min');
    expect(classifyCritical('x^4 + y^4', ['x', 'y'], { x: 0, y: 0 }).type).toBe('no decision');
    expect(criticalPoints2D('x^3 - 3x + y^2').length).toBe(2);
  });
  it('ODE checking', () => {
    expect(checkOdeSolution('exp(x^2/2)', { rhs: 'x*y', order: 1, domain: [-2, 2] }).ok).toBe(true);
    expect(checkOdeSolution('4*exp(1-cos(x)) - 1', { rhs: 'sin(x)*y + sin(x)', order: 1, initial: { x0: 0, values: [3] }, domain: [-2, 2] }).ok).toBe(true);
    const wrongIc = checkOdeSolution('exp(1-cos(x)) - 1', { rhs: 'sin(x)*y + sin(x)', order: 1, initial: { x0: 0, values: [3] }, domain: [-2, 2] });
    expect(wrongIc.ok).toBe(false);
    expect(wrongIc.message).toMatch(/initial condition/);
    expect(checkOdeSolution('exp(x) + 2exp(-x)', { residual: 'y2 - y', order: 2, domain: [-2, 2] }).ok).toBe(true);
    const roots = polyRoots([1, 0, 1]);
    expect(roots.map((r) => Math.abs(r.im)).sort()).toEqual([1, 1]);
    expect(fundamentalSystem([1, -2, 1])).toEqual(['exp(1*x)', 'x*exp(1*x)']);
  });
});

describe('sets, proofs, spaced repetition', () => {
  it('sets', () => {
    expect(checkSet('[-8/3, 2]', '[-8/3,2]').ok).toBe(true);
    expect(checkSet('(-8/3, 2]', '[-8/3, 2]').ok).toBe(false);
    expect(checkSet('(-inf, 1) u (3, inf)', '(-inf,1) U (3,inf)').ok).toBe(true);
    expect(parseSet('[1, inf]').ok).toBe(false);
  });
  it('proof grading', () => {
    const proof: Proof = { id: 'p', title: '', statement: '', source: '', moduleId: 'm', idea: '', steps: [{ id: 'a', text: 'Let [[e]] > 0', justification: 'j1' }, { id: 'b', text: 'Choose' }, { id: 'c', text: 'Then' }], blanks: [{ id: 'e', accepted: ['epsilon'], kind: 'text' }, { id: 'd', accepted: ['eps/2'], kind: 'math' }], justifications: [], examTemplate: '' };
    expect(gradeOrder(proof, ['a', 'b', 'c']).correct).toBe(true);
    const g = gradeOrder(proof, ['b', 'a', 'c']);
    expect(g.firstWrong).toBe(0);
    expect(gradeBlank(proof.blanks[0], 'ε')).toBe(true);
    expect(gradeBlank(proof.blanks[1], '0.5*eps')).toBe(true);
    expect(checkKeyPhrases('Let eps > 0. By the triangle inequality ...', [['let ε'], ['triangle inequality']]).ok).toBe(true);
    expect(splitBlanks('a [[x]] b')).toHaveLength(3);
  });
  it('spaced repetition 1, 3, 7 days', () => {
    const day = 86400000;
    let it = newItem('m1', 0);
    expect(it.due).toBe(day);
    it = review(it, true, day);
    expect(it.due).toBe(day + 3 * day);
    it = review(it, true, 4 * day);
    expect(it.due).toBe(11 * day);
    it = review(it, true, 11 * day);
    expect(it.retired).toBe(true);
    const lapsed = review(newItem('m2', 0), false, day);
    expect(lapsed.stage).toBe(0);
    expect(dueItems([newItem('a', 0), newItem('b', 10 * day)], 2 * day).map((x) => x.id)).toEqual(['a']);
    expect(streak(['2026-12-10', '2026-12-11', '2026-12-9'], new Date(2026, 11, 11))).toBe(3);
  });
});

describe('generators produce checkable problems', () => {
  it('derivatives', () => {
    const r = rng(1);
    for (let i = 0; i < 30; i++) {
      const g = genDerivative(r);
      expect(checkExpression(g.answer, toText(parse(g.answer))).ok).toBe(true);
    }
  });
  it('integrals have correct answers', () => {
    const r = rng(2);
    for (let i = 0; i < 40; i++) {
      const g = genIntegral(r);
      expect(checkAntiderivative(g.answer, g.integrand, 'x', { domain: [0.2, 3] }).ok, g.integrand).toBe(true);
    }
  });
  it('limits have correct answers', () => {
    const r = rng(3);
    for (let i = 0; i < 30; i++) {
      const g = genLimit(r);
      const at = g.at === 'inf' ? Infinity : Number(g.at);
      const lim = limit(g.f, at).limit;
      expect(lim.kind, g.f).toBe('finite');
      if (lim.kind === 'finite') expect(lim.value).toBeCloseTo(evaluate(parse(g.answer)), 3);
    }
  });
});

function fact(n: number) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
