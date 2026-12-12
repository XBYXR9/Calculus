import { describe, it, expect } from 'vitest';
import { parseLatex, latexToUnicode, splitRich, richToHtml } from '../latex';

describe('latex subset', () => {
  it('parses fractions, scripts and big operators', () => {
    const t = parseLatex('\\sum_{k=1}^{n} \\frac{1}{k^2}');
    expect(t.t).toBe('row');
    expect(latexToUnicode('x^2')).toBe('x²');
    expect(latexToUnicode('a_n')).toBe('aₙ');
    expect(latexToUnicode('\\frac{1}{n}')).toBe('1/n');
    expect(latexToUnicode('\\frac{x+1}{2}')).toBe('(x + 1)/2');
    expect(latexToUnicode('\\forall \\varepsilon > 0')).toBe('∀ ε > 0');
    expect(latexToUnicode('\\mathbb{R}')).toBe('ℝ');
    expect(latexToUnicode('\\lim_{n \\to \\infty} a_n')).toBe('lim(n → ∞) aₙ');
    expect(latexToUnicode('|a_n - a| < \\varepsilon')).toBe('|aₙ - a| < ε');
    expect(latexToUnicode('\\sqrt{x}')).toBe('√x');
    expect(latexToUnicode('e^{x^2}')).toBe('e^(x²)');
  });
  it('cases and left/right', () => {
    const u = latexToUnicode('|x| = \\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}');
    expect(u).toContain('{');
    expect(latexToUnicode('\\left( \\frac{1}{2} \\right)^n')).toBe('(1/2)ⁿ');
  });
  it('splits rich text', () => {
    const p = splitRich('Let $\\varepsilon > 0$. Then $$|a_n| < 1$$ **done**');
    expect(p.map((x) => x.kind)).toEqual(['text', 'inline', 'text', 'display', 'text', 'bold']);
    expect(richToHtml('a $\\frac{1}{2}$')).toContain('class="fr"');
  });
});
