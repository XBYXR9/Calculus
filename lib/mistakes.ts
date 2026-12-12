import { Node, contains } from './expr/ast';
import { tryParse } from './expr/parser';
import { toText } from './expr/print';
import { derivative, interestingNodes, DiffMistakes } from './expr/diff';
import { compareNodes } from './checker';
import { simplify } from './expr/simplify';
import { evaluate } from './expr/evaluate';

/**
 * Plain-English diagnosis of a wrong derivative. Tries "mutant" differentiations (one mistake at
 * one node) and reports the first that matches the student's answer.
 */
export function diagnoseDerivative(fSrc: string, answer: string, x = 'x'): string | null {
  const f = tryParse(fSrc);
  const u = tryParse(answer);
  if (!f.ok || !u.ok) return null;
  const correct = derivative(f.node, x);
  const matches = (cand: Node) => compareNodes(u.node, cand, { vars: [x] }).ok;
  if (matches(correct)) return null;

  for (const node of interestingNodes(f.node)) {
    const tries: [DiffMistakes, (n: Node) => string][] = [];
    if (node.type === 'call' || (node.type === 'bin' && node.op === '^')) {
      tries.push([{ forgetInner: node }, (n) => {
        let inner: Node;
        if (n.type === 'call') inner = n.args[0];
        else if (n.type === 'bin' && contains(n.right, x)) inner = n.right; // a^u
        else inner = (n as { left: Node }).left; // u^k
        const innerD = derivative(inner, x);
        return `You differentiated ${toText(n)} but forgot the inner derivative ${toText(innerD)} (chain rule: outer derivative times inner derivative).`;
      }]);
    }
    if (node.type === 'bin' && node.op === '*') tries.push([{ productNoSum: node }, (n) => `For the product ${toText(n)} you multiplied the derivatives (f'g'). The product rule is (fg)' = f'g + fg'.`]);
    if (node.type === 'bin' && node.op === '/') {
      tries.push([{ quotientSignFlip: node }, (n) => `In the quotient rule for ${toText(n)} the sign in the numerator is a minus: (f/g)' = (f'g - fg')/g^2.`]);
      tries.push([{ quotientNoSquare: node }, (n) => `In the quotient rule for ${toText(n)} the denominator must be squared: (f/g)' = (f'g - fg')/g^2.`]);
    }
    if (node.type === 'bin' && node.op === '^') {
      tries.push([{ powerNoDecrement: node }, (n) => `Power rule slip in ${toText(n)}: (x^n)' = n x^(n-1), the exponent goes down by one.`]);
      tries.push([{ expPowerRule: node }, (n) => `${toText(n)} has the variable in the exponent, so the power rule does not apply. Use (a^u)' = a^u ln(a) u'.`]);
    }
    for (const [m, msg] of tries) {
      try {
        const mutant = derivative(f.node, x, m);
        if (matches(mutant)) return msg(node);
      } catch { /* ignore */ }
    }
  }
  // generic patterns
  const negCorrect = simplify({ type: 'neg', arg: correct });
  if (matches(negCorrect)) return 'Your answer has the wrong sign. Check derivatives like (cos x)\' = -sin x and the minus in the quotient rule.';
  const ratio = constantRatio(u.node, correct, x);
  if (ratio !== null && Math.abs(ratio - 1) > 1e-6) return `Your answer is off by a constant factor (yours is ${round(ratio)} times the correct one). Check the inner derivative or a coefficient.`;
  if (matches(f.node)) return 'You wrote the function itself, not its derivative.';
  return null;
}

/** If a/b is (numerically) constant, return it. */
export function constantRatio(a: Node, b: Node, x = 'x'): number | null {
  const pts = [0.3, 0.7, 1.3, 1.9, 2.6, -0.4, -1.7];
  let r: number | null = null;
  for (const p of pts) {
    const va = evaluate(a, { [x]: p });
    const vb = evaluate(b, { [x]: p });
    if (!Number.isFinite(va) || !Number.isFinite(vb) || Math.abs(vb) < 1e-9) continue;
    const q = va / vb;
    if (r === null) r = q;
    else if (Math.abs(q - r) > 1e-6 * (1 + Math.abs(r))) return null;
  }
  return r;
}

const round = (v: number) => String(Math.round(v * 1000) / 1000);

/** Diagnose a wrong antiderivative. */
export function diagnoseIntegral(integrand: string, answer: string, x = 'x'): string | null {
  const ig = tryParse(integrand);
  const u = tryParse(answer);
  if (!ig.ok || !u.ok) return null;
  const du = derivative(u.node, x);
  const ratio = constantRatio(du, ig.node, x);
  if (ratio !== null) {
    if (Math.abs(ratio + 1) < 1e-6) return 'Sign error: differentiating your answer gives minus the integrand. (Typical: the antiderivative of sin x is -cos x.)';
    if (Math.abs(ratio - 1) > 1e-6) return `Differentiating your answer gives ${round(ratio)} times the integrand. You probably forgot to divide by the inner derivative after a substitution (for example the antiderivative of e^(3x) is e^(3x)/3).`;
  }
  return null;
}

/** Common slips with limits, given the "form" of the problem. */
export function diagnoseLimit(answer: string, form: '0/0' | 'inf/inf' | '1^inf' | '0*inf' | 'inf-inf' | null, correct: string): string | null {
  const a = answer.replace(/\s/g, '').toLowerCase();
  if (form === '0/0' && a === '0' && correct !== '0') return '0/0 is not 0. It is an indeterminate form: you have to resolve it (factor, expand, l\'Hospital, known limits) before you can read off a value.';
  if (form === '0/0' && (a === '1') && correct !== '1') return '0/0 is not 1 either. Resolve the form first.';
  if (form === 'inf/inf' && a === '1' && correct !== '1') return 'inf/inf is not 1. Divide numerator and denominator by the fastest growing term.';
  if (form === '1^inf' && a === '1' && correct !== '1') return '1^inf is an indeterminate form, not 1. Think of (1 + 1/n)^n -> e. Rewrite as exp(n ln(...)).';
  if (form === '0*inf' && a === '0' && correct !== '0') return '0 times inf is not automatically 0. Rewrite as a quotient and resolve it.';
  if (form === 'inf-inf' && a === '0' && correct !== '0') return 'inf - inf is not 0. Combine into one fraction or multiply by the conjugate.';
  return null;
}

/** Checks applied to free-text reasoning: returns warnings for typical exam mistakes. */
export function proofWarnings(text: string): string[] {
  const t = text.toLowerCase();
  const out: string[] = [];
  if (/divid\w* by x\b/.test(t) && !/x\s*(!=|≠|\\neq|is not|non-?zero)\s*0?/.test(t)) out.push('You divided by x, but x could be 0. Treat x = 0 separately or say why x != 0.');
  if (/(ratio|root) test/.test(t) && /= ?1\b/.test(t) && /converg/.test(t)) out.push('If the ratio or root limit equals 1 the test gives no information. Use another test.');
  if (/series/.test(t) && /converg/.test(t) && !/(null|-> ?0|to 0|zero)/.test(t)) out.push('Check that the terms go to 0 before using a series test (term test, Thm 5.5).');
  if (/l'?h[oô]s?pital/.test(t) && !/(0\/0|inf\/inf|∞\/∞|indeterminate)/.test(t)) out.push('Before using l\'Hospital, state that you have the form 0/0 or inf/inf.');
  return out;
}
