import type { Module } from '../types';

const r = String.raw;

export const power: Module = {
  id: 'power',
  number: 8,
  title: 'Power series',
  short: 'Power series',
  lecture: 'Ch. 6 Power series',
  summary: r`A power series $\sum a_n (x - x_0)^n$ is an "infinite polynomial". It converges on an interval around $x_0$ with **radius** $r$: absolutely inside, divergent outside, and the two endpoints need their own check. Exam task: radius plus interval **with endpoints**.`,
  topics: [
    {
      id: 'radius',
      title: 'Radius of convergence',
      pages: [
        { kind: 'analogy', title: 'A circle of trust', body: r`Around the centre $x_0$ there is a circle of trust of radius $r$. Inside, the series behaves perfectly (absolutely convergent). Outside, the terms blow up. On the boundary anything can happen, so you check the two endpoints by hand.` },
        { kind: 'formal', title: 'Def 6.1, Thm 6.2, Thm 6.5', body: r`$$\alpha = \limsup_{n \to \infty} \sqrt[n]{|a_n|},\qquad r = \frac{1}{\alpha}$$ (Cauchy-Hadamard; $r = \infty$ if $\alpha = 0$, $r = 0$ if $\alpha = \infty$).
**Thm 6.2** $|x - x_0| < r$: absolutely convergent; $|x - x_0| > r$: divergent.
**Thm 6.5 (ratio formula)** If the limit exists: $r = \lim \left|\frac{a_n}{a_{n+1}}\right|$. (Note: $a_n$ over $a_{n+1}$, the reverse of the ratio test!)` },
        { kind: 'example', title: 'Ex 6.4', body: r`$\sum \frac{x^n}{n}$: $\left|\frac{a_n}{a_{n+1}}\right| = \frac{n+1}{n} \to 1$, so $r = 1$.
- $x = 1$: $\sum \frac1n$ diverges (harmonic).
- $x = -1$: $\sum \frac{(-1)^n}{n}$ converges (Leibniz).
Interval of convergence $[-1, 1)$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Radius and interval.', challenge: {
          id: 'yt-radius', type: 'radius', title: 'Radius',
          prompt: r`$\sum_{n=1}^\infty \frac{(x - 2)^n}{3^n}$. Radius and interval of convergence?`, radius: '3', interval: '(-1, 5)',
          hints: ['$a_n = 3^{-n}$, root: $\\sqrt[n]{|a_n|} = \\frac13$.', '$r = 3$, centre 2.', 'At both endpoints the terms are $(\\pm1)^n$: not null.'],
          solution: '$r = 3$; at $x = 5$ and $x = -1$ the terms do not go to 0. Interval $(-1, 5)$.', examTip: 'Always test both endpoints explicitly.',
        } },
      ],
    },
    {
      id: 'functions',
      title: 'exp, sin, cos as power series',
      pages: [
        { kind: 'analogy', title: 'Functions made of polynomials', body: r`Polynomials are easy: add, multiply, differentiate. Power series let us build the most important functions from them, and their properties follow from the series.` },
        { kind: 'formal', title: 'Def 5.24, Ex 6.6', body: r`$$e^x = \sum_{n=0}^\infty \frac{x^n}{n!},\quad \cos x = \sum_{n=0}^\infty \frac{(-1)^n x^{2n}}{(2n)!},\quad \sin x = \sum_{n=0}^\infty \frac{(-1)^n x^{2n+1}}{(2n+1)!}$$
All have $r = \infty$. $e^{x+y} = e^x e^y$ (Cauchy product), $\cos$ is even, $\sin$ is odd, $\cos^2 x + \sin^2 x = 1$.` },
        { kind: 'example', title: 'Gaps in the series', body: r`$\sum \frac{x^{2n}}{4^n}$ has $a_k = 0$ for odd $k$: the ratio formula fails. Substitute $y = x^2$: $\sum \frac{y^n}{4^n}$ has radius 4 in $y$, so $|x|^2 < 4$, $r = 2$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Radius.', challenge: {
          id: 'yt-gap', type: 'radius', title: 'Gaps',
          prompt: r`$\sum_{n=0}^\infty \frac{x^{2n}}{9^n}$: radius and interval?`, radius: '3', interval: '(-3, 3)',
          hints: ['Substitute $y = x^2$.', 'Radius in $y$ is 9.', '$|x| < 3$; at $\\pm 3$ terms are 1.'],
          solution: '$r = 3$, interval $(-3, 3)$.', examTip: 'Substitute for gap series.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Cauchy-Hadamard formula and the ratio formula for the radius.', answer: r`$r = \frac{1}{\limsup \sqrt[n]{|a_n|}}$, and $r = \lim \left|\frac{a_n}{a_{n+1}}\right|$ if it exists.` },
  stuck: {
    visual: 'Draw the number line with the centre and two marks at distance r. Inside: green. Outside: red. Endpoints: grey, test them.',
    algebraic: r`Read off $a_n$ (the coefficient of $(x - x_0)^n$), use root or ratio formula, then plug both endpoints into the series and use the series tests.`,
  },
  challenges: [
    { id: 'rad-n2', type: 'radius', title: 'Both endpoints', exam: true,
      prompt: r`$\sum_{n=1}^\infty \frac{x^n}{n^2}$: radius and interval?`, radius: '1', interval: '[-1, 1]',
      hints: ['$r = \\lim \\frac{(n+1)^2}{n^2}$.', '$r = 1$.', 'At $\\pm 1$: $\\sum \\frac{1}{n^2}$ converges absolutely.'], solution: '$r = 1$, interval $[-1, 1]$.', examTip: 'Absolute convergence at an endpoint covers both.' },
    { id: 'rad-fact', type: 'radius', title: 'Factorial',
      prompt: r`$\sum_{n=0}^\infty \frac{x^n}{n!}$: radius and interval?`, radius: 'inf', interval: '(-inf, inf)',
      hints: ['Ratio formula.', '$\\frac{(n+1)!}{n!} = n + 1$.', '$\\to \\infty$.'], solution: '$r = \\infty$, all of $\\mathbb{R}$.', examTip: 'Write $r = \\infty$, interval $\\mathbb{R}$.' },
    { id: 'rad-nfact', type: 'radius', title: 'Radius zero',
      prompt: r`$\sum_{n=0}^\infty n!\, x^n$: radius and interval?`, radius: '0', interval: '[0, 0]',
      hints: ['Ratio formula.', '$\\frac{n!}{(n+1)!} = \\frac{1}{n+1}$.', 'Only at the centre.'], solution: '$r = 0$, converges only at $x = 0$.', examTip: 'Write the set as $\\{0\\}$.' },
    { id: 'rad-shift', type: 'radius', title: 'Shifted, alternating', exam: true,
      prompt: r`$\sum_{n=1}^\infty \frac{(-1)^n (x+1)^n}{n \cdot 2^n}$: radius and interval?`, radius: '2', interval: '(-3, 1]',
      hints: ['Centre $-1$, $|a_n| = \\frac{1}{n 2^n}$.', '$r = 2$.', '$x = 1$: $\\sum \\frac{(-1)^n}{n}$ converges (Leibniz). $x = -3$: $\\sum \\frac1n$ diverges.'],
      solution: '$r = 2$, interval $(-3, 1]$.', examTip: 'Plug in the endpoints carefully, including the sign factor.' },
    { id: 'rad-sqrt', type: 'radius', title: 'Square root',
      prompt: r`$\sum_{n=1}^\infty \frac{x^n}{\sqrt n}$: radius and interval?`, radius: '1', interval: '[-1, 1)',
      hints: ['$r = 1$.', '$x = 1$: $\\sum \\frac{1}{\\sqrt n}$.', '$x = -1$: Leibniz.'], solution: '$[-1, 1)$.', examTip: 'Same pattern as Ex 6.4.' },
    { id: 'rad-root', type: 'radius', title: 'Root formula', exam: true,
      prompt: r`$\sum_{n=1}^\infty \left(\frac{n}{n+1}\right)^{n^2} x^n$: radius? (Interval: open.)`, radius: 'e', interval: '(-e, e)',
      hints: ['Root: $\\sqrt[n]{a_n} = \\left(\\frac{n}{n+1}\\right)^n$.', '$= \\frac{1}{(1+1/n)^n} \\to \\frac1e$.', '$r = e$. At $\\pm e$ the terms do not go to 0.'],
      solution: '$r = e$, interval $(-e, e)$.', examTip: 'Exponent $n^2$: always root formula.' },
    { id: 'ratio-vs-radius', type: 'choice', title: 'Which fraction?',
      prompt: r`The ratio formula for the radius (Thm 6.5) is`, options: ['$\\lim |a_n / a_{n+1}|$', '$\\lim |a_{n+1} / a_n|$', '$\\limsup |a_n|$', '$\\lim |a_n|^n$'], correct: 0,
      hints: ['Test on $\\sum 2^n x^n$: radius $\\frac12$.', '$\\frac{2^n}{2^{n+1}} = \\frac12$.', 'Upside down compared to the ratio test.'], solution: '$r = \\lim |a_n / a_{n+1}|$.', examTip: 'Sanity check with a geometric series.' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-ch', kind: 'theorem', name: 'Cauchy-Hadamard (Def 6.1, Thm 6.2)', statement: r`$r = 1 / \limsup \sqrt[n]{|a_n|}$. For $|x - x_0| < r$ the series converges absolutely, for $|x - x_0| > r$ it diverges.`, hypotheses: ['endpoints |x - x0| = r not decided'], keyPhrases: [['limsup'], ['absolut'], ['diverg']], source: 'Thm 6.2' },
    { id: 'fc-ratio-radius', kind: 'theorem', name: 'Ratio formula (Thm 6.5)', statement: r`If $\lim \left|\frac{a_n}{a_{n+1}}\right|$ exists (in $[0, \infty]$), it equals the radius $r$.`, hypotheses: ['a_n != 0 for large n', 'limit exists'], keyPhrases: [['a_n / a_{n+1}', 'a_n/a_{n+1}', '\\frac{a_n}{a_{n+1}}']], source: 'Thm 6.5' },
  ],
  formulas: [
    { title: 'Radius', latex: r`r = \frac{1}{\limsup \sqrt[n]{|a_n|}} = \lim \left|\frac{a_n}{a_{n+1}}\right|` },
    { title: 'sin and cos', latex: r`\cos x = \sum \frac{(-1)^n x^{2n}}{(2n)!},\ \sin x = \sum \frac{(-1)^n x^{2n+1}}{(2n+1)!}` },
  ],
};
