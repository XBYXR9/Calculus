import type { Module } from '../types';

const r = String.raw;

const J = [
  { id: 'j1', label: '(1.7.1) trichotomy' },
  { id: 'j2', label: '(1.7.2) transitivity' },
  { id: 'j3', label: '(1.7.3) shifting' },
  { id: 'j4', label: '(1.7.4) mirroring' },
  { id: 'j5', label: '(1.7.5) adding inequalities' },
  { id: 'j6', label: '(1.7.6) scaling by a positive number' },
  { id: 'j8', label: '(1.7.8) scaling by a negative number flips' },
  { id: 'j9', label: '(1.7.9) squares are positive' },
  { id: 'j10', label: '(1.7.10) x > 0 iff 1/x > 0' },
  { id: 'j12', label: 'field axioms' },
  { id: 'jD', label: 'Def 1.1 (ii)/(iii): sums and products of positives are positive' },
];

export const order: Module = {
  id: 'order',
  number: 3,
  title: 'Ordered fields',
  short: 'Inequalities',
  lecture: 'Ch. 1 Ordering axioms',
  summary: r`An **ordered field** is a field with a "greater than" that behaves: positives are closed under $+$ and $\cdot$. From three axioms the lecture derives every inequality rule you use (Thm 1.7). The exam asks you to prove inequalities **citing each rule**, and to find the wrong step in a fake proof (Bonus test P4).`,
  topics: [
    {
      id: 'axioms',
      title: 'The axioms and Thm 1.7',
      pages: [
        { kind: 'analogy', title: 'A number line with traffic rules', body: r`Think of the positives as "the right side of the road". Three rules: every number is on exactly one side (or on the line, 0); two right-side numbers added stay right; two right-side numbers multiplied stay right. Every inequality trick you know follows from these three traffic rules.` },
        { kind: 'formal', title: 'Def 1.1 and Thm 1.7', body: r`**Def 1.1** An ordered field: for every $x$ exactly one of $x > 0$, $x = 0$, $-x > 0$; and $x, y > 0 \Rightarrow x + y > 0$ and $xy > 0$. Then $x > y :\iff x - y > 0$.

**Thm 1.7** (cite by number!):
(1.7.2) $x < y, y < z \Rightarrow x < z$
(1.7.3) $x < y \Rightarrow a + x < a + y$
(1.7.4) $x < y \iff -x > -y$
(1.7.5) $x < y, a < b \Rightarrow x + a < y + b$
(1.7.6) $x < y, a > 0 \Rightarrow xa < ya$
(1.7.8) $x < y, a < 0 \Rightarrow ax > ay$
(1.7.9) $x \ne 0 \Rightarrow x^2 > 0$, in particular $1 > 0$
(1.7.10) $x > 0 \iff \frac{1}{x} > 0$
(1.7.11) $0 < x < y \Rightarrow \frac1x > \frac1y$
(1.7.13) $\forall \varepsilon > 0\ \exists n \in \mathbb{N}: \frac{1}{n} < \varepsilon$` },
        { kind: 'example', title: 'Bonus P4 a): a < b < 0 implies a^2 > b^2', body: r`Since $a < b$ and $a < 0$, scaling by $a$ (negative, 1.7.8) gives $a^2 > ab$.
Since $a < b$ and $b < 0$, scaling by $b$ (1.7.8) gives $ab > b^2$.
By transitivity (1.7.2): $a^2 > b^2$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Spot the wrong step.', challenge: {
          id: 'yt-wrong-step', type: 'choice', title: 'Find the error (Bonus P4 d)',
          prompt: r`A student writes: $-2 < x < 3 \Rightarrow 4 < -2x < -6 \Rightarrow 5 < 1 - 2x < -5$. What is wrong?`,
          options: ['The first step: multiplying by $-2$ must flip both inequalities (1.7.8)', 'The second step: adding 1 is not allowed', 'Nothing is wrong', 'The first step: you may not multiply inequalities'],
          correct: 0,
          hints: ['Which property did they use in the first step?', 'They multiplied by a negative number.', 'Correct: $4 > -2x > -6$, so $-5 < 1 - 2x < 5$.'],
          solution: r`Multiplying by $-2 < 0$ flips the direction: $4 > -2x > -6$, i.e. $-6 < -2x < 4$, then shifting (1.7.3) gives $-5 < 1 - 2x < 5$.`,
          examTip: 'Name the property and give the corrected result (here the interval $(-5, 5)$).',
        } },
      ],
    },
    {
      id: 'archimedes',
      title: 'Archimedean property',
      pages: [
        { kind: 'analogy', title: 'Enough small steps', body: r`However tiny your step $x$ and however far the goal $y$, enough steps get you past it. That sounds obvious, but there are ordered fields where it fails (Bonus P1 c: in $R(X)$ no multiple of 1 beats $X$).` },
        { kind: 'formal', title: 'Def 1.4 and 1.7.13', body: r`**Def 1.4** $F$ is Archimedean if $\forall x, y > 0\ \exists n \in \mathbb{N}: nx > y$.
Consequence (1.7.13): $\forall \varepsilon > 0\ \exists n \in \mathbb{N}: \frac{1}{n} < \varepsilon$. This is the engine behind $\frac{1}{n} \to 0$ and $\inf \{\frac1n\} = 0$.` },
        { kind: 'example', title: 'Sheet 1 T1.1 b', body: r`Let $a < b$ in an Archimedean field. Then $b - a > 0$, so there is $n$ with $\frac1n < b - a$ (1.7.13). Shifting by $a$: $a < a + \frac{1}{n} < b$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Archimedes needs an n.', challenge: {
          id: 'yt-arch-n', type: 'number', title: 'Find n',
          prompt: r`What is the smallest $n \in \mathbb{N}$ with $\frac{1}{n} < 0.003$?`, answer: '334',
          hints: ['Solve $n > 1/0.003$.', '$1/0.003 = 333.33...$', 'The next integer.'],
          solution: '$n > 333.\\overline{3}$, so $n = 334$.', examTip: 'In proofs you rarely need the smallest n, just some n: write "choose $n > 1/\\varepsilon$".',
        } },
      ],
    },
  ],
  remember: { prompt: 'Recite (1.7.6) and (1.7.8) and say why multiplying an inequality by a negative number flips it.', answer: r`(1.7.6) $x<y, a>0 \Rightarrow xa < ya$. (1.7.8) $x < y, a < 0 \Rightarrow ax > ay$. Proof: $-a > 0$, so $-ax < -ay$ by 1.7.6, then mirror (1.7.4).` },
  stuck: {
    visual: 'Multiplying by -1 reflects the number line at 0: what was on the right is now on the left, so the order of two points reverses.',
    algebraic: r`$x < y$ means $y - x > 0$. Multiply by $a$: $a(y - x) = ay - ax$. Positive if $a > 0$ (so $ax < ay$), negative if $a < 0$ (so $ax > ay$).`,
  },
  challenges: [
    {
      id: 'mediant', type: 'proof', proofId: 'mediant', title: 'Mediant inequality (Bonus P4 b)', exam: true, points: 4,
      prompt: r`Prove: if $0 < b$, $0 < d$ and $\frac{a}{b} < \frac{c}{d}$, then $\frac{a}{b} < \frac{a+c}{b+d}$.`,
      hints: ['Clear denominators with bd > 0.', 'Add ab to both sides.', 'Factor and divide by b(b + d) > 0.'], solution: 'See the proof builder.', examTip: 'Cite each property by its number.',
    },
    {
      id: 'squares-positive', type: 'choice', title: 'Why is 1 > 0?',
      prompt: 'Which property proves $1 > 0$ in every ordered field?',
      options: ['(1.7.9): $x \\ne 0 \\Rightarrow x^2 > 0$, and $1 = 1^2$', 'It is an axiom', '(1.7.13)', 'trichotomy alone'],
      correct: 0,
      hints: ['1 is a square.', '$1 = 1 \\cdot 1$.', 'Squares of non zero numbers are positive.'],
      solution: '$1 = 1^2$ and $1 \\ne 0$, so $1 > 0$ by (1.7.9).', examTip: 'Sheet 1 T1.1 a also wants "every natural number is positive": induction with 1 > 0 and Def 1.1 (ii).',
    },
    {
      id: 'c-not-ordered', type: 'choice', title: 'C is not ordered', exam: true,
      prompt: r`Why can $\mathbb{C}$ not be made into an ordered field?`,
      options: ['$i^2 = -1$, but squares of non zero numbers must be positive and $-1 < 0$', '$\\mathbb{C}$ is not a field', 'Because $|z|$ is not linear', 'It can be ordered lexicographically'],
      correct: 0,
      explain: ['Exactly (Ex 1.3).', 'It is a field.', 'Irrelevant.', 'The lexicographic order is a total order but does not satisfy Def 1.1 (iii).'],
      hints: ['Use (1.7.9).', 'What is $i^2$?', 'And $1 > 0$ means $-1 < 0$.'],
      solution: 'In an ordered field $i \\ne 0 \\Rightarrow i^2 > 0$, but $i^2 = -1 < 0$. Contradiction.', examTip: 'Short and exact: one line with the property number.',
    },
    {
      id: 'counter-quotient', type: 'truefalse', title: 'Prove or disprove (Bonus P4 c)', isTrue: false, exam: true,
      prompt: r`If $0 < a < b$ and $0 < c < d$, then $\frac{a}{c} < \frac{b}{d}$.`,
      explanation: 'Counterexample: a = 2, b = 3, c = 1, d = 10 gives 2 < 0.3, which is false.',
      hints: ['Try a large d.', 'Make b/d tiny.', 'a = 2, b = 3, c = 1, d = 10.'],
      solution: 'False: $a=2, b=3, c=1, d=10$: $\\frac{a}{c} = 2 > \\frac{3}{10}$.', examTip: 'For "disprove", one concrete counterexample with the numbers checked is a full answer.',
    },
    {
      id: 'interval-1-2x', type: 'set', title: 'Correct interval',
      prompt: r`If $-2 < x < 3$, which set contains exactly all possible values of $1 - 2x$?`, answer: '(-5, 5)',
      hints: ['Multiply by $-2$ and flip.', '$-6 < -2x < 4$.', 'Add 1.'],
      solution: '$(-5, 5)$.', examTip: 'Write each step with the property used.',
    },
    {
      id: 'inverse-order', type: 'choice', title: '1.7.11',
      prompt: r`For $0 < x < y$, which is true?`, options: ['$\\frac1x > \\frac1y$', '$\\frac1x < \\frac1y$', '$\\frac1x = \\frac1y$'], correct: 0,
      hints: ['Try x = 1, y = 2.', '1 > 1/2.', 'This is (1.7.11).'], solution: '$\\frac{1}{x} > \\frac{1}{y}$ (multiply $x < y$ by $\\frac{1}{xy} > 0$).', examTip: 'The proof: $xy > 0$, so $\\frac{1}{xy} > 0$ (1.7.10), then scale (1.7.6).',
    },
  ],
  proofs: [
    {
      id: 'mediant', moduleId: 'order', title: 'Mediant inequality', source: 'Bonus test 1, problem 4 b',
      statement: r`Let $0 < b$, $0 < d$ and $\frac{a}{b} < \frac{c}{d}$. Then $\frac{a}{b} < \frac{a+c}{b+d}$.`,
      idea: 'Clear denominators, add ab, factor, divide by a positive number.',
      steps: [
        { id: 's1', text: r`Since $b > 0$ and $d > 0$, their product $bd > 0$.`, justification: 'jD' },
        { id: 's2', text: r`Scaling $\frac{a}{b} < \frac{c}{d}$ by $bd > 0$ gives $[[b1]] < bc$.`, justification: 'j6' },
        { id: 's3', text: r`Adding $ab$ to both sides: $ab + ad < ab + bc$, i.e. $a(b + d) < b(a + c)$.`, justification: 'j3' },
        { id: 's4', text: r`$b + d > 0$, so $b(b + d) > 0$ and $\frac{1}{b(b+d)} > 0$.`, justification: 'j10' },
        { id: 's5', text: r`Multiplying by $\frac{1}{b(b+d)}$: $\frac{a}{b} < \frac{a+c}{b+d}$.`, justification: 'j6' },
      ],
      blanks: [{ id: 'b1', accepted: ['ad', 'a*d', 'da'], kind: 'math', placeholder: '?' }],
      justifications: J,
      examTemplate: r`Since $b > 0$ and $d > 0$: $bd > 0$ (Def 1.1). Scaling (1.7.6) ... Shifting (1.7.3) ... Since $b(b+d) > 0$, also $\frac{1}{b(b+d)} > 0$ (1.7.10) and scaling (1.7.6) gives the claim.`,
      keyPhrases: [['bd > 0', 'bd>0'], ['ad < bc', 'ad<bc'], ['a(b+d)', 'a(b + d)'], ['1.7.6']],
    },
  ],
  flashcards: [
    { id: 'fc-ordered', kind: 'definition', name: 'Ordered field (Def 1.1)', statement: r`A field with a total order such that for all $x$ exactly one of $x > 0$, $x = 0$, $-x > 0$ holds, and $x > 0, y > 0 \Rightarrow x + y > 0$ and $xy > 0$.`, keyPhrases: [['exactly one'], ['x + y > 0', 'x+y>0'], ['xy > 0', 'x y > 0', 'xy>0']], source: 'Def 1.1' },
    { id: 'fc-archimedean', kind: 'definition', name: 'Archimedean (Def 1.4)', statement: r`For all $x, y > 0$ there is $n \in \mathbb{N}$ with $nx > y$.`, hypotheses: ['x, y > 0'], keyPhrases: [['x, y > 0', 'x,y>0'], ['n \\in \\mathbb{N}', 'n in N', 'exists n'], ['nx > y', 'nx>y']], source: 'Def 1.4' },
    { id: 'fc-1713', kind: 'theorem', name: '(1.7.13)', statement: r`For every $\varepsilon > 0$ there is $n \in \mathbb{N}$ with $\frac{1}{n} < \varepsilon$.`, keyPhrases: [['\\varepsilon > 0', 'eps > 0'], ['1/n', '\\frac{1}{n}']], source: 'Thm 1.7' },
  ],
  formulas: [
    { title: 'Negative scaling flips', latex: r`x < y,\ a < 0 \Rightarrow ax > ay` },
    { title: 'Reciprocals', latex: r`0 < x < y \Rightarrow \frac{1}{x} > \frac{1}{y}` },
  ],
};
