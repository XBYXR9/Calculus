import type { Module } from '../types';

const r = String.raw;

export const metric: Module = {
  id: 'metric',
  number: 5,
  title: 'Absolute value and metric',
  short: 'Distance',
  lecture: 'Ch. 3 Absolute value and metric',
  summary: r`$|x|$ is the distance from $x$ to 0, and $|x - y|$ is the distance between $x$ and $y$. With the triangle inequality you can estimate anything: it is the most used tool of the whole course. A **metric** is any distance function with three rules, and you can check whether a new formula is one.`,
  topics: [
    {
      id: 'abs',
      title: 'Absolute value',
      pages: [
        { kind: 'analogy', title: 'Distance, not direction', body: r`$|x|$ forgets the sign: a step of 3 to the left is still 3 steps. $|x - a| < \delta$ reads "x is closer than $\delta$ to a", i.e. $x \in (a - \delta, a + \delta)$.` },
        { kind: 'formal', title: 'Def 3.1 and Thm 3.2', body: r`$|x| = x$ if $x \ge 0$, else $-x$.
**Thm 3.2**: (i) $|x| \ge 0$, $|x| = 0 \iff x = 0$; (ii) $|xy| = |x||y|$; (iii) $-|x| \le x \le |x|$; (iv) $|x| < a \iff -a < x < a$;
**(v) triangle inequality** $|x + y| \le |x| + |y|$; (vi) **reverse triangle inequality** $\big||x| - |y|\big| \le |x - y|$.` },
        { kind: 'example', title: 'Solving |2x - 1| < 3', body: r`By (iv): $-3 < 2x - 1 < 3$, so $-2 < 2x < 4$, so $-1 < x < 2$. Solution set $(-1, 2)$.

For $|x - 1| \ge |x + 2|$ square both sides (both $\ge 0$): $x^2 - 2x + 1 \ge x^2 + 4x + 4$, so $-6x \ge 3$, $x \le -\frac12$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Solve.', challenge: {
          id: 'yt-abs-ineq', type: 'set', title: 'Absolute inequality',
          prompt: r`Solve $|x + 1| \le 2$. Give the set.`, answer: '[-3, 1]',
          hints: ['Use Thm 3.2 (iv) with $\\le$.', '$-2 \\le x + 1 \\le 2$.', 'Subtract 1.'],
          solution: '$-3 \\le x \\le 1$: the set $[-3, 1]$.', examTip: 'Closed brackets for $\\le$.',
        } },
      ],
    },
    {
      id: 'metric-def',
      title: 'Metric spaces',
      pages: [
        { kind: 'analogy', title: 'What makes a distance a distance', body: r`Any sensible distance: never negative and zero only for the same point; the same in both directions; and a detour is never shorter than the direct way (triangle). That is all a metric needs.` },
        { kind: 'formal', title: 'Def 3.3 and Thm 3.4', body: r`A **metric** on $X$ is $d: X \times X \to \mathbb{R}$ with
(M1) $d(x, y) = 0 \iff x = y$,
(M2) $d(x, y) = d(y, x)$,
(M3) $d(x, z) \le d(x, y) + d(y, z)$.
**Thm 3.4** Then also $d(x, y) \ge 0$: $0 = d(x,x) \le d(x,y) + d(y,x) = 2 d(x,y)$.
Examples: $|x - y|$, the Euclidean distance on $\mathbb{R}^n$, the discrete metric ($0$ if equal, $1$ else), and $\frac{d}{1 + d}$ for any metric $d$.` },
        { kind: 'example', title: 'Is d(x, y) = (x - y)^2 a metric?', body: r`M1 and M2 hold. M3 fails: $x = 0, y = 1, z = 2$: $d(0, 2) = 4 > 1 + 1 = d(0,1) + d(1,2)$. **Not a metric.**` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Decide.', challenge: {
          id: 'yt-metric-sqrt', type: 'choice', title: 'Metric?',
          prompt: r`Which axiom fails for $d(x, y) = x - y$ on $\mathbb{R}$?`,
          options: ['Only symmetry (M2)', 'Only M1', 'None, it is a metric', 'Only the triangle inequality'], correct: 0,
          explain: ['Right: $d(0, 1) = -1 \\ne 1 = d(1, 0)$. (The triangle inequality holds with equality, and M1 holds.)', 'M1 holds: $x - y = 0 \\iff x = y$.', 'It can be negative.', 'Here $d(x,z) = d(x,y) + d(y,z)$ exactly.'],
          hints: ['Compare d(0,1) and d(1,0).', 'Check M3: (x - z) vs (x - y) + (y - z).', 'M3 is an equality here.'],
          solution: 'Only symmetry fails: $d(0,1) = -1$, $d(1,0) = 1$.', examTip: 'Check each axiom separately and give a counterexample for the failing one.',
        } },
      ],
    },
  ],
  remember: { prompt: 'State the triangle inequality and the reverse triangle inequality.', answer: r`$|x + y| \le |x| + |y|$ and $\big||x| - |y|\big| \le |x - y|$.` },
  stuck: {
    visual: r`$|x - a| < r$ is a window of radius $r$ around $a$ on the number line. Draw it.`,
    algebraic: r`Split into cases by the sign inside the bars, or square both sides when both are non negative.`,
  },
  challenges: [
    {
      id: 'abs-two-sided', type: 'set', title: 'Two bars', exam: true,
      prompt: r`Solve $|x - 1| + |x + 2| \le 5$.`, answer: '[-3, 2]',
      hints: ['Cases: $x < -2$, $-2 \\le x \\le 1$, $x > 1$.', 'Middle case: $(1 - x) + (x + 2) = 3 \\le 5$ always.', 'Left: $-2x - 1 \\le 5$; right: $2x + 1 \\le 5$.'],
      solution: 'For $x < -2$: $-2x - 1 \\le 5 \\Rightarrow x \\ge -3$. Middle: always. For $x > 1$: $2x + 1 \\le 5 \\Rightarrow x \\le 2$. Set $[-3, 2]$.',
      examTip: 'Write the three cases with their intervals, then intersect and unite.',
    },
    {
      id: 'abs-quot', type: 'set', title: 'Fraction', exam: true,
      prompt: r`Solve $\left|\frac{x - 1}{x + 1}\right| < 1$.`, answer: '(0, inf)',
      hints: ['$x \\ne -1$. Multiply by $|x + 1| > 0$.', '$|x - 1| < |x + 1|$: square.', '$-2x < 2x$.'],
      solution: '$|x - 1| < |x + 1| \\iff (x-1)^2 < (x+1)^2 \\iff 0 < 4x$. Set $(0, \\infty)$.',
      examTip: 'Squaring is allowed because both sides are non negative: say so.',
    },
    {
      id: 'triangle-proof', type: 'proof', proofId: 'triangle', title: 'Triangle inequality', exam: true, points: 3,
      prompt: r`Prove $|x + y| \le |x| + |y|$.`,
      hints: ['Use (iii): $-|x| \\le x \\le |x|$.', 'Add the two chains.', 'Then (iv).'], solution: 'See the proof builder.', examTip: 'Cite 3.2 (iii) and (iv).',
    },
    {
      id: 'reverse-proof', type: 'proof', proofId: 'reverse-triangle', title: 'Reverse triangle inequality', exam: true, points: 3,
      prompt: r`Prove $\big||x| - |y|\big| \le |x - y|$.`,
      hints: ['Write $x = (x - y) + y$.', 'Triangle gives $|x| - |y| \\le |x - y|$.', 'Swap roles, then (iv).'], solution: 'See the proof builder.', examTip: 'The trick is adding zero: $x = (x - y) + y$.',
    },
    {
      id: 'metric-bounded', type: 'proof', proofId: 'metric-bounded', title: 'd/(1+d) is a metric', exam: true, points: 4,
      prompt: r`Show that $e(x, y) = \frac{d(x,y)}{1 + d(x,y)}$ is a metric when $d$ is.`,
      hints: ['M1, M2 are direct.', 'The function $t \\mapsto \\frac{t}{1+t}$ is increasing.', 'Split the fraction for M3.'], solution: 'See the proof builder.', examTip: 'Use monotonicity of $t/(1+t)$ and $\\frac{a+b}{1+a+b} \\le \\frac{a}{1+a} + \\frac{b}{1+b}$.',
    },
    {
      id: 'discrete-metric', type: 'truefalse', title: 'Discrete metric', isTrue: true,
      prompt: r`$d(x, y) = 0$ if $x = y$ and $d(x, y) = 1$ otherwise is a metric on any set.`,
      explanation: 'M1 and M2 are clear; for M3 the left side is at most 1, and if x differs from z then y differs from x or from z, so the right side is at least 1.',
      hints: ['Check M3 with x = z and x != z.', 'If x != z, can y equal both?', 'No, so the right side is at least 1.'],
      solution: 'True.', examTip: 'Case distinction x = z / x != z.',
    },
    {
      id: 'sqrt-metric', type: 'truefalse', title: 'sqrt metric', isTrue: true,
      prompt: r`$d(x, y) = \sqrt{|x - y|}$ is a metric on $\mathbb{R}$.`,
      explanation: 'M3: sqrt(a + b) <= sqrt(a) + sqrt(b) (square both sides), and sqrt is increasing.',
      hints: ['Try to break M3 with 0, 1, 2.', '$\\sqrt2 \\le 1 + 1$.', '$\\sqrt{a+b} \\le \\sqrt a + \\sqrt b$.'],
      solution: 'True: $\\sqrt{|x-z|} \\le \\sqrt{|x-y| + |y-z|} \\le \\sqrt{|x-y|} + \\sqrt{|y-z|}$.', examTip: 'Compare with $(x - y)^2$, which is not a metric.',
    },
  ],
  proofs: [
    {
      id: 'triangle', moduleId: 'metric', title: 'Triangle inequality', source: 'Thm 3.2 (v)',
      statement: r`For all $x, y \in \mathbb{R}$: $|x + y| \le |x| + |y|$.`,
      idea: 'Sandwich x and y between plus and minus their absolute values, add, read off.',
      steps: [
        { id: 's1', text: r`$-|x| \le x \le |x|$ and $-|y| \le y \le |y|$.`, justification: 'j3' },
        { id: 's2', text: r`Adding: $-(|x| + |y|) \le [[b1]] \le |x| + |y|$.`, justification: 'jadd' },
        { id: 's3', text: r`By (iv) with $a = |x| + |y|$: $|x + y| \le |x| + |y|$.`, justification: 'j4' },
      ],
      blanks: [{ id: 'b1', accepted: ['x+y', 'x + y', 'y+x'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'j3', label: 'Thm 3.2 (iii)' },
        { id: 'j4', label: 'Thm 3.2 (iv) |z| <= a iff -a <= z <= a' },
        { id: 'jadd', label: '(1.7.5) adding inequalities' },
      ],
      examTemplate: r`By 3.2 (iii): $-|x| \le x \le |x|$, $-|y| \le y \le |y|$. Adding (1.7.5): $-(|x|+|y|) \le x + y \le |x| + |y|$. By 3.2 (iv): $|x + y| \le |x| + |y|$.`,
      keyPhrases: [['-|x| \\le x', '-|x| <= x'], ['x + y \\le |x| + |y|', 'x+y <= |x|+|y|', 'x + y <= |x| + |y|']],
    },
    {
      id: 'reverse-triangle', moduleId: 'metric', title: 'Reverse triangle inequality', source: 'Thm 3.2 (vi)',
      statement: r`For all $x, y$: $\big||x| - |y|\big| \le |x - y|$.`,
      idea: 'Add zero, use the triangle inequality twice.',
      steps: [
        { id: 's1', text: r`$|x| = |(x - y) + y| \le |x - y| + |y|$, so $|x| - |y| \le |x - y|$.`, justification: 'jtri' },
        { id: 's2', text: r`Swapping $x$ and $y$: $|y| - |x| \le [[b1]] = |x - y|$.`, justification: 'jtri' },
        { id: 's3', text: r`So $-|x - y| \le |x| - |y| \le |x - y|$, hence $\big||x| - |y|\big| \le |x - y|$.`, justification: 'j4' },
      ],
      blanks: [{ id: 'b1', accepted: ['|y-x|', '|y - x|', 'abs(y-x)'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jtri', label: 'Triangle inequality' },
        { id: 'j4', label: 'Thm 3.2 (iv)' },
      ],
      examTemplate: r`$|x| = |(x-y)+y| \le |x-y| + |y|$, so $|x| - |y| \le |x - y|$. By symmetry $|y| - |x| \le |x - y|$. By 3.2 (iv) the claim follows.`,
      keyPhrases: [['(x - y) + y', '(x-y)+y'], ['|x| - |y| \\le |x - y|', '|x|-|y| <= |x-y|', '|x| - |y| <= |x - y|']],
    },
    {
      id: 'metric-bounded', moduleId: 'metric', title: 'd/(1+d) is a metric', source: 'Sheet 2 / Ch. 3 example',
      statement: r`If $d$ is a metric on $X$, so is $e(x, y) = \frac{d(x, y)}{1 + d(x, y)}$.`,
      idea: 'M1 and M2 carry over; M3 via the increasing function t/(1+t).',
      steps: [
        { id: 's1', text: r`M1: $e(x,y) = 0 \iff d(x,y) = 0 \iff x = y$. M2: $d$ is symmetric, so $e$ is.`, justification: 'jm' },
        { id: 's2', text: r`$\varphi(t) = \frac{t}{1+t} = 1 - \frac{1}{1+t}$ is increasing on $[0, \infty)$.`, justification: 'jmono' },
        { id: 's3', text: r`With $a = d(x,y)$, $b = d(y,z)$: $d(x,z) \le a + b$, so $e(x,z) \le \varphi([[b1]])$.`, justification: 'jmono' },
        { id: 's4', text: r`$\varphi(a + b) = \frac{a}{1+a+b} + \frac{b}{1+a+b} \le \frac{a}{1+a} + \frac{b}{1+b} = e(x,y) + e(y,z)$.`, justification: 'jfrac' },
      ],
      blanks: [{ id: 'b1', accepted: ['a+b', 'a + b'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jm', label: 'Metric axioms of d' },
        { id: 'jmono', label: 'Monotonicity of t/(1+t)' },
        { id: 'jfrac', label: 'Smaller denominator gives larger fraction (1.7.11)' },
      ],
      examTemplate: r`M1, M2 from $d$. M3: $\varphi(t) = \frac{t}{1+t}$ increasing, $d(x,z) \le a + b$, so $e(x,z) \le \frac{a+b}{1+a+b} \le \frac{a}{1+a} + \frac{b}{1+b}$.`,
      keyPhrases: [['increasing', 'monoton'], ['1 + a + b', '1+a+b']],
    },
  ],
  flashcards: [
    { id: 'fc-metric', kind: 'definition', name: 'Metric (Def 3.3)', statement: r`$d: X \times X \to \mathbb{R}$ with (M1) $d(x,y) = 0 \iff x = y$, (M2) $d(x,y) = d(y,x)$, (M3) $d(x,z) \le d(x,y) + d(y,z)$.`, keyPhrases: [['d(x,y) = 0', 'd(x, y) = 0'], ['d(y,x)', 'd(y, x)', 'symmetr'], ['d(x,z) \\le', 'triangle']], source: 'Def 3.3' },
    { id: 'fc-triangle', kind: 'theorem', name: 'Triangle inequalities (Thm 3.2)', statement: r`$|x + y| \le |x| + |y|$ and $\big||x| - |y|\big| \le |x - y|$.`, keyPhrases: [['|x + y|', '|x+y|'], ['|x - y|', '|x-y|']], source: 'Thm 3.2' },
  ],
  formulas: [
    { title: 'Window', latex: r`|x - a| < \delta \iff a - \delta < x < a + \delta` },
    { title: 'Triangle inequality', latex: r`|x + y| \le |x| + |y|,\quad \big||x| - |y|\big| \le |x - y|` },
  ],
};
