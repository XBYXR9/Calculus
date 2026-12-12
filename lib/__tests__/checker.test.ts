import { describe, it, expect } from 'vitest';
import { checkExpression, checkAntiderivative, checkNumber } from '../checker';
import { diagnoseDerivative, diagnoseIntegral, diagnoseLimit, proofWarnings } from '../mistakes';

describe('answer checker', () => {
  it('accepts equivalent forms and says so', () => {
    const r = checkExpression('2 sin(x) cos(x)', 'sin(2x)');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.equivalentForm).toBe(true);
    expect(checkExpression('0.5', '1/2').ok).toBe(true);
    expect(checkExpression('(x+1)^2', 'x^2 + 2x + 1').ok).toBe(true);
    expect(checkExpression('x^2/(1+x)', 'x - 1 + 1/(x+1)').ok).toBe(true);
  });
  it('rejects with a concrete point', () => {
    const r = checkExpression('x^2 + 1', 'x^2 - 1');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.counterexample).toBeDefined();
      expect(r.message).toMatch(/At x = /);
    }
  });
  it('flags domain differences', () => {
    const r = checkExpression('2 ln(x)', 'ln(x^2)');
    expect(r.ok).toBe(false);
  });
  it('rejects unknown variables', () => {
    const r = checkExpression('y + 1', 'x + 1');
    expect(r.ok).toBe(false);
  });
  it('reports parse errors', () => {
    const r = checkExpression('sin(', 'sin(x)');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.parseError).toBe(true);
  });
  it('antiderivatives up to a constant', () => {
    expect(checkAntiderivative('x*exp(x) - exp(x) + 7', 'x*exp(x)').ok).toBe(true);
    expect(checkAntiderivative('-cos(x)^2/2 + C', 'sin(x)*cos(x)').ok).toBe(true);
    expect(checkAntiderivative('x*exp(x)', 'x*exp(x)').ok).toBe(false);
  });
  it('numbers', () => {
    expect(checkNumber('pi/2', Math.PI / 2).ok).toBe(true);
    expect(checkNumber('3', 2).ok).toBe(false);
  });
  it('sequences with integer variables', () => {
    expect(checkExpression('n(n+1)/2', 'sum(k, k, 1, n)', { integerVars: ['n'] }).ok).toBe(true);
  });
});

describe('mistake detection', () => {
  it('forgotten inner derivative', () => {
    const m = diagnoseDerivative('sin(x^2)', 'cos(x^2)');
    expect(m).toMatch(/forgot the inner derivative 2/);
  });
  it('product rule as product of derivatives', () => {
    expect(diagnoseDerivative('x^2*sin(x)', '2x*cos(x)')).toMatch(/product rule/);
  });
  it('quotient rule sign', () => {
    expect(diagnoseDerivative('sin(x)/x', '(x*cos(x) + sin(x))/x^2')).toMatch(/minus/);
  });
  it('sign error', () => {
    expect(diagnoseDerivative('cos(x)', 'sin(x)')).toMatch(/sign/);
  });
  it('power rule', () => {
    expect(diagnoseDerivative('x^3', '3x^3')).toMatch(/exponent goes down/);
  });
  it('exponential treated like a power', () => {
    expect(diagnoseDerivative('2^x', 'x*2^(x-1)')).toMatch(/power rule does not apply/);
  });
  it('no message for a correct answer', () => {
    expect(diagnoseDerivative('sin(x^2)', '2x cos(x^2)')).toBeNull();
  });
  it('integral factor slip', () => {
    expect(diagnoseIntegral('exp(3x)', 'exp(3x)')).toMatch(/divide by the inner derivative/);
    expect(diagnoseIntegral('sin(x)', 'cos(x)')).toMatch(/Sign error/);
  });
  it('limit forms', () => {
    expect(diagnoseLimit('0', '0/0', '2')).toMatch(/0\/0 is not 0/);
    expect(diagnoseLimit('1', '1^inf', 'e')).toMatch(/indeterminate/);
  });
  it('proof text warnings', () => {
    expect(proofWarnings('we divide by x and get 1').join(' ')).toMatch(/x could be 0/);
  });
});
