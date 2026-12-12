import type { Module } from '../types';

const r = String.raw;

export const continuity: Module = {
  id: 'continuity',
  number: 10,
  title: 'Continuity',
  short: 'Continuity',
  lecture: 'Ch. 8 Continuity (24/25: ch. 9)',
  summary: r`$f$ is continuous at $x_0$ if $\lim_{x \to x_0} f(x) = f(x_0)$: no jumps, no holes. The big theorems: **intermediate value theorem** (no skipping values), **extreme value theorem** (max and min on $[a, b]$), and **uniform continuity** (one $\delta$ for all points).`,
  topics: [
    {
      id: 'def',
      title: 'Definitions',
      pages: [
        { kind: 'analogy', title: 'Drawing without lifting the pen', body: r`The school version: you can draw the graph without lifting the pen. The precise version: small changes in $x$ give small changes in $f(x)$. You choose how close the output must be ($\varepsilon$), I find how close the input must be ($\delta$).`, widget: { name: 'epsDelta', params: { f: 'x^2', a: 1 } } },
        { kind: 'formal', title: 'Def 9.1, Thm 9.3 (24/25)', body: r`$f: D \to \mathbb{R}$ is **continuous at** $x_0 \in D$ if for every sequence $x_n \to x_0$ in $D$: $f(x_n) \to f(x_0)$.
**Thm 9.3** Equivalent: $\forall \varepsilon > 0\ \exists \delta > 0\ \forall x \in D: |x - x_0| < \delta \Rightarrow |f(x) - f(x_0)| < \varepsilon$.
Sums, products, quotients (Thm 9.4) and compositions (Thm 9.6) of continuous functions are continuous. Power series are continuous inside their radius (Thm 9.7).` },
        { kind: 'example', title: 'epsilon-delta for x^2 at 1', body: r`Scratch: $|x^2 - 1| = |x - 1||x + 1|$. If $|x - 1| < 1$ then $|x + 1| < 3$. So $|x^2 - 1| < 3|x - 1|$.
**Proof.** Let $\varepsilon > 0$, $\delta = \min(1, \frac\varepsilon3)$. For $|x - 1| < \delta$: $|x^2 - 1| = |x-1||x+1| < \frac{\varepsilon}{3} \cdot 3 = \varepsilon$. $\square$` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Beat the epsilon.', challenge: {
          id: 'yt-delta', type: 'epsdelta', title: 'Find delta', mode: 'delta', f: '3x + 1', a: 2, L: 7, eps: [0.3, 0.03, 0.003],
          prompt: r`$f(x) = 3x + 1$ at $x_0 = 2$. Find a $\delta$ for each $\varepsilon$.`,
          hints: ['$|f(x) - 7| = 3|x - 2|$.', 'You need $3|x - 2| < \\varepsilon$.', '$\\delta = \\varepsilon / 3$.'],
          solution: '$\\delta = \\frac{\\varepsilon}{3}$ works.', examTip: 'For linear functions $\\delta = \\varepsilon / |slope|$.',
        } },
      ],
    },
    {
      id: 'ivt',
      title: 'IVT and extreme values',
      pages: [
        { kind: 'analogy', title: 'Crossing the river', body: r`If you walk continuously from one side of a river (below 0) to the other (above 0), you must get your feet wet: somewhere $f = 0$. Bisection uses this to hunt the root: halve the interval, keep the half with a sign change.`, widget: { name: 'bisection', params: { f: 'x^3 - x - 1', a: 1, b: 2 } } },
        { kind: 'formal', title: 'Thm 9.10, 9.17 (24/25)', body: r`**Thm 9.10 (IVT)** $f: [a, b] \to \mathbb{R}$ continuous, $y_0$ between $f(a)$ and $f(b)$ $\Rightarrow \exists \xi \in [a, b]: f(\xi) = y_0$.
**Cor 9.11** $f(a) f(b) < 0 \Rightarrow f$ has a zero in $(a, b)$.
**Thm 9.14** $K \subseteq \mathbb{R}$ compact iff closed and bounded.
**Thm 9.17** Continuous images of compact sets are compact; a continuous $f$ on $[a, b]$ attains its **max and min**.
All hypotheses matter: $\frac1x$ on $(0, 1]$ has no max (not compact).` },
        { kind: 'example', title: 'Existence of a root', body: r`$f(x) = x^5 - 3x + 1$ on $[0, 1]$: $f(0) = 1 > 0$, $f(1) = -1 < 0$, $f$ is a polynomial, hence continuous. By the IVT there is $\xi \in (0, 1)$ with $f(\xi) = 0$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Which hypothesis?', challenge: {
          id: 'yt-evt', type: 'choice', title: 'No maximum',
          prompt: r`$f(x) = x$ on $[0, 1)$ has no maximum. Which hypothesis of the extreme value theorem fails?`,
          options: ['continuity', 'the domain is not closed (not compact)', 'the domain is not bounded', 'nothing, it has a max'], correct: 1,
          hints: ['Is $f$ continuous?', 'Is $[0, 1)$ bounded? closed?', '1 is missing.'],
          solution: '$[0, 1)$ is not closed, so not compact.', examTip: 'Name the exact missing hypothesis.',
        } },
      ],
    },
    {
      id: 'uniform',
      title: 'Uniform continuity and Lipschitz',
      pages: [
        { kind: 'analogy', title: 'One size fits all', body: r`Continuity: for each point you may pick its own $\delta$. Uniform: one $\delta$ must work at every point at once. $x^2$ gets steeper and steeper on $[0, \infty)$, so no single $\delta$ works there.` },
        { kind: 'formal', title: 'Def 9.25, Thm 9.26, Def 9.27 (24/25)', body: r`**Uniformly continuous**: $\forall \varepsilon > 0\ \exists \delta > 0\ \forall x, y \in D: |x - y| < \delta \Rightarrow |f(x) - f(y)| < \varepsilon$ ($\delta$ depends only on $\varepsilon$).
**Thm 9.26** Continuous on a compact set $\Rightarrow$ uniformly continuous.
**Lipschitz**: $|f(x) - f(y)| \le L|x - y|$. Lipschitz $\Rightarrow$ uniformly continuous $\Rightarrow$ continuous (Remark 9.28). $\sqrt x$ on $[0, 1]$ is uniformly continuous but not Lipschitz.` },
        { kind: 'example', title: 'x^2 on [0, inf)', body: r`Take $\varepsilon = 1$ and any $\delta$. Choose $x = \frac1\delta$, $y = x + \frac\delta2$. Then $|x - y| < \delta$ but $|y^2 - x^2| = \delta x + \frac{\delta^2}{4} > 1$. So $x^2$ is not uniformly continuous on $[0, \infty)$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Decide.', challenge: {
          id: 'yt-uniform', type: 'multi', title: 'Uniformly continuous?',
          prompt: 'Which functions are uniformly continuous on the given set?',
          options: ['$x^2$ on $[0, 1]$', '$x^2$ on $[0, \\infty)$', '$\\frac1x$ on $(0, 1]$', '$\\sin x$ on $\\mathbb{R}$'], correct: [0, 3],
          hints: ['Compact sets: Thm 9.26.', 'Bounded derivative: Lipschitz.', '$\\frac1x$ blows up near 0.'],
          solution: '$x^2$ on $[0,1]$ (compact) and $\\sin$ (Lipschitz with $L = 1$).', examTip: 'Give the reason for each: compact, Lipschitz, or a counterexample pair.',
        } },
      ],
    },
  ],
  remember: { prompt: 'State the IVT and the extreme value theorem with all hypotheses.', answer: r`IVT: $f$ continuous on $[a, b]$, $y_0$ between $f(a), f(b)$ $\Rightarrow \exists \xi: f(\xi) = y_0$. EVT: $f$ continuous on compact $[a, b]$ attains max and min.` },
  stuck: {
    visual: 'Open the epsilon-delta widget: a horizontal band of height 2 epsilon around f(x0) and a vertical band of width 2 delta. The graph inside the vertical band must stay in the horizontal band.',
    algebraic: r`Factor $|f(x) - f(x_0)|$ as $|x - x_0| \cdot (\text{something})$, bound the something assuming $|x - x_0| < 1$, then take $\delta = \min(1, \varepsilon / \text{bound})$.`,
  },
  challenges: [
    { id: 'ivt-root', type: 'text', title: 'Prove a root exists', exam: true, points: 3,
      prompt: r`Show that $x^3 + x - 1 = 0$ has a solution in $[0, 1]$.`,
      keyPhrases: [['continuous'], ['f(0)', 'f(0) = -1', 'f(0)=-1'], ['f(1)', 'f(1) = 1'], ['intermediate value', 'IVT', '9.10']],
      model: r`$f(x) = x^3 + x - 1$ is continuous (polynomial). $f(0) = -1 < 0 < 1 = f(1)$. By the IVT (Thm 9.10) there is $\xi \in (0, 1)$ with $f(\xi) = 0$.`,
      hints: ['Name the function and that it is continuous.', 'Compute f(0) and f(1).', 'Apply the IVT.'], solution: r`$f$ continuous, $f(0) = -1 < 0 < 1 = f(1)$, IVT.`, examTip: 'Three ingredients: continuity, sign change, IVT by name.' },
    { id: 'cont-param', type: 'number', title: 'Make it continuous', exam: true,
      prompt: r`For which $c$ is $f(x) = \begin{cases} \frac{\sin(2x)}{x} & x \ne 0 \\ c & x = 0 \end{cases}$ continuous?`, answer: '2',
      hints: ['Compute $\\lim_{x \\to 0} \\frac{\\sin 2x}{x}$.', '$= 2 \\cdot \\frac{\\sin 2x}{2x}$.', '$c$ must equal the limit.'], solution: '$c = 2$.', examTip: 'Continuity at 0 means limit = value.' },
    { id: 'cont-param2', type: 'number', title: 'Glue two pieces',
      prompt: r`$f(x) = ax + 1$ for $x \le 1$ and $f(x) = x^2 + 3$ for $x > 1$. Which $a$ makes $f$ continuous?`, answer: '3',
      hints: ['Left value at 1: $a + 1$.', 'Right limit: 4.', 'Set equal.'], solution: '$a + 1 = 4$, $a = 3$.', examTip: 'Compare left limit, right limit and value.' },
    { id: 'eps-delta-x2', type: 'proof', proofId: 'eps-delta-x2', title: 'x^2 continuous (epsilon-delta)', exam: true, points: 4,
      prompt: r`Prove with $\varepsilon$-$\delta$ that $x^2$ is continuous at $x_0 = 2$.`, hints: ['$|x^2 - 4| = |x - 2||x + 2|$.', 'For $|x - 2| < 1$: $|x + 2| < 5$.', '$\\delta = \\min(1, \\varepsilon/5)$.'], solution: 'See the proof builder.', examTip: 'Write the scratch work separately.' },
    { id: 'not-uniform', type: 'proof', proofId: 'x2-not-uniform', title: 'x^2 not uniformly continuous', exam: true, points: 4,
      prompt: r`Prove $x^2$ is not uniformly continuous on $\mathbb{R}$.`, hints: ['Negate the definition.', '$\\varepsilon = 1$.', 'Pick $x = 1/\\delta$, $y = x + \\delta/2$.'], solution: 'See the proof builder.', examTip: 'Negation: exists eps, for all delta, exists x, y.' },
    { id: 'cont-bounded-tf', type: 'truefalse', title: 'Continuous => bounded?', isTrue: false, statementId: 'cont-bounded',
      prompt: r`Every continuous function $f: (0, 1) \to \mathbb{R}$ is bounded.`, explanation: '1/x on (0, 1) is continuous and unbounded. The domain is not compact.',
      hints: ['Not compact.', 'Try $\\frac1x$.', 'Blows up at 0.'], solution: 'False: $\\frac1x$.', examTip: 'Compactness is the key hypothesis.' },
    { id: 'uniform-lip-tf', type: 'truefalse', title: 'Uniform => Lipschitz?', isTrue: false, statementId: 'uniform-lipschitz',
      prompt: 'Every uniformly continuous function is Lipschitz.', explanation: 'sqrt(x) on [0, 1] is uniformly continuous (compact) but |sqrt(x) - 0|/x = 1/sqrt(x) is unbounded.',
      hints: ['Infinite slope somewhere.', '$\\sqrt x$ at 0.', 'Remark 9.28 only goes one way.'], solution: 'False: $\\sqrt x$ on $[0, 1]$.', examTip: 'Ex 9.29.' },
    { id: 'ivt-proof', type: 'proof', proofId: 'ivt', title: 'Intermediate value theorem', exam: true, points: 5,
      prompt: 'Prove the IVT (Thm 9.10) for $f(a) < y_0 < f(b)$.', hints: ['$M = \\{x \\in [a,b] : f(x) \\le y_0\\}$.', '$\\xi = \\sup M$.', 'Show $f(\\xi) \\le y_0$ and $f(\\xi) \\ge y_0$ with sequences.'], solution: 'See the proof builder.', examTip: 'Supremum argument.' },
  ],
  proofs: [
    {
      id: 'eps-delta-x2', moduleId: 'continuity', title: 'x^2 is continuous at 2', source: 'Thm 9.3 (24/25) style',
      statement: r`$f(x) = x^2$ is continuous at $x_0 = 2$.`,
      idea: 'Factor, bound the extra factor by restricting delta to 1.',
      steps: [
        { id: 's1', text: r`Let $\varepsilon > 0$ and set $\delta = \min(1, [[b1]])$.`, justification: 'jchoose' },
        { id: 's2', text: r`Let $|x - 2| < \delta$. Then $|x - 2| < 1$, so $1 < x < 3$ and $|x + 2| < 5$.`, justification: 'jbound' },
        { id: 's3', text: r`$|x^2 - 4| = |x - 2||x + 2| < \frac{\varepsilon}{5} \cdot 5 = \varepsilon$.`, justification: 'jmult' },
      ],
      blanks: [{ id: 'b1', accepted: ['eps/5', 'ε/5', 'epsilon/5', '\\varepsilon/5', 'e/5'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jchoose', label: 'Choice of delta from scratch work' },
        { id: 'jbound', label: 'delta <= 1 bounds the second factor' },
        { id: 'jmult', label: 'Factor and multiply the bounds' },
      ],
      examTemplate: r`Let $\varepsilon > 0$, $\delta := \min(1, \varepsilon/5)$. For $|x-2| < \delta$: $|x+2| < 5$, so $|x^2-4| = |x-2||x+2| < 5\delta \le \varepsilon$.`,
      keyPhrases: [['min'], ['|x + 2| < 5', '|x+2|<5', '|x+2| < 5'], ['< \\varepsilon', '< eps', '< ε']],
    },
    {
      id: 'x2-not-uniform', moduleId: 'continuity', title: 'x^2 is not uniformly continuous on R', source: 'Ex 9.29 (24/25)',
      statement: r`$f(x) = x^2$ is not uniformly continuous on $\mathbb{R}$.`,
      idea: 'Far out the slope is huge, so any delta-step changes f by more than 1.',
      steps: [
        { id: 's1', text: r`We show: $\exists \varepsilon > 0\ \forall \delta > 0\ \exists x, y: |x - y| < \delta$ and $|f(x) - f(y)| \ge \varepsilon$. Take $\varepsilon = 1$.`, justification: 'jneg' },
        { id: 's2', text: r`Let $\delta > 0$. Set $x = \frac1\delta$ and $y = x + [[b1]]$, so $|x - y| < \delta$.`, justification: 'jchoose' },
        { id: 's3', text: r`$|y^2 - x^2| = (y - x)(y + x) = \frac\delta2 \left(\frac2\delta + \frac\delta2\right) = 1 + \frac{\delta^2}{4} \ge 1$.`, justification: 'jcomp' },
      ],
      blanks: [{ id: 'b1', accepted: ['delta/2', 'δ/2', '\\delta/2', 'd/2'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jneg', label: 'Negation of uniform continuity' },
        { id: 'jchoose', label: 'Choice of the escaping points' },
        { id: 'jcomp', label: 'Third binomial formula' },
      ],
      examTemplate: r`Negation with $\varepsilon = 1$. For $\delta > 0$: $x = 1/\delta$, $y = x + \delta/2$. Then $|x-y| < \delta$ but $|y^2 - x^2| = 1 + \delta^2/4 \ge 1$.`,
      keyPhrases: [['\\varepsilon = 1', 'eps = 1', 'ε = 1'], ['1/\\delta', '1/δ', '1/delta'], ['\\ge 1', '>= 1', '≥ 1']],
    },
    {
      id: 'ivt', moduleId: 'continuity', title: 'Intermediate value theorem', source: 'Thm 9.10 (24/25)',
      statement: r`$f: [a, b] \to \mathbb{R}$ continuous, $f(a) < y_0 < f(b)$. Then there is $\xi \in (a, b)$ with $f(\xi) = y_0$.`,
      idea: 'Take the last point where f is still below y0: the sup of a set.',
      steps: [
        { id: 's1', text: r`$M = \{x \in [a, b] : f(x) \le y_0\}$ is non empty ($a \in M$) and bounded by $b$. Let $\xi = [[b1]]$.`, justification: 'jsup' },
        { id: 's2', text: r`There are $x_n \in M$ with $x_n \to \xi$. By continuity $f(\xi) = \lim f(x_n) \le y_0$.`, justification: 'jcont' },
        { id: 's3', text: r`So $\xi < b$. For $t_n = \xi + \frac{b - \xi}{n} \notin M$: $f(t_n) > y_0$, and $t_n \to \xi$ gives $f(\xi) \ge y_0$.`, justification: 'jcont' },
        { id: 's4', text: r`Hence $f(\xi) = y_0$.`, justification: 'jtri' },
      ],
      blanks: [{ id: 'b1', accepted: ['sup M', 'sup(M)', '\\sup M'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jsup', label: 'Completeness axiom' },
        { id: 'jcont', label: 'Continuity via sequences and Thm 4.12 (iii)' },
        { id: 'jtri', label: 'Trichotomy' },
      ],
      examTemplate: r`$M := \{x \in [a,b]: f(x) \le y_0\}$, $\xi := \sup M$. Sequence in $M$ to $\xi$ gives $f(\xi) \le y_0$; points to the right of $\xi$ are not in $M$, giving $f(\xi) \ge y_0$.`,
      keyPhrases: [['sup'], ['f(\\xi) \\le y_0', 'f(ξ) <= y0', 'f(xi) <= y_0', 'f(xi) <= y0'], ['f(\\xi) \\ge y_0', 'f(ξ) >= y0', 'f(xi) >= y_0', 'f(xi) >= y0']],
    },
  ],
  flashcards: [
    { id: 'fc-cont', kind: 'definition', name: 'Continuity (Thm 9.3, 24/25)', statement: r`$f$ continuous at $x_0$: $\forall \varepsilon > 0\ \exists \delta > 0\ \forall x \in D: |x - x_0| < \delta \Rightarrow |f(x) - f(x_0)| < \varepsilon$.`, keyPhrases: [['\\exists \\delta', 'exists delta', 'exists δ'], ['|f(x) - f(x_0)|', '|f(x)-f(x_0)|', '|f(x) - f(x0)|']], source: 'Thm 9.3 (24/25)' },
    { id: 'fc-ivt', kind: 'theorem', name: 'Intermediate value theorem (Thm 9.10, 24/25)', statement: r`$f: [a, b] \to \mathbb{R}$ continuous and $y_0$ between $f(a)$ and $f(b)$ $\Rightarrow \exists \xi \in [a, b]: f(\xi) = y_0$.`, hypotheses: ['continuous', 'on an interval [a, b]'], keyPhrases: [['continuous'], ['[a, b]', '[a,b]'], ['f(\\xi) = y_0', 'f(ξ) = y0', 'f(xi) = y_0']], source: 'Thm 9.10 (24/25)' },
    { id: 'fc-evt', kind: 'theorem', name: 'Extreme value theorem (Thm 9.17, 24/25)', statement: r`A continuous $f$ on a compact set $K \ne \emptyset$ attains its maximum and minimum.`, hypotheses: ['continuous', 'compact (closed and bounded)'], keyPhrases: [['continuous'], ['compact', 'closed and bounded'], ['max'], ['min']], source: 'Thm 9.17 (24/25)' },
    { id: 'fc-unif', kind: 'definition', name: 'Uniform continuity (Def 9.25, 24/25)', statement: r`$\forall \varepsilon > 0\ \exists \delta > 0\ \forall x, y \in D: |x - y| < \delta \Rightarrow |f(x) - f(y)| < \varepsilon$.`, keyPhrases: [['\\forall x, y', 'for all x, y', 'forall x,y', 'for all x,y'], ['|x - y| < \\delta', '|x-y|<delta', '|x - y| < δ']], source: 'Def 9.25 (24/25)' },
    { id: 'fc-heine', kind: 'theorem', name: 'Continuous on compact => uniform (Thm 9.26)', statement: r`A continuous function on a compact set is uniformly continuous.`, hypotheses: ['compact'], keyPhrases: [['compact'], ['uniform']], source: 'Thm 9.26 (24/25)' },
  ],
  formulas: [
    { title: 'Chain', latex: r`\text{Lipschitz} \Rightarrow \text{uniformly continuous} \Rightarrow \text{continuous}` },
  ],
};
