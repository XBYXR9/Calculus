import type { Module } from '../types';

const r = String.raw;

export const supinf: Module = {
  id: 'supinf',
  number: 4,
  title: 'Supremum, infimum, completeness',
  short: 'Sup & inf',
  lecture: 'Ch. 2 Extrema',
  summary: r`The **supremum** is the smallest upper bound of a set: the "ceiling that touches". It may or may not belong to the set (if it does, it is the maximum). The completeness axiom says every bounded non empty subset of $\mathbb{R}$ has a sup. This is the reason $\mathbb{R}$ has no holes and $\mathbb{Q}$ does.`,
  topics: [
    {
      id: 'bounds',
      title: 'Bounds, max, sup',
      pages: [
        { kind: 'analogy', title: 'The ceiling that touches', body: r`Put a set of points on the number line and lower a ceiling from above. Every height where the ceiling does not cut a point is an **upper bound**. The lowest such ceiling is the **supremum**. If the ceiling actually rests on a point of the set, that point is the **maximum**.

For $(0, 1)$ the ceiling rests at 1, but 1 is not in the set: sup = 1, no max.`, widget: { name: 'supinf', params: { set: 'open01' } } },
        { kind: 'formal', title: 'Definitions 2.1 to 2.3', body: r`Let $X \subseteq F$ non empty.
- $s$ is an **upper bound** if $x \le s$ for all $x \in X$. $X$ is bounded above if one exists.
- $m$ is the **maximum** if $m \in X$ and $m$ is an upper bound.
- $s$ is the **supremum** ($\sup X$) if $s$ is an upper bound and $s \le t$ for every upper bound $t$.

Useful equivalent (the $\varepsilon$ characterisation): $s = \sup X$ iff $s$ is an upper bound and
$$\forall \varepsilon > 0\ \exists x \in X: x > s - \varepsilon.$$
Same with inf, min and lower bounds, mirrored.` },
        { kind: 'example', title: 'Sup of {1 - 1/n}', body: r`$X = \{1 - \frac{1}{n} : n \in \mathbb{N}\} = \{0, \frac12, \frac23, \dots\}$.
- Upper bound 1: $1 - \frac1n < 1$.
- Least: let $\varepsilon > 0$. By (1.7.13) pick $n$ with $\frac1n < \varepsilon$, then $1 - \frac1n > 1 - \varepsilon$. So nothing below 1 is an upper bound.
- $\sup X = 1$, no max (1 is never reached). $\inf X = \min X = 0$ (at $n = 1$).` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Find all four.', challenge: {
          id: 'yt-supinf-1', type: 'supinf', title: 'Four numbers',
          prompt: r`$X = \{\frac{1}{n} : n \in \mathbb{N}\}$. Find sup, inf, max, min (type none if it does not exist).`,
          answers: { sup: '1', inf: '0', max: '1', min: 'none' },
          hints: ['List the first few elements.', '1, 1/2, 1/3, ... shrink towards 0.', '0 is never reached.'],
          solution: 'sup = max = 1 (at n = 1), inf = 0 (Archimedes), no min since $\\frac1n > 0$ always.',
          examTip: 'For inf = 0 you must use the Archimedean property (1.7.13). Say it.',
        } },
      ],
    },
    {
      id: 'completeness',
      title: 'Completeness and Thm 2.4',
      pages: [
        { kind: 'analogy', title: 'No holes', body: r`In $\mathbb{Q}$, the set $\{x : x^2 < 2\}$ wants its ceiling at $\sqrt 2$, but $\sqrt 2$ is not rational: the ceiling falls through a hole. $\mathbb{R}$ is exactly $\mathbb{Q}$ with every hole filled.` },
        { kind: 'formal', title: 'Completeness axiom and Thm 2.4', body: r`**Completeness axiom (Def 2.2, Examples 2.3)** Every non empty subset of $\mathbb{R}$ that is bounded above has a supremum in $\mathbb{R}$.

**Thm 2.4** For non empty bounded $X, Y$:
(a) $\sup(X + Y) = \sup X + \sup Y$, where $X + Y = \{x + y\}$
(b) $\sup(cX) = c \sup X$ for $c > 0$
(c) $\sup(-X) = -\inf X$
(d) $X \subseteq Y \Rightarrow \sup X \le \sup Y$` },
        { kind: 'example', title: 'Using Thm 2.4', body: r`$\sup\{ 2 - \frac{3}{n} \} = 2 + 3 \sup\{-\frac1n\} = 2 - 3 \inf\{\frac1n\} = 2 - 0 = 2$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Use the rules.', challenge: {
          id: 'yt-sup-scale', type: 'number', title: 'sup(-X)',
          prompt: r`$X = [-3, 5)$. What is $\sup(-X)$?`, answer: '3',
          hints: ['$\\sup(-X) = -\\inf X$.', '$\\inf X = -3$.', '$-(-3)$.'],
          solution: '$-X = (-5, 3]$, so $\\sup(-X) = 3 = -\\inf X$.', examTip: 'Quote Thm 2.4 (c) when you use it.',
        } },
      ],
    },
  ],
  remember: { prompt: 'State the epsilon characterisation of the supremum.', answer: r`$s = \sup X \iff$ (i) $x \le s$ for all $x \in X$ and (ii) $\forall \varepsilon > 0\ \exists x \in X: x > s - \varepsilon$.` },
  stuck: {
    visual: 'Draw the set on a number line. Slide a ceiling down until it touches. Is the touching point in the set? Then it is also the max.',
    algebraic: r`Guess $s$. Show (1) every element is $\le s$, (2) for any $\varepsilon > 0$ find an element above $s - \varepsilon$ (usually via Archimedes: pick $n > 1/\varepsilon$).`,
  },
  challenges: [
    {
      id: 'supinf-alt', type: 'supinf', title: 'Alternating set', exam: true,
      prompt: r`$X = \{(-1)^n + \frac{1}{n} : n \in \mathbb{N}\}$. Find sup, inf, max, min.`,
      answers: { sup: '3/2', inf: '-1', max: '3/2', min: 'none' },
      hints: ['Split into even and odd n.', 'Even: $1 + \\frac1n$, largest at n = 2. Odd: $-1 + \\frac1n$, approaching -1 from above.', '$n = 2$ gives $\\frac32$; -1 is never reached.'],
      solution: 'Even n: $1 + \\frac1n \\le \\frac32$ (n = 2). Odd n: $-1 + \\frac1n > -1$ and tends to -1. So sup = max = 3/2, inf = -1, no min.',
      examTip: 'Split into cases (even / odd) and say which element reaches the max.',
    },
    {
      id: 'supinf-interval', type: 'supinf', title: 'Union of intervals',
      prompt: r`$X = (-2, 0] \cup \{3\}$. Find sup, inf, max, min.`,
      answers: { sup: '3', inf: '-2', max: '3', min: 'none' },
      hints: ['Draw it.', 'The isolated point 3 is the top.', '-2 is not included.'],
      solution: 'sup = max = 3, inf = -2, no min.', examTip: 'An isolated point can be the maximum.',
    },
    {
      id: 'supinf-frac', type: 'supinf', title: 'Fractions', exam: true,
      prompt: r`$X = \{\frac{n}{n+1} : n \in \mathbb{N}\}$. Find sup, inf, max, min.`,
      answers: { sup: '1', inf: '1/2', max: 'none', min: '1/2' },
      hints: ['Is the sequence increasing?', '$\\frac{n}{n+1} = 1 - \\frac{1}{n+1}$.', 'Smallest at n = 1; approaches 1.'],
      solution: '$\\frac{n}{n+1} = 1 - \\frac{1}{n+1}$ increases. min = inf = 1/2, sup = 1, no max.',
      examTip: 'Rewrite as 1 minus something small to see the sup.',
    },
    {
      id: 'sup-sqrt2', type: 'supinf', title: 'Square root set',
      prompt: r`$X = \{x \in \mathbb{R} : x^2 < 2\}$. Find sup, inf, max, min.`,
      answers: { sup: 'sqrt(2)', inf: '-sqrt(2)', max: 'none', min: 'none' },
      hints: ['$X = (-\\sqrt2, \\sqrt2)$.', 'Open interval.', 'No endpoints included.'],
      solution: '$X = (-\\sqrt2, \\sqrt2)$: sup $\\sqrt2$, inf $-\\sqrt2$, neither max nor min.',
      examTip: 'In $\\mathbb{Q}$ this set has no supremum at all: that is the point of completeness.',
    },
    {
      id: 'sup-sum', type: 'proof', proofId: 'sup-sum', title: 'Prove Thm 2.4 (a)', exam: true, points: 4,
      prompt: r`Prove $\sup(X + Y) = \sup X + \sup Y$.`,
      hints: ['Two parts: upper bound, then least.', 'For least use the epsilon characterisation with $\\varepsilon/2$.', 'Pick $x > \\sup X - \\varepsilon/2$ and $y > \\sup Y - \\varepsilon/2$.'],
      solution: 'See the proof builder.', examTip: 'Two-part structure: (1) upper bound, (2) least upper bound.',
    },
    {
      id: 'inf-1n', type: 'proof', proofId: 'inf-1n', title: 'inf{1/n} = 0', exam: true, points: 3,
      prompt: r`Prove $\inf\{\frac1n : n \in \mathbb{N}\} = 0$.`,
      hints: ['0 is a lower bound.', 'Nothing bigger is a lower bound.', 'Archimedes.'],
      solution: 'See the proof builder.', examTip: 'Name (1.7.13).',
    },
    {
      id: 'sup-max-tf', type: 'truefalse', title: 'Sup vs max', isTrue: false,
      prompt: 'Every non empty bounded subset of $\\mathbb{R}$ has a maximum.',
      explanation: '(0, 1) is bounded, non empty, and has no maximum (its sup 1 is not in the set).',
      hints: ['Try an open interval.', 'Is 1 in (0, 1)?', 'The sup exists, the max not.'],
      solution: 'False: $(0, 1)$.', examTip: 'The completeness axiom gives a sup, never a max.',
    },
    {
      id: 'sup-epsilon', type: 'choice', title: 'Epsilon characterisation',
      prompt: r`Which condition, together with "$s$ is an upper bound of $X$", means $s = \sup X$?`,
      options: ['$\\forall \\varepsilon > 0\\ \\exists x \\in X: x > s - \\varepsilon$', '$\\exists \\varepsilon > 0\\ \\forall x \\in X: x > s - \\varepsilon$', '$s \\in X$', '$\\forall x \\in X: x < s$'],
      correct: 0,
      hints: ['Nothing below s can be an upper bound.', 'So below every $s - \\varepsilon$ there is ... ', 'an element of X above $s - \\varepsilon$.'],
      solution: 'For every $\\varepsilon > 0$ some element of $X$ lies above $s - \\varepsilon$.', examTip: 'Order of quantifiers: for all epsilon, exists x.',
    },
  ],
  proofs: [
    {
      id: 'sup-sum', moduleId: 'supinf', title: 'sup(X + Y) = sup X + sup Y', source: 'Thm 2.4 (a)',
      statement: r`Let $X, Y \subseteq \mathbb{R}$ be non empty and bounded above. Then $\sup(X + Y) = \sup X + \sup Y$.`,
      idea: 'Show the sum is an upper bound, then use the epsilon characterisation with epsilon/2 for each set.',
      steps: [
        { id: 's1', text: r`Let $a = \sup X$, $b = \sup Y$. For $x \in X$, $y \in Y$: $x \le a$ and $y \le b$.`, justification: 'jdef' },
        { id: 's2', text: r`Adding: $x + y \le [[b1]]$, so $a + b$ is an upper bound of $X + Y$.`, justification: 'jadd' },
        { id: 's3', text: r`Let $\varepsilon > 0$. There are $x \in X$ with $x > a - \frac{\varepsilon}{2}$ and $y \in Y$ with $y > b - [[b2]]$.`, justification: 'jeps' },
        { id: 's4', text: r`Then $x + y > a + b - \varepsilon$, with $x + y \in X + Y$.`, justification: 'jadd' },
        { id: 's5', text: r`So $a + b$ is the least upper bound: $\sup(X + Y) = a + b$.`, justification: 'jeps' },
      ],
      blanks: [
        { id: 'b1', accepted: ['a+b', 'a + b', 'b+a'], kind: 'math', placeholder: '?' },
        { id: 'b2', accepted: ['eps/2', 'epsilon/2', 'ε/2', '\\frac{\\varepsilon}{2}', 'e/2'], kind: 'math', placeholder: '?' },
      ],
      justifications: [
        { id: 'jdef', label: 'Definition of sup (upper bound)' },
        { id: 'jadd', label: '(1.7.5) adding inequalities' },
        { id: 'jeps', label: 'Epsilon characterisation of sup' },
        { id: 'jarch', label: 'Archimedean property' },
      ],
      examTemplate: r`(1) Upper bound: for $x \in X, y \in Y$: $x + y \le \sup X + \sup Y$. (2) Least: let $\varepsilon > 0$, choose $x > \sup X - \varepsilon/2$, $y > \sup Y - \varepsilon/2$, then $x + y > \sup X + \sup Y - \varepsilon$. Hence ...`,
      keyPhrases: [['upper bound'], ['\\varepsilon/2', 'eps/2', 'ε/2', 'epsilon/2'], ['x + y >', 'x+y>']],
    },
    {
      id: 'inf-1n', moduleId: 'supinf', title: 'inf{1/n} = 0', source: 'Example in Ch. 2, uses (1.7.13)',
      statement: r`$\inf\{\frac1n : n \in \mathbb{N}\} = 0$.`,
      idea: '0 is a lower bound, and Archimedes beats every positive candidate.',
      steps: [
        { id: 's1', text: r`For all $n$: $n > 0$, so $\frac1n > 0$. Thus 0 is a lower bound.`, justification: 'j10' },
        { id: 's2', text: r`Let $\varepsilon > 0$ (a candidate bigger lower bound would be $0 + \varepsilon$).`, justification: 'jeps' },
        { id: 's3', text: r`There is $n \in \mathbb{N}$ with $\frac1n < [[b1]]$.`, justification: 'jarch' },
        { id: 's4', text: r`So $\varepsilon$ is not a lower bound, and $\inf = 0$.`, justification: 'jeps' },
      ],
      blanks: [{ id: 'b1', accepted: ['eps', 'epsilon', 'ε', '\\varepsilon', 'e'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'j10', label: '(1.7.10) x > 0 iff 1/x > 0' },
        { id: 'jeps', label: 'Epsilon characterisation of inf' },
        { id: 'jarch', label: '(1.7.13) Archimedes' },
      ],
      examTemplate: r`Lower bound: $\frac1n > 0$ (1.7.10). Greatest: for $\varepsilon > 0$ choose $n > \frac{1}{\varepsilon}$ (1.7.13); then $\frac1n < \varepsilon$, so no $\varepsilon > 0$ is a lower bound.`,
      keyPhrases: [['lower bound'], ['1/n < \\varepsilon', '1/n < eps', '1/n<eps', '\\frac1n < \\varepsilon', '1/n < ε'], ['archimed', '1.7.13']],
    },
  ],
  flashcards: [
    { id: 'fc-sup', kind: 'definition', name: 'Supremum (Def 2.1)', statement: r`$s = \sup X$ if $s$ is an upper bound of $X$ and $s \le t$ for every upper bound $t$ of $X$.`, hypotheses: ['X non empty'], keyPhrases: [['upper bound'], ['every upper bound', 'all upper bounds', 'least']], source: 'Def 2.1 (iii)' },
    { id: 'fc-complete', kind: 'theorem', name: 'Completeness axiom (Def 2.2)', statement: r`Every non empty subset of $\mathbb{R}$ that is bounded above has a supremum in $\mathbb{R}$.`, hypotheses: ['non empty', 'bounded above'], keyPhrases: [['non empty', 'nonempty'], ['bounded above'], ['supremum', 'sup']], source: 'Def 2.2, Examples 2.3' },
    { id: 'fc-sup-eps', kind: 'theorem', name: 'Epsilon characterisation', statement: r`$s = \sup X$ iff $s$ is an upper bound and $\forall \varepsilon > 0\ \exists x \in X: x > s - \varepsilon$.`, keyPhrases: [['upper bound'], ['\\varepsilon > 0', 'eps > 0', 'ε > 0'], ['s - \\varepsilon', 's - eps', 's-ε', 's - ε']], source: 'Ch. 2' },
  ],
  formulas: [
    { title: 'Sup rules (Thm 2.4)', latex: r`\sup(X+Y) = \sup X + \sup Y,\quad \sup(-X) = -\inf X` },
    { title: 'Epsilon characterisation', latex: r`\forall \varepsilon > 0\ \exists x \in X: x > \sup X - \varepsilon` },
  ],
};
