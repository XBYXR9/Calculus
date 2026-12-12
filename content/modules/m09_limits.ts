import type { Module } from '../types';

const r = String.raw;

export const limits: Module = {
  id: 'limits',
  number: 9,
  title: 'Limits of functions',
  short: 'Limits',
  lecture: 'Ch. 7 Limits of functions (24/25: ch. 8)',
  summary: r`$\lim_{x \to x_0} f(x) = L$ means: whenever $x$ gets close to $x_0$ (but not equal), $f(x)$ gets close to $L$. Two equivalent definitions: with sequences (Def 8.4) and with $\varepsilon$-$\delta$ (Thm 8.7). The value $f(x_0)$ does **not** matter. Limits from the left and right can differ.`,
  topics: [
    {
      id: 'def',
      title: 'Sequences and epsilon-delta',
      pages: [
        { kind: 'analogy', title: 'The approach, not the arrival', body: r`A limit is about the road to $x_0$, not the destination. You can put a pothole at $x_0$ (redefine $f(x_0)$, or leave it undefined): the limit does not care. $\frac{x^2 - 1}{x - 1}$ is undefined at 1, but on the way it behaves like $x + 1$, so the limit is 2.` },
        { kind: 'formal', title: 'Def 8.4, Thm 8.7 (24/25)', body: r`Let $x_0$ be an accumulation point of $D$.
**Def 8.4** $\lim_{x \to x_0} f(x) = L$ if for **every** sequence $(x_n) \subseteq D \setminus \{x_0\}$ with $x_n \to x_0$ we have $f(x_n) \to L$.
**Thm 8.7 (i)** Equivalent:
$$\forall \varepsilon > 0\ \exists \delta > 0\ \forall x \in D: 0 < |x - x_0| < \delta \Rightarrow |f(x) - L| < \varepsilon.$$
One-sided limits (Ex 8.6): only sequences from the left ($x_n < x_0$) or right. The limit exists iff both one-sided limits exist and agree.` },
        { kind: 'example', title: 'Showing a limit does not exist', body: r`$f(x) = \sin\frac1x$ at 0: take $x_n = \frac{1}{2\pi n} \to 0$: $f(x_n) = 0$. Take $y_n = \frac{1}{2\pi n + \pi/2} \to 0$: $f(y_n) = 1$. Two sequences, two different limits: by Def 8.4 there is no limit.

Signum at 0: left limit $-1$, right limit $+1$: no limit.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Compute.', challenge: {
          id: 'yt-hole', type: 'limit', title: 'A hole', f: '(x^2 - 4)/(x - 2)', at: '2', answer: '4', form: '0/0',
          prompt: r`$\lim_{x \to 2} \frac{x^2 - 4}{x - 2}$`,
          hints: ['Factor the numerator.', '$(x-2)(x+2)$.', 'Cancel, then plug in.'],
          solution: '$x + 2 \\to 4$.', examTip: 'Cancelling is allowed because $x \\ne 2$ along the way.',
        } },
      ],
    },
    {
      id: 'techniques',
      title: 'Limit techniques',
      pages: [
        { kind: 'analogy', title: 'Tool belt', body: r`Most limits fall to one of: plug in (if continuous), factor and cancel, expand with the conjugate, divide by the highest power, squeeze, or a famous limit ($\frac{\sin x}{x} \to 1$). Later: l'Hospital.` },
        { kind: 'formal', title: 'Thm 8.8 limit laws', body: r`If $f \to L$ and $g \to M$ at $x_0$: $f \pm g \to L \pm M$, $fg \to LM$, $\frac{f}{g} \to \frac LM$ if $M \ne 0$. Squeeze: $f \le h \le g$ near $x_0$ and $L = M$ $\Rightarrow h \to L$.
Famous (Ex 9.9): $\lim_{x \to 0} \frac{\sin x}{x} = 1$, and $\lim_{x \to 0} \frac{e^x - 1}{x} = 1$.` },
        { kind: 'example', title: 'Squeeze with sine', body: r`$\lim_{x \to 0} x \sin\frac1x$: $|x \sin\frac1x| \le |x| \to 0$, so the limit is 0.

$\lim_{x \to 0} \frac{\sin 3x}{x} = 3 \cdot \frac{\sin 3x}{3x} \to 3$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'One-sided.', challenge: {
          id: 'yt-onesided', type: 'limit', title: 'One side', f: '1/(x - 1)', at: '1', side: 'right', answer: 'inf',
          prompt: r`$\lim_{x \to 1^+} \frac{1}{x - 1}$`,
          hints: ['From the right, $x - 1 > 0$ and small.', '1 divided by a small positive number.', 'Grows without bound.'],
          solution: '$+\\infty$.', examTip: 'Say which side and the sign of the denominator.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Epsilon-delta definition of a limit of a function. Why the 0 < |x - x0|?', answer: r`$\forall \varepsilon > 0\ \exists \delta > 0: 0 < |x - x_0| < \delta \Rightarrow |f(x) - L| < \varepsilon$. The $0 <$ excludes $x_0$ itself: $f(x_0)$ does not matter.` },
  stuck: {
    visual: 'Zoom into the graph near x0 from both sides. Do both ends of the curve aim at the same height?',
    algebraic: r`Plug in. If you get $\frac00$: factor, rationalise or use a famous limit. If $\frac{c}{0}$ with $c \ne 0$: check signs from each side ($\pm\infty$).`,
  },
  challenges: [
    { id: 'lim-sin', type: 'limit', title: 'Famous limit', exam: true, f: 'sin(5x)/(2x)', at: '0', answer: '5/2', form: '0/0',
      prompt: r`$\lim_{x \to 0} \frac{\sin 5x}{2x}$`, hints: ['Use $\\frac{\\sin u}{u} \\to 1$.', 'Write $\\frac52 \\cdot \\frac{\\sin 5x}{5x}$.', '$\\frac52$.'], solution: '$\\frac52$.', examTip: 'Make the argument of sin appear in the denominator.' },
    { id: 'lim-conj', type: 'limit', title: 'Conjugate', exam: true, f: '(sqrt(x + 4) - 2)/x', at: '0', answer: '1/4', form: '0/0',
      prompt: r`$\lim_{x \to 0} \frac{\sqrt{x+4} - 2}{x}$`, hints: ['Multiply by $\\sqrt{x+4} + 2$.', 'Numerator becomes $x$.', '$\\frac{1}{\\sqrt{x+4} + 2}$.'], solution: '$\\frac14$.', examTip: 'Third binomial formula.' },
    { id: 'lim-cos', type: 'limit', title: '1 - cos', f: '(1 - cos(x))/x^2', at: '0', answer: '1/2', form: '0/0',
      prompt: r`$\lim_{x \to 0} \frac{1 - \cos x}{x^2}$`, hints: ['Multiply by $1 + \\cos x$.', '$\\frac{\\sin^2 x}{x^2 (1 + \\cos x)}$.', '$1 \\cdot \\frac12$.'], solution: '$\\frac12$.', examTip: 'Or use Taylor: $1 - \\cos x = \\frac{x^2}{2} + \\dots$' },
    { id: 'lim-inf-rat', type: 'limit', title: 'At infinity', f: '(3x^2 + 1)/(x^2 - x)', at: 'inf', answer: '3', form: 'inf/inf',
      prompt: r`$\lim_{x \to \infty} \frac{3x^2 + 1}{x^2 - x}$`, hints: ['Divide by $x^2$.', '$\\frac{3 + 1/x^2}{1 - 1/x}$.', '3.'], solution: '3.', examTip: 'Same trick as for sequences.' },
    { id: 'lim-squeeze', type: 'limit', title: 'Squeeze', f: 'x^2*sin(1/x)', at: '0', answer: '0',
      prompt: r`$\lim_{x \to 0} x^2 \sin\frac1x$`, hints: ['$|\\sin| \\le 1$.', '$|x^2 \\sin\\frac1x| \\le x^2$.', 'Squeeze.'], solution: '0.', examTip: 'Write the two bounds.' },
    { id: 'lim-sign', type: 'limit', title: 'Two sides', exam: true, f: 'abs(x)/x', at: '0', answer: 'dne',
      prompt: r`$\lim_{x \to 0} \frac{|x|}{x}$ (type dne if it does not exist)`, hints: ['Compute from the right.', 'And from the left.', '$1 \\ne -1$.'], solution: 'Right: 1, left: -1, so the limit does not exist.', examTip: 'Give both one-sided limits as proof.' },
    { id: 'lim-exp', type: 'limit', title: 'Exponential', f: '(exp(2x) - 1)/x', at: '0', answer: '2', form: '0/0',
      prompt: r`$\lim_{x \to 0} \frac{e^{2x} - 1}{x}$`, hints: ['$\\frac{e^u - 1}{u} \\to 1$.', '$u = 2x$.', '$2 \\cdot 1$.'], solution: '2.', examTip: 'Recognise the derivative of $e^{2x}$ at 0.' },
    { id: 'lim-seq-crit', type: 'choice', title: 'Sequence criterion',
      prompt: r`To show $\lim_{x \to 0} \cos\frac1x$ does not exist, it suffices to ...`,
      options: ['find two sequences $x_n \\to 0$, $y_n \\to 0$ with different limits of $f(x_n)$, $f(y_n)$', 'find one sequence where $f(x_n)$ converges', 'show $f(0)$ is undefined', 'show $f$ is bounded'], correct: 0,
      hints: ['Def 8.4 needs every sequence.', 'To break "every", one bad pair is enough.', '$x_n = \\frac{1}{2\\pi n}$, $y_n = \\frac{1}{(2n+1)\\pi}$.'], solution: 'Two sequences with different limits.', examTip: 'Write the sequences and the two limits (1 and -1).' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-lim-seq', kind: 'definition', name: 'Limit via sequences (Def 8.4, 24/25)', statement: r`$\lim_{x \to x_0} f(x) = L$ iff for every sequence $(x_n) \subseteq D \setminus \{x_0\}$ with $x_n \to x_0$: $f(x_n) \to L$.`, hypotheses: ['x0 accumulation point of D', 'x_n != x0'], keyPhrases: [['every sequence', 'all sequences', 'for all sequences'], ['x_n \\to x_0', 'x_n -> x_0', 'x_n -> x0'], ['f(x_n) \\to L', 'f(x_n) -> L']], source: 'Def 8.4 (24/25)' },
    { id: 'fc-lim-eps', kind: 'theorem', name: 'Epsilon-delta limit (Thm 8.7, 24/25)', statement: r`$\forall \varepsilon > 0\ \exists \delta > 0\ \forall x \in D: 0 < |x - x_0| < \delta \Rightarrow |f(x) - L| < \varepsilon$.`, keyPhrases: [['\\exists \\delta', 'exists delta', 'exists δ'], ['0 < |x - x_0|', '0<|x-x_0|', '0 < |x-x0|'], ['|f(x) - L| <', '|f(x)-L|<']], source: 'Thm 8.7 (24/25)' },
  ],
  formulas: [
    { title: 'Famous limits', latex: r`\lim_{x \to 0} \frac{\sin x}{x} = 1,\quad \lim_{x \to 0} \frac{e^x - 1}{x} = 1` },
  ],
};
