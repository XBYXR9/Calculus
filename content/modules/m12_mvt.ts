import type { Module } from '../types';

const r = String.raw;

export const mvt: Module = {
  id: 'mvt',
  number: 12,
  title: "Mean value theorem, l'Hospital, curve sketching",
  short: 'MVT & sketching',
  lecture: 'Ch. 9 Derivatives (24/25: 10.8 to 10.14)',
  summary: r`The mean value theorem says that somewhere the tangent is parallel to the secant. From it: $f' > 0$ means increasing, $f' = 0$ means constant, and l'Hospital's rule for $\frac00$ limits. Then the full curve sketching recipe: domain, zeros, extrema, inflection points, asymptotes.`,
  topics: [
    {
      id: 'mvt',
      title: 'Fermat and the MVT',
      pages: [
        { kind: 'analogy', title: 'Speed camera', body: r`You drove 120 km in one hour. Then at some instant your speedometer showed exactly 120 km/h. That is the mean value theorem: average slope = instantaneous slope somewhere. Drag the point to find where the tangent is parallel to the secant.`, widget: { name: 'mvt', params: { f: 'x^3 - x', a: -1, b: 2 } } },
        { kind: 'formal', title: 'Thm 10.9, 10.10, 10.12 (24/25)', body: r`**Thm 10.9** $f$ has a local extremum at an inner point $x_0$ and is differentiable there $\Rightarrow f'(x_0) = 0$.
**Thm 10.10 (MVT)** $f$ continuous on $[a, b]$, differentiable on $(a, b)$ $\Rightarrow \exists \xi \in (a, b)$:
$$f'(\xi) = \frac{f(b) - f(a)}{b - a}.$$
(The special case $f(a) = f(b)$ is known as Rolle's theorem; the lecture proves it inside the MVT proof.)
**Thm 10.12** On an interval: $f' \ge 0 \iff f$ increasing; $f' > 0 \Rightarrow$ strictly increasing; $f' = 0 \iff f$ constant (Cor 10.11).` },
        { kind: 'example', title: 'Proving an inequality with the MVT', body: r`Claim: $|\sin x - \sin y| \le |x - y|$. By the MVT, $\sin x - \sin y = \cos(\xi)(x - y)$ for some $\xi$ between them, and $|\cos \xi| \le 1$. Done: $\sin$ is Lipschitz with constant 1.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Find xi.', challenge: {
          id: 'yt-mvt-xi', type: 'number', title: 'Find xi',
          prompt: r`For $f(x) = x^2$ on $[1, 3]$, find $\xi$ from the MVT.`, answer: '2',
          hints: ['Secant slope: $\\frac{9 - 1}{2} = 4$.', '$f\'(\\xi) = 2\\xi$.', '$2\\xi = 4$.'],
          solution: '$\\xi = 2$.', examTip: 'For a parabola, $\\xi$ is always the midpoint.',
        } },
      ],
    },
    {
      id: 'lhospital',
      title: "l'Hospital's rule",
      pages: [
        { kind: 'analogy', title: 'Race of the speeds', body: r`Two runners both start at 0 (a $\frac00$ situation). Who is ahead shortly after depends on their speeds. l'Hospital: compare the derivatives instead of the functions.` },
        { kind: 'formal', title: 'Thm 10.13 (24/25)', body: r`$f, g$ differentiable on $(a, b)$, $g' \ne 0$, and $\lim f = \lim g = 0$ (or both $\pm\infty$) at $a$. If $\lim_{x \to a} \frac{f'(x)}{g'(x)} = L$ exists, then $\lim_{x \to a} \frac{f(x)}{g(x)} = L$.
**Check the hypotheses!** Ex 10.14: $\frac{\ln x}{x}$ at $x \to 1$ is $\frac01$, not $\frac00$: the limit is just 0, and l'Hospital would wrongly give 1.
$0 \cdot \infty$: rewrite as a quotient. $1^\infty$, $0^0$, $\infty^0$: use $f^g = e^{g \ln f}$.` },
        { kind: 'example', title: 'x ln x at 0', body: r`$x \ln x = \frac{\ln x}{1/x}$ is $\frac{-\infty}{\infty}$. Derivatives: $\frac{1/x}{-1/x^2} = -x \to 0$. So $\lim_{x \to 0^+} x \ln x = 0$, and then $x^x = e^{x \ln x} \to e^0 = 1$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Use the rule.', challenge: {
          id: 'yt-lh', type: 'limit', title: "l'Hospital", f: '(exp(x) - 1 - x)/x^2', at: '0', answer: '1/2', form: '0/0',
          prompt: r`$\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$`,
          hints: ['$\\frac00$: differentiate top and bottom.', '$\\frac{e^x - 1}{2x}$: still $\\frac00$.', 'Again: $\\frac{e^x}{2}$.'],
          solution: '$\\frac12$ (l\'Hospital twice).', examTip: 'Write "$\\frac00$, l\'Hospital" at each step.',
        } },
      ],
    },
    {
      id: 'sketch',
      title: 'Curve sketching (application, not a lecture theorem)',
      pages: [
        { kind: 'analogy', title: 'A road trip plan', body: r`To draw a function you need a road map: where it crosses sea level (zeros), the peaks and valleys (extrema), where the road switches from bending left to bending right (inflection), and what happens at the far ends and at forbidden points (asymptotes).` },
        { kind: 'formal', title: 'The recipe', body: r`1. Domain, symmetry. 2. Zeros. 3. $f'$: critical points, sign table, increasing / decreasing (Thm 10.12). 4. $f''$: convex ($f'' > 0$) / concave ($f'' < 0$), inflection points where $f''$ changes sign. 5. Limits at the ends of the domain and at poles: asymptotes. 6. Holes: removable gaps.
Max if $f'$ changes $+ \to -$ (or $f' = 0$, $f'' < 0$), min if $- \to +$.` },
        { kind: 'example', title: 'f(x) = x e^{-x}', body: r`Zero at 0. $f'(x) = (1 - x)e^{-x}$: increasing on $(-\infty, 1)$, decreasing after; max at $x = 1$, $f(1) = \frac1e$. $f''(x) = (x - 2)e^{-x}$: concave on $(-\infty, 2)$, convex after; inflection at 2. $x \to \infty$: $f \to 0$ (horizontal asymptote $y = 0$). $x \to -\infty$: $f \to -\infty$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Sketch it.', challenge: {
          id: 'yt-sketch', type: 'sketch', title: 'Sketch x^3 - 3x', f: 'x^3 - 3x', window: [-3, 3],
          prompt: r`Sketch $f(x) = x^3 - 3x$: mark zeros, extrema and inflection points, and set increasing / decreasing and convex / concave on each interval.`,
          hints: ['$f\'(x) = 3x^2 - 3$: zeros $\\pm 1$.', '$f\'\'(x) = 6x$: inflection at 0.', 'Zeros: $0, \\pm\\sqrt3$. Max at $-1$, min at $1$.'],
          solution: 'Zeros $-\\sqrt3, 0, \\sqrt3$. Max $(-1, 2)$, min $(1, -2)$, inflection $(0, 0)$. Increasing, decreasing, increasing; concave then convex.', examTip: 'Make a sign table for $f\'$ and $f\'\'$.',
        } },
      ],
    },
  ],
  remember: { prompt: "State the MVT and the hypotheses of l'Hospital.", answer: r`MVT: $f$ continuous on $[a,b]$, differentiable on $(a,b)$ $\Rightarrow \exists \xi: f'(\xi) = \frac{f(b)-f(a)}{b-a}$. l'Hospital: $\frac00$ or $\frac\infty\infty$, $g' \ne 0$, and $\lim f'/g'$ exists.` },
  stuck: {
    visual: 'Draw the secant through (a, f(a)) and (b, f(b)). Slide a parallel line until it just touches the graph: there is xi.',
    algebraic: r`For limits: plug in first. Only if you see $\frac00$ or $\frac\infty\infty$ differentiate top and bottom separately (not the quotient rule!).`,
  },
  challenges: [
    { id: 'lh-ln', type: 'limit', title: 'ln over power', f: 'ln(x)/sqrt(x)', at: 'inf', answer: '0', form: 'inf/inf',
      prompt: r`$\lim_{x \to \infty} \frac{\ln x}{\sqrt x}$`, hints: ['$\\frac\\infty\\infty$.', 'Derivatives: $\\frac{1/x}{1/(2\\sqrt x)}$.', '$\\frac{2}{\\sqrt x} \\to 0$.'], solution: '0.', examTip: 'Logs lose against every power.' },
    { id: 'lh-sin', type: 'limit', title: 'Double', exam: true, f: '(x - sin(x))/x^3', at: '0', answer: '1/6', form: '0/0',
      prompt: r`$\lim_{x \to 0} \frac{x - \sin x}{x^3}$`, hints: ['Three times l\'Hospital, or Taylor.', '$\\frac{1 - \\cos x}{3x^2}$, then $\\frac{\\sin x}{6x}$.', '$\\frac16$.'], solution: '$\\frac16$.', examTip: 'Check $\\frac00$ before every step.' },
    { id: 'lh-power', type: 'limit', title: 'x^x', exam: true, f: 'x^x', at: '0', side: 'right', answer: '1', form: '0*inf',
      prompt: r`$\lim_{x \to 0^+} x^x$`, hints: ['$x^x = e^{x \\ln x}$.', '$x \\ln x \\to 0$.', '$e^0$.'], solution: '1.', examTip: 'Exponential trick for variable exponents.' },
    { id: 'lh-trap', type: 'limit', title: 'Hypotheses!', exam: true, f: 'ln(x)/x', at: '1', answer: '0',
      prompt: r`$\lim_{x \to 1} \frac{\ln x}{x}$ (Ex 10.14)`, hints: ['Plug in first.', '$\\frac{0}{1}$.', 'Not $\\frac00$: no l\'Hospital.'], solution: '0, by continuity. l\'Hospital would give the wrong value 1.', examTip: 'Always check the form first.' },
    { id: 'lh-1inf', type: 'limit', title: '1 to the infinity', f: '(1 + sin(x))^(1/x)', at: '0', answer: 'e', form: '1^inf',
      prompt: r`$\lim_{x \to 0} (1 + \sin x)^{1/x}$`, hints: ['$e^{\\ln(1 + \\sin x)/x}$.', 'l\'Hospital on the exponent: $\\frac{\\cos x}{1 + \\sin x} \\to 1$.', '$e^1$.'], solution: '$e$.', examTip: '$1^\\infty$ is not 1.' },
    { id: 'mvt-ineq', type: 'text', title: 'Inequality with MVT', exam: true, points: 4,
      prompt: r`Show with the MVT: $|\arctan x - \arctan y| \le |x - y|$ for all $x, y$.`,
      keyPhrases: [['mean value', 'MVT', '10.10'], ['\\xi', 'ξ', 'xi'], ['1/(1+', '\\frac{1}{1 + \\xi^2}', '\\frac{1}{1+\\xi^2}'], ['\\le 1', '<= 1', '≤ 1']],
      model: r`By the MVT there is $\xi$ between $x$ and $y$ with $\arctan x - \arctan y = \frac{1}{1 + \xi^2}(x - y)$. Since $\frac{1}{1+\xi^2} \le 1$, the claim follows.`,
      hints: ['Apply the MVT to arctan on the interval between x and y.', '$(\\arctan)\'(\\xi) = \\frac{1}{1+\\xi^2}$.', 'Bound by 1.'], solution: r`MVT with $\xi$, derivative $\frac{1}{1+\xi^2} \le 1$.`, examTip: 'Name the theorem and $\\xi$.' },
    { id: 'mono-tf', type: 'truefalse', title: 'f\' > 0 everywhere?', isTrue: false,
      prompt: r`If $f$ is strictly increasing and differentiable, then $f'(x) > 0$ for all $x$.`, explanation: 'x^3 is strictly increasing but f\'(0) = 0. Thm 10.12 only gives f\' >= 0.',
      hints: ['A flat point.', '$x^3$.', '$f\'(0) = 0$.'], solution: 'False: $x^3$.', examTip: 'Strict increase does not force $f\' > 0$.' },
    { id: 'sketch-rational', type: 'sketch', title: 'Rational function', exam: true, f: 'x^2/(x - 1)', window: [-4, 5],
      prompt: r`Sketch $f(x) = \frac{x^2}{x - 1}$: zeros, extrema, asymptotes, monotonicity.`,
      hints: ['Pole at $x = 1$.', '$f\'(x) = \\frac{x(x - 2)}{(x-1)^2}$.', 'Max at 0, min at 2, oblique asymptote $y = x + 1$.'],
      solution: 'Zero 0 (also a local max), min at $(2, 4)$, vertical asymptote $x = 1$, oblique $y = x + 1$.', examTip: 'Polynomial division gives the oblique asymptote.' },
    { id: 'sketch-exp', type: 'sketch', title: 'Bell', f: 'exp(-x^2)', window: [-3, 3],
      prompt: r`Sketch $f(x) = e^{-x^2}$.`, hints: ['$f\'(x) = -2x e^{-x^2}$.', '$f\'\'(x) = (4x^2 - 2) e^{-x^2}$.', 'Inflection at $\\pm \\frac{1}{\\sqrt2}$.'],
      solution: 'Max at 0, inflections at $\\pm\\frac{1}{\\sqrt 2}$, convex outside, concave between; $y = 0$ asymptote.', examTip: 'Even function: symmetry saves half the work.' },
    { id: 'fermat-proof', type: 'proof', proofId: 'fermat', title: 'Extremum => f\' = 0', exam: true, points: 3,
      prompt: 'Prove Thm 10.9.', hints: ['Local max: $f(x) \\le f(x_0)$ near $x_0$.', 'Right difference quotients $\\le 0$, left ones $\\ge 0$.', 'The limit is both.'], solution: 'See the proof builder.', examTip: 'Two one-sided limits with opposite signs.' },
    { id: 'mvt-proof', type: 'proof', proofId: 'mvt', title: 'Mean value theorem', exam: true, points: 5,
      prompt: 'Prove Thm 10.10.', hints: ['Auxiliary $g(x) = f(x) - f(a) - \\frac{f(b) - f(a)}{b - a}(x - a)$.', '$g(a) = g(b) = 0$.', 'EVT gives an extremum inside; Thm 10.9.'], solution: 'See the proof builder.', examTip: 'Subtract the secant.' },
    { id: 'mono-proof', type: 'proof', proofId: 'monotone-deriv', title: "f' > 0 => increasing", exam: true, points: 3,
      prompt: 'Prove: $f\' > 0$ on an interval implies $f$ strictly increasing.', hints: ['Take $x < y$.', 'MVT on $[x, y]$.', '$f(y) - f(x) = f\'(\\xi)(y - x) > 0$.'], solution: 'See the proof builder.', examTip: 'One line with the MVT.' },
  ],
  proofs: [
    {
      id: 'fermat', moduleId: 'mvt', title: 'Local extremum implies f\'(x0) = 0', source: 'Thm 10.9 (24/25)',
      statement: r`If $f$ has a local maximum at an inner point $x_0$ and is differentiable there, then $f'(x_0) = 0$.`,
      idea: 'Right quotients are <= 0, left quotients >= 0, and both tend to f\'(x0).',
      steps: [
        { id: 's1', text: r`There is $\delta > 0$ with $f(x) \le f(x_0)$ for $|x - x_0| < \delta$.`, justification: 'jdef' },
        { id: 's2', text: r`For $0 < h < \delta$: $\frac{f(x_0 + h) - f(x_0)}{h} \le 0$, so $f'(x_0) \le 0$.`, justification: 'jlim' },
        { id: 's3', text: r`For $-\delta < h < 0$: the quotient is $\ge 0$, so $f'(x_0) \ge [[b1]]$.`, justification: 'jlim' },
        { id: 's4', text: r`Hence $f'(x_0) = 0$.`, justification: 'jtri' },
      ],
      blanks: [{ id: 'b1', accepted: ['0'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jdef', label: 'Def 10.8 local maximum (inner point)' },
        { id: 'jlim', label: 'Limits preserve <= (Thm 4.12 iii)' },
        { id: 'jtri', label: 'Trichotomy' },
      ],
      examTemplate: r`Right difference quotients $\le 0 \Rightarrow f'(x_0) \le 0$; left ones $\ge 0 \Rightarrow f'(x_0) \ge 0$. So $f'(x_0) = 0$.`,
      keyPhrases: [['\\le 0', '<= 0'], ['\\ge 0', '>= 0'], ['h > 0', 'h>0', '0 < h']],
    },
    {
      id: 'mvt', moduleId: 'mvt', title: 'Mean value theorem', source: 'Thm 10.10 (24/25)',
      statement: r`$f$ continuous on $[a, b]$, differentiable on $(a, b)$. Then $\exists \xi \in (a, b)$ with $f'(\xi) = \frac{f(b) - f(a)}{b - a}$.`,
      idea: 'Subtract the secant line; the difference has equal end values and hence a flat point.',
      steps: [
        { id: 's1', text: r`Let $g(x) = f(x) - f(a) - \frac{f(b) - f(a)}{b - a}(x - a)$. Then $g(a) = g(b) = [[b1]]$.`, justification: 'jaux' },
        { id: 's2', text: r`$g$ is continuous on the compact $[a, b]$, so it attains max and min.`, justification: 'jevt' },
        { id: 's3', text: r`If $g$ is constant, any $\xi$ works. Otherwise max or min lies at an inner point $\xi \in (a, b)$, and $g'(\xi) = 0$.`, justification: 'jfermat' },
        { id: 's4', text: r`$g'(\xi) = f'(\xi) - \frac{f(b) - f(a)}{b - a} = 0$.`, justification: 'jaux' },
      ],
      blanks: [{ id: 'b1', accepted: ['0'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jaux', label: 'Auxiliary function (subtract the secant)' },
        { id: 'jevt', label: 'Extreme value theorem (Thm 9.17)' },
        { id: 'jfermat', label: 'Thm 10.9 extremum at inner point' },
      ],
      examTemplate: r`$g(x) := f(x) - f(a) - \frac{f(b)-f(a)}{b-a}(x-a)$, $g(a) = g(b) = 0$. EVT: extremum; if $g$ not constant it is inside, so $g'(\xi) = 0$ (Thm 10.9), i.e. $f'(\xi) = \frac{f(b)-f(a)}{b-a}$.`,
      keyPhrases: [['g(a) = g(b)', 'g(a)=g(b)'], ['extreme value', 'max', 'Thm 9.17'], ["g'(\\xi) = 0", "g'(ξ) = 0", "g'(xi) = 0"]],
    },
    {
      id: 'monotone-deriv', moduleId: 'mvt', title: "f' > 0 implies strictly increasing", source: 'Thm 10.12 (24/25)',
      statement: r`If $f' > 0$ on an interval $I$, then $f$ is strictly increasing on $I$.`,
      idea: 'MVT between any two points.',
      steps: [
        { id: 's1', text: r`Let $x < y$ in $I$.`, justification: 'jlet' },
        { id: 's2', text: r`By the MVT there is $\xi \in (x, y)$ with $f(y) - f(x) = f'(\xi)\,([[b1]])$.`, justification: 'jmvt' },
        { id: 's3', text: r`$f'(\xi) > 0$ and $y - x > 0$, so $f(y) > f(x)$.`, justification: 'jpos' },
      ],
      blanks: [{ id: 'b1', accepted: ['y - x', 'y-x'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jlet', label: 'Arbitrary points' },
        { id: 'jmvt', label: 'Mean value theorem' },
        { id: 'jpos', label: 'Product of positives is positive' },
      ],
      examTemplate: r`For $x < y$: MVT gives $f(y) - f(x) = f'(\xi)(y - x) > 0$.`,
      keyPhrases: [['x < y', 'x<y'], ['mean value', 'MVT'], ["f'(\\xi)(y - x)", "f'(ξ)(y-x)", "f'(xi)(y - x)", "f'(\\xi)(y-x)"]],
    },
  ],
  flashcards: [
    { id: 'fc-mvt', kind: 'theorem', name: 'Mean value theorem (Thm 10.10, 24/25)', statement: r`$f$ continuous on $[a, b]$ and differentiable on $(a, b)$ $\Rightarrow \exists \xi \in (a, b): f'(\xi) = \frac{f(b) - f(a)}{b - a}$.`, hypotheses: ['continuous on the closed [a, b]', 'differentiable on the open (a, b)'], keyPhrases: [['continuous'], ['differentiable'], ['\\xi', 'ξ', 'xi'], ['f(b) - f(a)', 'f(b)-f(a)']], source: 'Thm 10.10 (24/25)' },
    { id: 'fc-lh', kind: 'theorem', name: "l'Hospital (Thm 10.13, 24/25)", statement: r`If $f, g \to 0$ (or both $\to \pm\infty$), $g' \ne 0$ near $a$ and $\frac{f'}{g'} \to L$, then $\frac fg \to L$.`, hypotheses: ['0/0 or inf/inf', "g' != 0", "lim f'/g' exists"], keyPhrases: [['0/0', '\\frac00', 'both tend to 0'], ["g' \\ne 0", "g' != 0", "g'≠0"], ["f'/g'", "\\frac{f'}{g'}"]], source: 'Thm 10.13 (24/25)' },
    { id: 'fc-fermat', kind: 'theorem', name: 'Extremum at inner point (Thm 10.9, 24/25)', statement: r`$f$ differentiable at an inner point $x_0$ with a local extremum there $\Rightarrow f'(x_0) = 0$.`, hypotheses: ['inner point', 'differentiable at x0'], keyPhrases: [['inner'], ["f'(x_0) = 0", "f'(x0) = 0", "f'(x0)=0"]], source: 'Thm 10.9 (24/25)' },
  ],
  formulas: [
    { title: 'MVT', latex: r`f'(\xi) = \frac{f(b) - f(a)}{b - a}` },
    { title: 'Exponential trick', latex: r`f(x)^{g(x)} = e^{g(x) \ln f(x)}` },
  ],
};
