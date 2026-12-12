import type { Module } from '../types';

const r = String.raw;

export const taylor: Module = {
  id: 'taylor',
  number: 13,
  title: 'Taylor polynomials and series',
  short: 'Taylor',
  lecture: 'Ch. 9 Derivatives (24/25: 10.15 to 10.23)',
  summary: r`Near a point, a smooth function looks like a polynomial: the Taylor polynomial matches value, slope, curvature and so on. The Lagrange remainder tells you how big the error can be. Power series can be differentiated term by term.`,
  topics: [
    {
      id: 'poly',
      title: 'Taylor polynomials',
      pages: [
        { kind: 'analogy', title: 'Impersonation', body: r`The degree-1 Taylor polynomial is the tangent line: it copies value and slope. Degree 2 also copies the bending. Each extra term makes the impersonation convincing on a larger stretch around $x_0$. Move the slider and watch $\sin$ being impersonated by more and more terms.`, widget: { name: 'taylor', params: { f: 'sin(x)', x0: 0 } } },
        { kind: 'formal', title: 'Def 10.21, Thm 10.23 (24/25)', body: r`$$T_n(x) = \sum_{k=0}^n \frac{f^{(k)}(x_0)}{k!}(x - x_0)^k$$
**Thm 10.23 (Taylor, Lagrange remainder)** $f \in C^{n+1}$: $f(x) = T_n(x) + R_n(x)$ with
$$R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - x_0)^{n+1}$$ for some $\xi$ between $x_0$ and $x$.
**Thm 10.15** Power series can be differentiated term by term with the same radius; **Thm 10.20** their coefficients are $a_k = \frac{f^{(k)}(x_0)}{k!}$.` },
        { kind: 'example', title: 'e^x and an error bound', body: r`$e^x = 1 + x + \frac{x^2}{2} + \frac{x^3}{6} + R_3$. For $x = 0.5$: $R_3 = \frac{e^\xi}{24} 0.5^4$ with $\xi \in (0, 0.5)$, so $|R_3| \le \frac{e^{0.5}}{24 \cdot 16} < \frac{2}{384} \approx 0.0052$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Write the polynomial.', challenge: {
          id: 'yt-taylor', type: 'expr', title: 'Degree 2',
          prompt: r`Taylor polynomial of degree 2 of $f(x) = \ln(1 + x)$ at $x_0 = 0$.`, answer: 'x - x^2/2',
          hints: ['$f(0) = 0$, $f\'(x) = \\frac{1}{1+x}$, $f\'\'(x) = -\\frac{1}{(1+x)^2}$.', '$f\'(0) = 1$, $f\'\'(0) = -1$.', '$0 + x - \\frac{1}{2}x^2$.'],
          solution: '$T_2(x) = x - \\frac{x^2}{2}$.', examTip: 'Make a table: k, $f^{(k)}(x)$, $f^{(k)}(x_0)$, coefficient.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Write the Taylor polynomial and the Lagrange remainder.', answer: r`$T_n = \sum_{k=0}^n \frac{f^{(k)}(x_0)}{k!}(x-x_0)^k$, $R_n = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x-x_0)^{n+1}$.` },
  stuck: {
    visual: 'Overlay the graph with T1, T2, T3. Near x0 they hug the curve, further away they peel off.',
    algebraic: 'Compute derivatives in a table, evaluate at x0, divide by k!. For known series (e^x, sin, cos, 1/(1-x)) substitute instead of differentiating.',
  },
  challenges: [
    { id: 'tay-cos', type: 'expr', title: 'cos', exam: true, answer: '1 - x^2/2 + x^4/24',
      prompt: r`Taylor polynomial of degree 4 of $\cos x$ at 0.`, hints: ['Derivatives cycle: cos, -sin, -cos, sin, cos.', 'At 0: 1, 0, -1, 0, 1.', 'Divide by $k!$.'], solution: '$1 - \\frac{x^2}{2} + \\frac{x^4}{24}$.', examTip: 'Only even powers: cos is even.' },
    { id: 'tay-sqrt', type: 'expr', title: 'sqrt at 1', exam: true, answer: '1 + (x-1)/2 - (x-1)^2/8',
      prompt: r`Taylor polynomial of degree 2 of $\sqrt x$ at $x_0 = 1$.`, hints: ['$f\'(x) = \\frac{1}{2\\sqrt x}$, $f\'\'(x) = -\\frac{1}{4} x^{-3/2}$.', 'At 1: $1, \\frac12, -\\frac14$.', 'Coefficient of $(x-1)^2$: $-\\frac{1}{8}$.'], solution: '$1 + \\frac{x-1}{2} - \\frac{(x-1)^2}{8}$.', examTip: 'Keep powers of $(x - x_0)$, do not expand.' },
    { id: 'tay-exp2', type: 'expr', title: 'Substitution', answer: '1 - x^2 + x^4/2',
      prompt: r`Taylor polynomial of degree 4 of $e^{-x^2}$ at 0.`, hints: ['Substitute $u = -x^2$ into $e^u = 1 + u + \\frac{u^2}{2} + \\dots$', '$1 - x^2 + \\frac{x^4}{2}$.', 'Higher terms have degree 6.'], solution: '$1 - x^2 + \\frac{x^4}{2}$.', examTip: 'Substitution is allowed because power series coefficients are unique (Thm 10.20).' },
    { id: 'tay-coef', type: 'number', title: 'Read off a derivative',
      prompt: r`$f(x) = \sum_{k=0}^\infty \frac{x^k}{k+1}$. What is $f^{(3)}(0)$?`, answer: '3/2',
      hints: ['$a_3 = \\frac{f^{(3)}(0)}{3!}$.', '$a_3 = \\frac14$.', '$6 \\cdot \\frac14$.'], solution: '$\\frac32$.', examTip: 'Thm 10.20.' },
    { id: 'tay-error', type: 'number', title: 'Error bound', exam: true,
      prompt: r`Bound the error of $\sin x \approx x$ at $x = 0.1$ using the Lagrange remainder $R_2$ (use $|\cos \xi| \le 1$). Give $\frac{0.1^3}{6}$ as a number.`, answer: '0.1^3/6',
      hints: ['$T_2(x) = x$ (the $x^2$ term is 0).', '$R_2 = \\frac{f\'\'\'(\\xi)}{3!}x^3 = -\\frac{\\cos\\xi}{6}x^3$.', '$\\le \\frac{0.001}{6}$.'], solution: '$\\frac{0.001}{6} \\approx 0.000167$.', examTip: 'Bound $|f^{(n+1)}|$ by its max on the interval.' },
    { id: 'tay-limit', type: 'limit', title: 'Limit with Taylor', f: '(exp(x) - 1 - x)/(1 - cos(x))', at: '0', answer: '1', form: '0/0',
      prompt: r`$\lim_{x \to 0} \frac{e^x - 1 - x}{1 - \cos x}$`, hints: ['$e^x - 1 - x = \\frac{x^2}{2} + \\dots$', '$1 - \\cos x = \\frac{x^2}{2} + \\dots$', 'Ratio of leading terms.'], solution: '1.', examTip: 'Taylor often beats repeated l\'Hospital.' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-taylor', kind: 'theorem', name: 'Taylor with Lagrange remainder (Thm 10.23, 24/25)', statement: r`$f \in C^{n+1}(I)$, $x_0, x \in I$: $f(x) = \sum_{k=0}^n \frac{f^{(k)}(x_0)}{k!}(x - x_0)^k + \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - x_0)^{n+1}$, $\xi$ between $x_0$ and $x$.`, hypotheses: ['f is (n+1) times continuously differentiable'], keyPhrases: [['k!'], ['(n+1)!'], ['\\xi', 'ξ', 'xi']], source: 'Thm 10.23 (24/25)' },
  ],
  formulas: [
    { title: 'Taylor', latex: r`T_n(x) = \sum_{k=0}^n \frac{f^{(k)}(x_0)}{k!}(x - x_0)^k` },
    { title: 'Remainder', latex: r`R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - x_0)^{n+1}` },
    { title: 'Known series', latex: r`\ln(1+x) = x - \frac{x^2}{2} + \frac{x^3}{3} - \dots,\ \frac{1}{1-x} = \sum x^k` },
  ],
};
