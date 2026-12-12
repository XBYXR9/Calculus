import type { Module } from '../types';

const r = String.raw;

export const improper: Module = {
  id: 'improper',
  number: 17,
  title: 'Improper integrals and uniform convergence',
  short: 'Improper',
  lecture: 'Ch. 11 Integration (24/25: 12.15 to 12.18, 12.31 to 12.40)',
  summary: r`Integrals over infinite intervals or of unbounded functions are defined as limits. The benchmark: $\int_1^\infty x^{-\alpha}$ converges iff $\alpha > 1$, $\int_0^1 x^{-\alpha}$ iff $\alpha < 1$. Plus: why you can swap limit and integral only under **uniform** convergence.`,
  topics: [
    {
      id: 'improper',
      title: 'Improper integrals',
      pages: [
        { kind: 'analogy', title: 'Infinite length, finite paint', body: r`Can an infinitely long strip be painted with a finite amount of paint? Yes, if it gets thin fast enough: under $\frac{1}{x^2}$ the total area from 1 to $\infty$ is exactly 1. Under $\frac1x$ it is infinite.` },
        { kind: 'formal', title: 'Def 12.31, 12.34, Thm 12.39 (24/25)', body: r`$\int_a^\infty f := \lim_{b \to \infty} \int_a^b f$ if the limit exists. For a singularity at $a$: $\int_a^b f := \lim_{c \to a^+} \int_c^b f$. Over $\mathbb{R}$: split at a point, **both** halves must converge (Ex 12.35: $\int x\,dx$ diverges, although $\int_{-R}^R x = 0$).
**Ex 12.33** $\int_1^\infty \frac{dx}{x^\alpha} < \infty \iff \alpha > 1$; $\int_0^1 \frac{dx}{x^\alpha} < \infty \iff \alpha < 1$.
**Thm 12.39 (comparison)** $|f| \le g$ and $\int g < \infty$ $\Rightarrow \int f$ converges absolutely.` },
        { kind: 'example', title: 'Compute', body: r`$\int_1^\infty \frac{dx}{x^2} = \lim_{b \to \infty}\left[-\frac1x\right]_1^b = \lim (1 - \frac1b) = 1$.
$\int_0^1 \frac{dx}{\sqrt x} = \lim_{c \to 0}[2\sqrt x]_c^1 = 2$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Compute.', challenge: {
          id: 'yt-improper', type: 'number', title: 'Exponential tail',
          prompt: r`$\int_0^\infty e^{-2x}\,dx$`, answer: '1/2',
          hints: ['Antiderivative $-\\frac12 e^{-2x}$.', '$\\lim_{b \\to \\infty} \\left(-\\frac12 e^{-2b} + \\frac12\\right)$.', '$e^{-2b} \\to 0$.'],
          solution: '$\\frac12$.', examTip: 'Write the limit explicitly.',
        } },
      ],
    },
    {
      id: 'uniform',
      title: 'Uniform convergence',
      pages: [
        { kind: 'analogy', title: 'The whole graph inside the tube', body: r`Pointwise: at each $x$ separately, $f_n(x) \to f(x)$, but some points may lag behind forever. Uniform: the whole graph of $f_n$ eventually fits into an $\varepsilon$-tube around $f$.` },
        { kind: 'formal', title: 'Def 12.16, Thm 12.17 (24/25)', body: r`$f_n \to f$ **uniformly** on $D$ if $\sup_{x \in D}|f_n(x) - f(x)| \to 0$, i.e. $\forall \varepsilon\ \exists n_0\ \forall n \ge n_0\ \forall x \in D: |f_n(x) - f(x)| < \varepsilon$.
**Thm 12.17** $f_n$ integrable, $f_n \to f$ uniformly on $[a, b]$ $\Rightarrow f$ integrable and $\int f_n \to \int f$.
Ex 12.15: spikes $f_n$ with $f_n \to 0$ pointwise but $\int f_n = 1$ for all $n$.` },
        { kind: 'example', title: 'x^n on [0, 1]', body: r`$x^n \to 0$ for $x < 1$ and $\to 1$ at $x = 1$: pointwise limit is discontinuous, so the convergence is not uniform ($\sup|x^n - f| = 1$). On $[0, \frac12]$: $\sup = 2^{-n} \to 0$, uniform.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Decide.', challenge: {
          id: 'yt-uniform-conv', type: 'choice', title: 'Uniform?',
          prompt: r`$f_n(x) = \frac{x}{n}$ on $[0, 1]$ converges to 0 ...`, options: ['uniformly', 'pointwise only'], correct: 0,
          hints: ['Compute $\\sup_{[0,1]} |f_n|$.', '$= \\frac1n$.', '$\\to 0$.'],
          solution: 'Uniformly: $\\sup = \\frac1n \\to 0$. (On $\\mathbb{R}$ it would not be.)', examTip: 'Always compute the sup.',
        } },
      ],
    },
  ],
  remember: { prompt: 'For which alpha do the two benchmark integrals of x^(-alpha) converge?', answer: r`$\int_1^\infty$: $\alpha > 1$. $\int_0^1$: $\alpha < 1$. $\alpha = 1$: both diverge.` },
  stuck: {
    visual: 'Is the area thin at infinity (like 1/x^2) or not thin enough (like 1/x)? Near a singularity: is the spike thin (1/sqrt x) or fat (1/x)?',
    algebraic: 'Replace the problematic limit by a variable, integrate normally, then take the limit. For convergence only: compare with x^(-alpha).',
  },
  challenges: [
    { id: 'imp-alpha', type: 'choice', title: 'Benchmark', exam: true, prompt: r`$\int_1^\infty \frac{dx}{x\sqrt x}$ ...`, options: ['converges', 'diverges'], correct: 0,
      hints: ['$x\\sqrt x = x^{3/2}$.', '$\\alpha = \\frac32$.', '$> 1$.'], solution: 'Converges ($= 2$).', examTip: 'Name alpha.' },
    { id: 'imp-sing', type: 'choice', title: 'Singularity', exam: true, prompt: r`$\int_0^1 \frac{dx}{x^2}$ ...`, options: ['converges', 'diverges'], correct: 1,
      hints: ['At 0.', '$\\alpha = 2$.', 'Needs $\\alpha < 1$.'], solution: 'Diverges.', examTip: 'Near 0 the rule flips.' },
    { id: 'imp-ln', type: 'number', title: 'Log singularity', prompt: r`$\int_0^1 \ln x\,dx$`, answer: '-1',
      hints: ['Antiderivative $x\\ln x - x$.', '$x \\ln x \\to 0$ as $x \\to 0$.', '$-1 - 0$.'], solution: '$-1$.', examTip: 'Write $\\lim_{c \\to 0^+}$.' },
    { id: 'imp-arctan', type: 'number', title: 'Whole line', exam: true, prompt: r`$\int_{-\infty}^\infty \frac{dx}{1 + x^2}$`, answer: 'pi',
      hints: ['Split at 0.', '$\\arctan b \\to \\frac\\pi2$.', 'Two halves.'], solution: '$\\pi$.', examTip: 'Both halves separately.' },
    { id: 'imp-comp', type: 'choice', title: 'Comparison', prompt: r`$\int_1^\infty \frac{\sin^2 x}{x^2}dx$ ...`, options: ['converges by comparison with 1/x^2', 'diverges', 'cannot be decided'], correct: 0,
      hints: ['$0 \\le \\sin^2 \\le 1$.', 'Majorant $\\frac1{x^2}$.', 'Thm 12.39.'], solution: 'Converges absolutely.', examTip: 'Same logic as for series.' },
    { id: 'imp-sym-tf', type: 'truefalse', title: 'Symmetric limit', isTrue: false, exam: true,
      prompt: r`Since $\int_{-R}^R x\,dx = 0$ for all $R$, the improper integral $\int_{-\infty}^\infty x\,dx$ converges to 0.`, explanation: 'Both halves must converge separately; int_0^inf x dx diverges (Ex 12.35).',
      hints: ['Def 12.34.', 'Split at 0.', '$\\int_0^\\infty x = \\infty$.'], solution: 'False.', examTip: 'Ex 12.35 (24/25).' },
    { id: 'unif-xn', type: 'choice', title: 'x^n', prompt: r`$x^n$ on $[0, 1)$ converges to 0 ...`, options: ['uniformly', 'pointwise but not uniformly'], correct: 1,
      hints: ['$\\sup_{[0,1)} x^n$.', 'It is 1 for every $n$.', 'Does not go to 0.'], solution: 'Not uniformly: $\\sup = 1$.', examTip: 'Uniform needs the sup to go to 0.' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-unif-conv', kind: 'definition', name: 'Uniform convergence (Def 12.16, 24/25)', statement: r`$f_n \to f$ uniformly on $D$: $\forall \varepsilon > 0\ \exists n_0\ \forall n \ge n_0\ \forall x \in D: |f_n(x) - f(x)| < \varepsilon$.`, keyPhrases: [['\\forall x', 'for all x'], ['n_0', 'n0'], ['|f_n(x) - f(x)|', '|f_n(x)-f(x)|']], source: 'Def 12.16 (24/25)' },
    { id: 'fc-limint', kind: 'theorem', name: 'Limit and integral (Thm 12.17, 24/25)', statement: r`$f_n$ integrable on $[a,b]$, $f_n \to f$ uniformly $\Rightarrow f$ integrable and $\int_a^b f_n \to \int_a^b f$.`, hypotheses: ['uniform convergence', 'compact interval'], keyPhrases: [['uniform'], ['integrable']], source: 'Thm 12.17 (24/25)' },
  ],
  formulas: [
    { title: 'Benchmarks', latex: r`\int_1^\infty \frac{dx}{x^\alpha} < \infty \iff \alpha > 1,\quad \int_0^1 \frac{dx}{x^\alpha} < \infty \iff \alpha < 1` },
  ],
};
