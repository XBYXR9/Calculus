import { Rng } from './rng';
import { parse } from './expr/parser';
import { derivative } from './expr/diff';
import { toText } from './expr/print';

/** Random practice problems. Every generator returns plain data; the UI renders it. */

export interface GenDerivative { kind: 'derivative'; f: string; answer: string; rule: 'power' | 'product' | 'quotient' | 'chain' }

const inner = (r: Rng) => r.pick(['x^2', '3x', 'x^2 + 1', '2x - 1', 'x^3', 'sqrt(x)']);
const outer = (r: Rng) => r.pick(['sin', 'cos', 'exp', 'ln']);

export function genDerivative(r: Rng): GenDerivative {
  const rule = r.pick(['power', 'product', 'quotient', 'chain'] as const);
  let f: string;
  switch (rule) {
    case 'power': f = `${r.int(2, 7)}x^${r.int(2, 6)} - ${r.int(1, 9)}x`; break;
    case 'product': f = `${r.pick(['x^2', 'x', 'x^3'])} * ${r.pick(['sin(x)', 'exp(x)', 'ln(x)', 'cos(x)'])}`; break;
    case 'quotient': f = `${r.pick(['x', 'x^2', 'sin(x)', 'exp(x)'])} / (${r.pick(['x + 1', 'x^2 + 1', '1 - x', 'cos(x) + 2'])})`; break;
    default: f = `${outer(r)}(${inner(r)})`;
  }
  return { kind: 'derivative', f, answer: toText(derivative(parse(f))), rule };
}

export type Technique = 'basic' | 'substitution' | 'parts' | 'partial-fractions';

export interface GenIntegral { kind: 'integral'; integrand: string; answer: string; technique: Technique; hint: string }

export function genIntegral(r: Rng): GenIntegral {
  const a = r.int(2, 5);
  const b = r.int(1, 4);
  const pool: GenIntegral[] = [
    { kind: 'integral', integrand: `${a}x^${b} + ${b}`, answer: `${a}/${b + 1}*x^${b + 1} + ${b}x`, technique: 'basic', hint: 'Power rule backwards: x^n -> x^(n+1)/(n+1).' },
    { kind: 'integral', integrand: `exp(${a}x)`, answer: `exp(${a}x)/${a}`, technique: 'substitution', hint: `Substitute u = ${a}x, dx = du/${a}.` },
    { kind: 'integral', integrand: `cos(${a}x)`, answer: `sin(${a}x)/${a}`, technique: 'substitution', hint: `Substitute u = ${a}x.` },
    { kind: 'integral', integrand: `2x*exp(x^2)`, answer: `exp(x^2)`, technique: 'substitution', hint: 'The derivative of the inner function x^2 is sitting right there.' },
    { kind: 'integral', integrand: `x/(x^2 + ${b})`, answer: `ln(x^2 + ${b})/2`, technique: 'substitution', hint: `u = x^2 + ${b}, du = 2x dx.` },
    { kind: 'integral', integrand: `x*exp(x)`, answer: `x*exp(x) - exp(x)`, technique: 'parts', hint: 'Parts with f = x (gets simpler), g\' = e^x (Ex 12.26).' },
    { kind: 'integral', integrand: `x*cos(x)`, answer: `x*sin(x) + cos(x)`, technique: 'parts', hint: 'Parts with f = x, g\' = cos x.' },
    { kind: 'integral', integrand: `ln(x)`, answer: `x*ln(x) - x`, technique: 'parts', hint: 'Write ln x = 1 * ln x and differentiate the ln (Ex 12.26).' },
    { kind: 'integral', integrand: `x^${b}*ln(x)`, answer: `x^${b + 1}*ln(x)/${b + 1} - x^${b + 1}/${(b + 1) ** 2}`, technique: 'parts', hint: 'Differentiate ln x, integrate the power.' },
    { kind: 'integral', integrand: `1/((x - ${a})*(x + ${b}))`, answer: `(ln(abs(x - ${a})) - ln(abs(x + ${b})))/${a + b}`, technique: 'partial-fractions', hint: `Write 1/((x-${a})(x+${b})) = A/(x-${a}) + B/(x+${b}).` },
    { kind: 'integral', integrand: `sin(x)*cos(x)`, answer: `sin(x)^2/2`, technique: 'substitution', hint: 'u = sin x, du = cos x dx.' },
  ];
  return r.pick(pool);
}

export interface GenLimit { kind: 'limit'; f: string; at: string; answer: string; form: '0/0' | 'inf/inf' | '1^inf' | 'inf-inf' | null; hint: string }

export function genLimit(r: Rng): GenLimit {
  const a = r.int(2, 6);
  const pool: GenLimit[] = [
    { kind: 'limit', f: `(x^2 - ${a * a})/(x - ${a})`, at: `${a}`, answer: `${2 * a}`, form: '0/0', hint: 'Factor the numerator: (x - a)(x + a).' },
    { kind: 'limit', f: `sin(${a}x)/x`, at: '0', answer: `${a}`, form: '0/0', hint: `Write it as ${a} * sin(${a}x)/(${a}x) and use sin(t)/t -> 1 (Ex 9.9).` },
    { kind: 'limit', f: `(${a}x^2 + x)/(x^2 + 1)`, at: 'inf', answer: `${a}`, form: 'inf/inf', hint: 'Divide by x^2.' },
    { kind: 'limit', f: `(1 + ${a}/x)^x`, at: 'inf', answer: `e^${a}`, form: '1^inf', hint: '(1 + a/x)^x -> e^a.' },
    { kind: 'limit', f: `sqrt(x^2 + ${a}x) - x`, at: 'inf', answer: `${a}/2`, form: 'inf-inf', hint: 'Multiply by the conjugate.' },
    { kind: 'limit', f: `(exp(x) - 1)/x`, at: '0', answer: '1', form: '0/0', hint: 'l\'Hospital or the definition of (e^x)\' at 0.' },
    { kind: 'limit', f: `ln(x)/x`, at: 'inf', answer: '0', form: 'inf/inf', hint: 'l\'Hospital: (1/x)/1 (Ex 10.14).' },
    { kind: 'limit', f: `x*ln(x)`, at: '0', answer: '0', form: null, hint: 'Write as ln(x)/(1/x) and use l\'Hospital (Ex 10.14).' },
    { kind: 'limit', f: `(1 - cos(x))/x^2`, at: '0', answer: '1/2', form: '0/0', hint: 'l\'Hospital twice, or the Taylor series of cos.' },
  ];
  return r.pick(pool);
}
