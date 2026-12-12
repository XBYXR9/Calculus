import { describe, it, expect } from 'vitest';
import { parse, tryParse } from '../expr/parser';
import { evaluate } from '../expr/evaluate';
import { toText, toLatex } from '../expr/print';
import { derivative } from '../expr/diff';
import { simplify } from '../expr/simplify';

const ev = (s: string, x = 0) => evaluate(parse(s), { x, n: x });

describe('parser', () => {
  it('handles precedence and powers', () => {
    expect(ev('2+3*4')).toBe(14);
    expect(ev('2^3^2')).toBe(512);
    expect(ev('-2^2')).toBe(-4);
    expect(ev('x^-1', 4)).toBe(0.25);
  });
  it('handles implicit multiplication', () => {
    expect(ev('2x', 3)).toBe(6);
    expect(ev('3x(x+1)', 2)).toBe(18);
    expect(ev('2pi')).toBeCloseTo(2 * Math.PI);
    expect(ev('xx', 3)).toBe(9);
  });
  it('handles functions with and without brackets', () => {
    expect(ev('sin(pi/2)')).toBeCloseTo(1);
    expect(ev('sin x', Math.PI / 2)).toBeCloseTo(1);
    expect(ev('sin^2 x + cos^2 x', 0.7)).toBeCloseTo(1);
    expect(ev('ln(e)')).toBeCloseTo(1);
    expect(ev('sqrt(16)')).toBe(4);
    expect(ev('exp(0)')).toBe(1);
  });
  it('handles absolute value bars and factorial', () => {
    expect(ev('|x - 3|', 1)).toBe(2);
    expect(ev('|x|*|x|', -2)).toBe(4);
    expect(ev('5!')).toBe(120);
    expect(ev('(n+1)!', 3)).toBe(24);
  });
  it('handles unicode', () => {
    expect(ev('π')).toBeCloseTo(Math.PI);
    expect(ev('x²', 3)).toBe(9);
    expect(ev('√(9)')).toBe(3);
  });
  it('plain text like x^2/(1+x)', () => {
    expect(ev('x^2/(1+x)', 1)).toBe(0.5);
  });
  it('sums, products, integrals', () => {
    expect(ev('sum(k, k, 1, 10)')).toBe(55);
    expect(ev('prod(k, k, 1, 5)')).toBe(120);
    expect(ev('int(x^2, x, 0, 3)')).toBeCloseTo(9, 6);
    expect(ev('binom(5, 2)')).toBe(10);
  });
  it('odd roots of negatives', () => {
    expect(ev('(-8)^(1/3)')).toBeCloseTo(-2);
  });
  it('reports errors in plain words', () => {
    const r = tryParse('2*(x+1');
    expect(r.ok).toBe(false);
    const r2 = tryParse('x + ) ');
    expect(r2.ok).toBe(false);
  });
});

describe('printing', () => {
  it('round trips through text', () => {
    for (const s of ['x^2/(1+x)', '-(x - 1)', '2*sin(3x)', 'e^(-x^2)', '(x+1)^(1/2)', 'x - (y - z)', 'a/(b/c)']) {
      const n = parse(s);
      const back = parse(toText(n));
      for (const x of [0.3, 1.7, -0.6]) {
        expect(evaluate(back, { x, y: 2, z: 5, a: 3, b: 7, c: 11 })).toBeCloseTo(evaluate(n, { x, y: 2, z: 5, a: 3, b: 7, c: 11 }), 9);
      }
    }
  });
  it('produces LaTeX', () => {
    expect(toLatex(parse('x^2/(1+x)'))).toBe('\\frac{x^{2}}{1 + x}');
    expect(toLatex(parse('sqrt(x)'))).toBe('\\sqrt{x}');
  });
});

describe('symbolic derivative', () => {
  const check = (f: string, df: string) => {
    const d = derivative(parse(f));
    for (const x of [0.3, 0.9, 1.7, 2.2]) expect(evaluate(d, { x })).toBeCloseTo(evaluate(parse(df), { x }), 8);
  };
  it('zoo', () => {
    check('x^5', '5x^4');
    check('sin(x^2)', '2x*cos(x^2)');
    check('x*exp(x)', 'exp(x) + x*exp(x)');
    check('ln(x)/x', '(1 - ln(x))/x^2');
    check('arctan(x)', '1/(1+x^2)');
    check('sqrt(1+x^2)', 'x/sqrt(1+x^2)');
    check('2^x', '2^x*ln(2)');
    check('x^x', 'x^x*(ln(x) + 1)');
    check('tan(x)', '1/cos(x)^2');
  });
  it('simplifies trivial parts', () => {
    expect(toText(derivative(parse('3x')))).toBe('3');
    expect(toText(simplify(parse('0 + x*1')))).toBe('x');
  });
});
