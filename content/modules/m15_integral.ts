import type { Module } from '../types';

const r = String.raw;

export const integral: Module = {
  id: 'integral',
  number: 15,
  title: 'Riemann integral and the FTC',
  short: 'Integral & FTC',
  lecture: 'Ch. 11 Integration (24/25: 12.1 to 12.22)',
  summary: r`The integral is the signed area under a graph, defined by squeezing it between lower and upper sums of rectangles. Monotone and continuous functions are integrable. The **fundamental theorem of calculus** links integrals and derivatives: integrate by finding an antiderivative.`,
  topics: [
    {
      id: 'riemann',
      title: 'Riemann sums',
      pages: [
        { kind: 'analogy', title: 'Lego bricks under a curve', body: r`Fill the area under the curve with rectangles that stay below it (lower sum) and cover it with rectangles that stick out above (upper sum). Make the bricks thinner. If both totals squeeze to the same number, that number is the integral.`, widget: { name: 'riemann', params: { f: 'x^2', a: 0, b: 1 } } },
        { kind: 'formal', title: 'Def 12.1, 12.2, Thm 12.5 to 12.7 (24/25)', body: r`For a decomposition $Z: a = x_0 < \dots < x_n = b$:
$$s(Z) = \sum \inf_{[x_{k-1}, x_k]} f \cdot (x_k - x_{k-1}),\quad S(Z) = \sum \sup_{[x_{k-1}, x_k]} f \cdot (x_k - x_{k-1}).$$
$f$ is **Riemann integrable** if $\sup_Z s(Z) = \inf_Z S(Z)$.
**Thm 12.5 (Riemann criterion)** integrable iff $\forall \varepsilon > 0\ \exists Z: S(Z) - s(Z) < \varepsilon$.
**Thm 12.6** monotone $\Rightarrow$ integrable. **Thm 12.7** continuous $\Rightarrow$ integrable. The Dirichlet function ($1$ on $\mathbb{Q}$, $0$ else) is not: $s = 0$, $S = 1$ always.` },
        { kind: 'example', title: 'Monotone: the telescoping trick', body: r`For increasing $f$ and the equidistant decomposition with $n$ pieces of width $\frac{b-a}{n}$:
$$S(Z) - s(Z) = \frac{b - a}{n} \sum_{k=1}^n \big(f(x_k) - f(x_{k-1})\big) = \frac{b - a}{n}(f(b) - f(a)) \to 0.$$
That is the proof of Thm 12.6.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Compute a sum.', challenge: {
          id: 'yt-uppersum', type: 'number', title: 'Upper sum',
          prompt: r`Upper sum of $f(x) = x$ on $[0, 1]$ with 4 equal pieces.`, answer: '5/8',
          hints: ['Increasing: sup at the right end.', '$\\frac14\\left(\\frac14 + \\frac24 + \\frac34 + 1\\right)$.', '$\\frac14 \\cdot \\frac{10}{4}$.'],
          solution: '$\\frac{10}{16} = \\frac58$.', examTip: 'For increasing functions: upper = right endpoints.',
        } },
      ],
    },
    {
      id: 'ftc',
      title: 'Fundamental theorem',
      pages: [
        { kind: 'analogy', title: 'The odometer', body: r`If $f$ is your speed, $F(x) = \int_a^x f$ is your odometer reading. How fast does the odometer change? At exactly your current speed: $F' = f$. And the distance between two times is the difference of odometer readings: $\int_a^b f = F(b) - F(a)$.`, widget: { name: 'accumulate', params: { f: 'cos(x)', a: 0 } } },
        { kind: 'formal', title: 'Thm 12.10, 12.21 (24/25)', body: r`**Thm 12.10 (1st FTC)** $f$ integrable on $[a, b]$ with antiderivative $F$ ($F' = f$) $\Rightarrow \int_a^b f(x)\,dx = F(b) - F(a)$.
**Thm 12.21 (2nd FTC)** $f$ integrable $\Rightarrow F(x) = \int_a^x f(t)\,dt$ is Lipschitz; if $f$ is continuous at $x$, then $F'(x) = f(x)$.
Remark 12.13: integrable functions without an antiderivative exist (sign function), and derivatives that are not integrable too.` },
        { kind: 'example', title: 'Using both', body: r`$\int_0^\pi \sin x\,dx = [-\cos x]_0^\pi = 1 + 1 = 2$.
$\frac{d}{dx}\int_0^{x^2} e^{t^2} dt = e^{x^4} \cdot 2x$ (2nd FTC plus chain rule).` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Differentiate an integral.', challenge: {
          id: 'yt-ftc2', type: 'expr', title: '2nd FTC',
          prompt: r`$F(x) = \int_1^{x^3} \frac{1}{t}\,dt$. Compute $F'(x)$ for $x > 0$.`, answer: '3/x',
          hints: ['$F(x) = G(x^3)$ with $G\' = \\frac1t$.', 'Chain rule: $\\frac{1}{x^3} \\cdot 3x^2$.', 'Simplify.'],
          solution: '$\\frac{3}{x}$ (indeed $F = 3\\ln x$).', examTip: 'Upper limit $u(x)$: $F\' = f(u(x))\\, u\'(x)$.',
        } },
      ],
    },
  ],
  remember: { prompt: 'State both fundamental theorems.', answer: r`1st: $F' = f$, $f$ integrable $\Rightarrow \int_a^b f = F(b) - F(a)$. 2nd: $F(x) = \int_a^x f$ is differentiable at every continuity point of $f$ with $F'(x) = f(x)$.` },
  stuck: {
    visual: 'Draw the rectangles. Lower sum: each rectangle touches the curve from below. Upper: from above.',
    algebraic: 'Find an antiderivative using the table backwards (power rule, exp, sin, cos, 1/x), then evaluate F(b) - F(a).',
  },
  challenges: [
    { id: 'int-poly', type: 'number', title: 'Polynomial', exam: true, prompt: r`$\int_0^2 (3x^2 - 2x + 1)\,dx$`, answer: '6',
      hints: ['Antiderivative $x^3 - x^2 + x$.', 'At 2: $8 - 4 + 2$.', 'At 0: 0.'], solution: '6.', examTip: 'Write $[F(x)]_a^b$.' },
    { id: 'int-exp', type: 'number', title: 'Exponential', prompt: r`$\int_0^1 e^{2x}\,dx$`, answer: '(e^2 - 1)/2',
      hints: ['Antiderivative $\\frac12 e^{2x}$.', '$\\frac12(e^2 - 1)$.', 'Check by differentiating.'], solution: '$\\frac{e^2 - 1}{2}$.', examTip: 'Divide by the inner constant.' },
    { id: 'int-anti', type: 'expr', title: 'Antiderivative', check: 'antiderivative', integrand: '1/(1 + x^2) + 1/x', answer: 'arctan(x) + ln(x)', diagnose: { kind: 'integral', integrand: '1/(1 + x^2) + 1/x' },
      prompt: r`Find an antiderivative of $\frac{1}{1 + x^2} + \frac1x$ ($x > 0$).`, hints: ['Table backwards.', '$(\\arctan x)\' = \\frac{1}{1+x^2}$.', '$(\\ln x)\' = \\frac1x$.'], solution: '$\\arctan x + \\ln x + C$.', examTip: 'Any constant is fine.' },
    { id: 'ftc-chain', type: 'expr', title: 'FTC + chain', exam: true, answer: '2x*sin(x^2) - sin(x)',
      prompt: r`$F(x) = \int_x^{x^2} \sin t\,dt$. Compute $F'(x)$.`, hints: ['$F(x) = G(x^2) - G(x)$.', 'Chain rule on $G(x^2)$.', '$\\sin(x^2)\\cdot 2x - \\sin x$.'], solution: '$2x\\sin(x^2) - \\sin x$.', examTip: 'Lower limits enter with a minus.' },
    { id: 'dirichlet-tf', type: 'truefalse', title: 'Bounded => integrable?', isTrue: false, statementId: 'bounded-integrable',
      prompt: 'Every bounded function on [0, 1] is Riemann integrable.', explanation: 'The Dirichlet function is bounded, but every lower sum is 0 and every upper sum is 1.',
      hints: ['Rationals are dense.', 'Dirichlet function.', '$s(Z) = 0$, $S(Z) = 1$.'], solution: 'False.', examTip: 'Ex 12.3 (24/25).' },
    { id: 'riemann-lower', type: 'number', title: 'Lower sum', prompt: r`Lower sum of $f(x) = x^2$ on $[0, 2]$ with 2 equal pieces.`, answer: '1',
      hints: ['Pieces $[0,1], [1,2]$.', 'Increasing: inf at left ends.', '$1 \\cdot 0 + 1 \\cdot 1$.'], solution: '1.', examTip: 'Left endpoints for increasing functions.' },
    { id: 'monotone-int-proof', type: 'proof', proofId: 'monotone-integrable', title: 'Monotone => integrable', exam: true, points: 4,
      prompt: 'Prove Thm 12.6 for increasing f.', hints: ['Equidistant decomposition.', 'Sup and inf at the interval ends.', 'Telescoping.'], solution: 'See the proof builder.', examTip: 'Use the Riemann criterion.' },
    { id: 'ftc1-proof', type: 'proof', proofId: 'ftc1', title: '1st FTC', exam: true, points: 5,
      prompt: 'Prove Thm 12.10.', hints: ['Any decomposition $Z$.', 'MVT on each piece: $F(x_k) - F(x_{k-1}) = f(\\xi_k)\\Delta x_k$.', 'So $s(Z) \\le F(b) - F(a) \\le S(Z)$.'], solution: 'See the proof builder.', examTip: 'MVT on each subinterval.' },
    { id: 'ftc2-proof', type: 'proof', proofId: 'ftc2', title: '2nd FTC', exam: true, points: 5,
      prompt: 'Prove $F\'(x_0) = f(x_0)$ for continuous $f$ (Thm 12.21).', hints: ['$\\frac{F(x_0+h) - F(x_0)}{h} - f(x_0) = \\frac1h \\int_{x_0}^{x_0+h} (f(t) - f(x_0))dt$.', 'Continuity: $|f(t) - f(x_0)| < \\varepsilon$ for $|t - x_0| < \\delta$.', 'Estimate the integral.'], solution: 'See the proof builder.', examTip: 'Write $f(x_0)$ as $\\frac1h \\int f(x_0)\\,dt$.' },
  ],
  proofs: [
    {
      id: 'monotone-integrable', moduleId: 'integral', title: 'Monotone functions are integrable', source: 'Thm 12.6 (24/25)',
      statement: r`An increasing $f: [a, b] \to \mathbb{R}$ is Riemann integrable.`,
      idea: 'For equidistant points, S - s telescopes to (b - a)(f(b) - f(a))/n.',
      steps: [
        { id: 's1', text: r`Let $\varepsilon > 0$ and $Z_n$ the equidistant decomposition $x_k = a + k\frac{b-a}{n}$.`, justification: 'jcrit' },
        { id: 's2', text: r`$f$ increasing: $\sup$ on $[x_{k-1}, x_k]$ is $f(x_k)$, $\inf$ is $[[b1]]$.`, justification: 'jmono' },
        { id: 's3', text: r`$S(Z_n) - s(Z_n) = \frac{b-a}{n}\sum_{k=1}^n (f(x_k) - f(x_{k-1})) = \frac{(b-a)(f(b)-f(a))}{n}$.`, justification: 'jtel' },
        { id: 's4', text: r`For $n$ large this is $< \varepsilon$, so $f$ is integrable.`, justification: 'jcrit' },
      ],
      blanks: [{ id: 'b1', accepted: ['f(x_{k-1})', 'f(x_(k-1))'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jcrit', label: 'Riemann criterion (Thm 12.5)' },
        { id: 'jmono', label: 'Monotonicity' },
        { id: 'jtel', label: 'Telescoping sum' },
      ],
      examTemplate: r`Equidistant $Z_n$; $S - s = \frac{b-a}{n}\sum (f(x_k) - f(x_{k-1})) = \frac{(b-a)(f(b) - f(a))}{n} < \varepsilon$ for large $n$. Riemann criterion.`,
      keyPhrases: [['telescop'], ['(f(b) - f(a))', 'f(b)-f(a)', 'f(b) - f(a)'], ['Riemann criterion', '12.5']],
    },
    {
      id: 'ftc1', moduleId: 'integral', title: '1st fundamental theorem', source: 'Thm 12.10 (24/25)',
      statement: r`$f$ integrable on $[a, b]$, $F' = f$. Then $\int_a^b f = F(b) - F(a)$.`,
      idea: 'MVT on each subinterval turns F(b) - F(a) into a Riemann sum.',
      steps: [
        { id: 's1', text: r`Let $Z$ be any decomposition. $F(b) - F(a) = \sum_{k=1}^n (F(x_k) - F(x_{k-1}))$.`, justification: 'jtel' },
        { id: 's2', text: r`By the MVT: $F(x_k) - F(x_{k-1}) = [[b1]] \cdot (x_k - x_{k-1})$ for some $\xi_k$.`, justification: 'jmvt' },
        { id: 's3', text: r`$\inf f \le f(\xi_k) \le \sup f$ on each piece, so $s(Z) \le F(b) - F(a) \le S(Z)$.`, justification: 'jbound' },
        { id: 's4', text: r`Since $f$ is integrable, $\sup s(Z) = \inf S(Z) = \int_a^b f$, which must equal $F(b) - F(a)$.`, justification: 'jint' },
      ],
      blanks: [{ id: 'b1', accepted: ['f(xi_k)', 'f(\\xi_k)', 'f(ξ_k)', "F'(\\xi_k)", 'f(ξk)'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jtel', label: 'Telescoping sum' },
        { id: 'jmvt', label: 'Mean value theorem' },
        { id: 'jbound', label: 'inf <= value <= sup' },
        { id: 'jint', label: 'Def 12.2 integrability' },
      ],
      examTemplate: r`$F(b) - F(a) = \sum (F(x_k) - F(x_{k-1})) = \sum f(\xi_k)\Delta x_k$ (MVT), hence $s(Z) \le F(b) - F(a) \le S(Z)$ for all $Z$, so it equals $\int_a^b f$.`,
      keyPhrases: [['mean value', 'MVT'], ['s(Z) \\le', 's(Z) <='], ['S(Z)']],
    },
    {
      id: 'ftc2', moduleId: 'integral', title: '2nd fundamental theorem', source: 'Thm 12.21 (24/25)',
      statement: r`$f$ integrable, continuous at $x_0$, $F(x) = \int_a^x f$. Then $F'(x_0) = f(x_0)$.`,
      idea: 'The average of f over a tiny interval is close to f(x0).',
      steps: [
        { id: 's1', text: r`$\frac{F(x_0 + h) - F(x_0)}{h} - f(x_0) = \frac1h \int_{x_0}^{x_0+h} \big(f(t) - [[b1]]\big)\,dt$.`, justification: 'jadd' },
        { id: 's2', text: r`Let $\varepsilon > 0$. By continuity there is $\delta$ with $|f(t) - f(x_0)| < \varepsilon$ for $|t - x_0| < \delta$.`, justification: 'jcont' },
        { id: 's3', text: r`For $0 < |h| < \delta$ the right side is at most $\frac{1}{|h|} \cdot |h| \varepsilon = \varepsilon$ in absolute value.`, justification: 'jest' },
      ],
      blanks: [{ id: 'b1', accepted: ['f(x_0)', 'f(x0)'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jadd', label: 'Additivity (Thm 12.14) and integral of a constant' },
        { id: 'jcont', label: 'Continuity at x0 (epsilon-delta)' },
        { id: 'jest', label: 'Triangle inequality for integrals (Thm 12.19)' },
      ],
      examTemplate: r`$\left|\frac{F(x_0+h) - F(x_0)}{h} - f(x_0)\right| = \left|\frac1h \int_{x_0}^{x_0+h} (f(t) - f(x_0))\,dt\right| \le \varepsilon$ for $|h| < \delta$.`,
      keyPhrases: [['\\frac1h', '1/h'], ['f(t) - f(x_0)', 'f(t)-f(x_0)', 'f(t) - f(x0)'], ['\\delta', 'delta', 'δ']],
    },
  ],
  flashcards: [
    { id: 'fc-riemann', kind: 'theorem', name: 'Riemann criterion (Thm 12.5, 24/25)', statement: r`$f$ bounded on $[a, b]$ is integrable iff $\forall \varepsilon > 0\ \exists Z: S(Z) - s(Z) < \varepsilon$.`, hypotheses: ['f bounded'], keyPhrases: [['S(Z) - s(Z)', 'S(Z)-s(Z)'], ['\\varepsilon', 'eps', 'ε']], source: 'Thm 12.5 (24/25)' },
    { id: 'fc-ftc1', kind: 'theorem', name: '1st FTC (Thm 12.10, 24/25)', statement: r`$f$ integrable on $[a, b]$ and $F' = f$ $\Rightarrow \int_a^b f = F(b) - F(a)$.`, hypotheses: ['f integrable', 'F antiderivative of f'], keyPhrases: [['integrable'], ["F' = f", "F'=f", 'antiderivative'], ['F(b) - F(a)', 'F(b)-F(a)']], source: 'Thm 12.10 (24/25)' },
    { id: 'fc-ftc2', kind: 'theorem', name: '2nd FTC (Thm 12.21, 24/25)', statement: r`$F(x) = \int_a^x f$ is Lipschitz, and $F'(x_0) = f(x_0)$ wherever $f$ is continuous.`, hypotheses: ['f integrable', 'continuity at x0 for differentiability'], keyPhrases: [['\\int_a^x', 'int_a^x'], ['continuous'], ["F'(x_0) = f(x_0)", "F'(x0) = f(x0)", "F' = f"]], source: 'Thm 12.21 (24/25)' },
  ],
  formulas: [
    { title: 'FTC', latex: r`\int_a^b f(x)\,dx = F(b) - F(a),\ \frac{d}{dx}\int_a^{u(x)} f = f(u(x))u'(x)` },
  ],
};
