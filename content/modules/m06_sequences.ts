import type { Module } from '../types';

const r = String.raw;

export const sequences: Module = {
  id: 'sequences',
  number: 6,
  title: 'Sequences and convergence',
  short: 'Sequences',
  lecture: 'Ch. 4 Sequences',
  summary: r`A sequence converges to $a$ if, for every tolerance $\varepsilon$, from some index on **all** terms stay inside the $\varepsilon$-tube around $a$. This module covers the $\varepsilon$-N definition, the limit rules, squeeze, monotone convergence, Bolzano-Weierstrass, Cauchy sequences and the famous limits ($\sqrt[n]{n}$, $(1 + \frac1n)^n = e$).`,
  topics: [
    {
      id: 'def-convergence',
      title: 'The epsilon-N definition',
      pages: [
        { kind: 'analogy', title: 'The tube game', body: r`You claim $a_n \to a$. Your opponent picks a tolerance $\varepsilon > 0$, as tiny as they like. You must answer with an index $N$ such that **every** term after $N$ lies in the tube $(a - \varepsilon, a + \varepsilon)$. If you can always answer, you win: the sequence converges. Drag the slider and watch $N$ grow as $\varepsilon$ shrinks.`, widget: { name: 'epsN', params: { f: '1/n', L: 0 } } },
        { kind: 'formal', title: 'Def 4.5', body: r`$(a_n)$ **converges** to $a$ if
$$\forall \varepsilon > 0\ \exists n_0 \in \mathbb{N}\ \forall n \ge n_0: |a_n - a| < \varepsilon.$$
Write $\lim_{n \to \infty} a_n = a$. Otherwise $(a_n)$ **diverges** (Def 4.7). $a_n \to +\infty$ ("improper convergence") if $\forall K\ \exists n_0\ \forall n \ge n_0: a_n > K$.` },
        { kind: 'example', title: 'Proving 1/n -> 0 (Ex 4.6)', body: r`**Scratch work** (not part of the proof): we want $|\frac1n - 0| = \frac1n < \varepsilon$, i.e. $n > \frac1\varepsilon$.
**Proof.** Let $\varepsilon > 0$. By (1.7.13) choose $n_0 \in \mathbb{N}$ with $n_0 > \frac1\varepsilon$. For $n \ge n_0$: $|\frac1n - 0| = \frac1n \le \frac{1}{n_0} < \varepsilon$. $\square$

Pattern: start with "Let $\varepsilon > 0$", define $n_0$, then a chain of inequalities ending in $< \varepsilon$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Find a working N.', challenge: {
          id: 'yt-epsn', type: 'epsdelta', title: 'Beat the tube', mode: 'N',
          prompt: r`$a_n = \frac{2n + 1}{n}$, limit 2. Find $N$ for each $\varepsilon$.`, f: '(2n+1)/n', a: 0, L: 2, eps: [0.1, 0.01, 0.001],
          hints: ['$|a_n - 2| = \\frac1n$.', 'You need $\\frac1n < \\varepsilon$.', '$N > 1/\\varepsilon$, e.g. 11, 101, 1001.'],
          solution: '$|a_n - 2| = \\frac1n < \\varepsilon$ for $n > \\frac1\\varepsilon$.', examTip: 'In the proof write "choose $n_0 > 1/\\varepsilon$ (Archimedes)".',
        } },
      ],
    },
    {
      id: 'limit-rules',
      title: 'Limit rules and squeeze',
      pages: [
        { kind: 'analogy', title: 'Lego for limits', body: r`Once you know a few basic limits, the rules let you snap them together: limits of sums are sums of limits, products are products, quotients are quotients (if the bottom limit is not 0). The squeeze theorem: if you are stuck between two friends walking to the same place, you arrive there too.` },
        { kind: 'formal', title: 'Thm 4.9 and Thm 4.12', body: r`**Thm 4.9** Every convergent sequence is bounded.
**Thm 4.12** Let $a_n \to a$, $b_n \to b$.
(ii) $a_n + b_n \to a + b$, $\lambda a_n \to \lambda a$, $a_n b_n \to ab$, $|a_n| \to |a|$, and if $b \ne 0$: $\frac{1}{b_n} \to \frac1b$.
(iii) $a_n \le b_n$ for all large $n$ $\Rightarrow a \le b$ (careful: $<$ becomes $\le$, Remark 4.13).
(iv) **Squeeze**: $a_n \le c_n \le b_n$ and $a = b$ $\Rightarrow c_n \to a$.

**Ex 4.14** For quotients of polynomials divide by the highest power of $n$.` },
        { kind: 'example', title: 'Divide by the highest power', body: r`$$\frac{3n^2 - n}{2n^2 + 5} = \frac{3 - \frac1n}{2 + \frac{5}{n^2}} \to \frac{3 - 0}{2 + 0} = \frac32.$$
Squeeze: $0 \le \frac{\sin n}{n}$? Not quite, $\sin n$ can be negative. Use $-\frac1n \le \frac{\sin n}{n} \le \frac1n$, both sides $\to 0$, so $\frac{\sin n}{n} \to 0$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Compute.', challenge: {
          id: 'yt-seq-quot', type: 'limit', title: 'Highest power', f: '(5n^3 - 2n)/(1 - 2n^3)', at: 'inf', answer: '-5/2',
          prompt: r`$\lim_{n \to \infty} \frac{5n^3 - 2n}{1 - 2n^3}$`,
          hints: ['Divide top and bottom by $n^3$.', '$\\frac{5 - 2/n^2}{1/n^3 - 2}$.', 'Leading coefficients: 5 and -2.'],
          solution: '$\\frac{5 - 2/n^2}{1/n^3 - 2} \\to -\\frac52$.', examTip: 'Write the division step and "by Thm 4.12".',
        } },
      ],
    },
    {
      id: 'monotone',
      title: 'Monotone convergence, Bolzano-Weierstrass, Cauchy',
      pages: [
        { kind: 'analogy', title: 'Climbing under a ceiling', body: r`A climber who only goes up but can never pass the ceiling must get closer and closer to some height: that height is the sup. This is Thm 4.16, and it is how you show recursive sequences converge without knowing the limit first.` },
        { kind: 'formal', title: 'Thm 4.16, 4.25, 4.27', body: r`**Thm 4.16** Monotone and bounded $\Rightarrow$ convergent. Increasing: $\lim a_n = \sup a_n$.
**Thm 4.25 (Bolzano-Weierstrass)** Every bounded sequence in $\mathbb{R}$ has a convergent subsequence (an accumulation point).
**Def 4.26** $(a_n)$ is **Cauchy** if $\forall \varepsilon > 0\ \exists n_0\ \forall n, m \ge n_0: |a_n - a_m| < \varepsilon$.
**Thm 4.27** Convergent $\Rightarrow$ Cauchy; in $\mathbb{R}$ also Cauchy $\Rightarrow$ convergent.` },
        { kind: 'example', title: 'Recursive sequence', body: r`$a_1 = 1$, $a_{n+1} = \sqrt{2 + a_n}$.
- Bounded by 2 (induction: $a_n \le 2 \Rightarrow a_{n+1} \le \sqrt 4 = 2$).
- Increasing (induction: $a_{n+1}^2 - a_n^2 = 2 + a_n - a_n^2 = (2 - a_n)(1 + a_n) \ge 0$).
- Thm 4.16: $a_n \to a$. Pass to the limit in the recursion: $a = \sqrt{2 + a}$, so $a^2 - a - 2 = 0$, $a = 2$ (since $a \ge 1$).` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Find the fixed point.', challenge: {
          id: 'yt-recursive', type: 'number', title: 'Recursive limit',
          prompt: r`$a_1 = 1$, $a_{n+1} = \frac12\left(a_n + \frac{3}{a_n}\right)$ converges (Heron). What is the limit?`, answer: 'sqrt(3)',
          hints: ['Pass to the limit: $a = \\frac12(a + \\frac3a)$.', '$2a = a + \\frac3a$, so $a^2 = 3$.', 'All terms are positive.'],
          solution: '$a^2 = 3$ and $a > 0$, so $a = \\sqrt3$.', examTip: 'First show convergence (monotone + bounded), only then pass to the limit.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Write Def 4.5 with all quantifiers in the right order, and name the theorem that turns "monotone + bounded" into "convergent".', answer: r`$\forall \varepsilon > 0\ \exists n_0\ \forall n \ge n_0: |a_n - a| < \varepsilon$. Thm 4.16 (monotone convergence).` },
  stuck: {
    visual: 'Plot the dots (n, a_n). Draw the horizontal tube around your guess. After which n do all dots stay inside?',
    algebraic: r`Simplify $|a_n - a|$ to something like $\frac{C}{n}$, then require $\frac{C}{n} < \varepsilon$ and solve for $n$.`,
  },
  challenges: [
    { id: 'seq-root', type: 'limit', title: 'Rationalise', exam: true, f: 'sqrt(n^2 + n) - n', at: 'inf', answer: '1/2', form: 'inf-inf',
      prompt: r`$\lim_{n \to \infty} \left(\sqrt{n^2 + n} - n\right)$`,
      hints: ['Multiply by $\\frac{\\sqrt{n^2+n} + n}{\\sqrt{n^2+n} + n}$.', 'Numerator becomes $n$.', '$\\frac{n}{\\sqrt{n^2+n} + n} = \\frac{1}{\\sqrt{1 + 1/n} + 1}$.'],
      solution: '$\\frac{n}{\\sqrt{n^2+n}+n} = \\frac{1}{\\sqrt{1+1/n}+1} \\to \\frac12$.', examTip: 'For differences of roots always use the third binomial formula.' },
    { id: 'seq-nroot', type: 'limit', title: 'n-th root of n', f: 'n^(1/n)', at: 'inf', answer: '1',
      prompt: r`$\lim_{n \to \infty} \sqrt[n]{n}$ (Ex 4.30)`,
      hints: ['It is one of the "important limits".', 'Write $\\sqrt[n]{n} = 1 + h_n$ and use the binomial theorem.', '$n \\ge \\binom n2 h_n^2$, so $h_n \\le \\sqrt{2/(n-1)}$.'],
      solution: '1.', examTip: 'You may quote Ex 4.30 in the exam.' },
    { id: 'seq-e', type: 'limit', title: 'Euler', exam: true, f: '(1 + 2/n)^n', at: 'inf', answer: 'e^2', form: '1^inf',
      prompt: r`$\lim_{n \to \infty} \left(1 + \frac{2}{n}\right)^n$`,
      hints: ['Remember $(1 + \\frac xn)^n \\to e^x$.', 'Here $x = 2$.', '$e^2$.'],
      solution: '$e^2$.', examTip: 'Do not say "$1^\\infty = 1$": that is the classic mistake.' },
    { id: 'seq-geo', type: 'limit', title: 'Geometric', f: '(2^n + 3^n)/(3^(n+1))', at: 'inf', answer: '1/3',
      prompt: r`$\lim_{n \to \infty} \frac{2^n + 3^n}{3^{n+1}}$`,
      hints: ['Divide by $3^n$.', '$\\frac{(2/3)^n + 1}{3}$.', '$(2/3)^n \\to 0$ (Ex 4.18).'],
      solution: '$\\frac{(2/3)^n + 1}{3} \\to \\frac13$.', examTip: 'Divide by the fastest growing term.' },
    { id: 'seq-squeeze', type: 'limit', title: 'Squeeze', f: 'cos(n)^2/sqrt(n)', at: 'inf', answer: '0',
      prompt: r`$\lim_{n \to \infty} \frac{\cos^2 n}{\sqrt n}$`,
      hints: ['Bound $\\cos^2 n$.', '$0 \\le \\cos^2 n \\le 1$.', 'Squeeze between 0 and $\\frac{1}{\\sqrt n}$.'],
      solution: '$0 \\le \\frac{\\cos^2 n}{\\sqrt n} \\le \\frac{1}{\\sqrt n} \\to 0$, squeeze (Thm 4.12 iv).', examTip: 'Name the two bounding sequences and their common limit.' },
    { id: 'seq-alt', type: 'choice', title: 'Accumulation points',
      prompt: r`Accumulation points of $a_n = (-1)^n \frac{n}{n+1}$?`,
      options: ['only 1', '$\\{-1, 1\\}$', 'only 0', 'none'], correct: 1,
      hints: ['Look at even and odd n separately.', 'Even: $\\frac{n}{n+1} \\to 1$.', 'Odd: $\\to -1$.'],
      solution: 'Even subsequence $\\to 1$, odd $\\to -1$, so $L(a_n) = \\{-1, 1\\}$ and $(a_n)$ diverges.', examTip: 'Two different accumulation points prove divergence.' },
    { id: 'one-acc-tf', type: 'truefalse', title: 'One accumulation point', isTrue: false, exam: true, statementId: 'one-acc-point',
      prompt: 'A sequence with exactly one accumulation point converges.',
      explanation: 'Counterexample: 0, 1, 0, 2, 0, 3, ... has only accumulation point 0 but is unbounded, so it diverges. With "bounded" added it is true.',
      hints: ['Which hypothesis is missing?', 'Try an unbounded sequence.', 'Mix 0s with n.'],
      solution: 'False: $a_{2k} = k$, $a_{2k+1} = 0$.', examTip: 'Sheet 4 T4.1: bounded + one accumulation point does imply convergence.' },
    { id: 'bounded-tf', type: 'truefalse', title: 'Bounded => convergent?', isTrue: false, statementId: 'bounded-convergent',
      prompt: 'Every bounded sequence converges.', explanation: '$(-1)^n$ is bounded and diverges. Bolzano-Weierstrass only gives a convergent subsequence.',
      hints: ['Think of $(-1)^n$.', 'Is it bounded?', 'Does it converge?'], solution: 'False: $(-1)^n$.', examTip: 'Converse of Thm 4.9 is false.' },
    { id: 'uniqueness', type: 'proof', proofId: 'limit-unique', title: 'Uniqueness of the limit', exam: true, points: 3,
      prompt: 'Prove that a sequence has at most one limit.', hints: ['Assume two limits $a \\ne b$.', 'Use $\\varepsilon = |a - b|/2$.', 'Triangle inequality.'], solution: 'See the proof builder.', examTip: 'Classic: epsilon = half the distance.' },
    { id: 'bounded-proof', type: 'proof', proofId: 'conv-bounded', title: 'Convergent => bounded (Thm 4.9)', exam: true, points: 3,
      prompt: 'Prove Thm 4.9.', hints: ['Use $\\varepsilon = 1$.', 'After $n_0$ the terms are within 1 of $a$.', 'Take the max with the finitely many first terms.'], solution: 'See the proof builder.', examTip: 'K = max of finitely many numbers.' },
    { id: 'minus-one', type: 'proof', proofId: 'minus-one-diverges', title: '(-1)^n diverges', exam: true, points: 3,
      prompt: r`Prove that $(-1)^n$ diverges.`, hints: ['Suppose it converges to $a$.', 'Take $\\varepsilon = 1$.', 'Consecutive terms are 2 apart.'], solution: 'See the proof builder.', examTip: 'Contradiction with epsilon = 1.' },
    { id: 'squeeze-proof', type: 'proof', proofId: 'squeeze', title: 'Squeeze theorem', exam: true, points: 3,
      prompt: 'Prove the squeeze theorem (Thm 4.12 iv).', hints: ['Fix epsilon.', 'Get $n_1$ for $a_n$ and $n_2$ for $b_n$.', '$a - \\varepsilon < a_n \\le c_n \\le b_n < a + \\varepsilon$.'], solution: 'See the proof builder.', examTip: 'Take $n_0 = \\max(n_1, n_2)$.' },
  ],
  proofs: [
    {
      id: 'limit-unique', moduleId: 'sequences', title: 'Uniqueness of the limit', source: 'Ch. 4, after Def 4.5',
      statement: r`If $a_n \to a$ and $a_n \to b$, then $a = b$.`,
      idea: 'If the limits differed, the two epsilon-tubes of half their distance could not both contain the tail.',
      steps: [
        { id: 's1', text: r`Assume $a \ne b$ and set $\varepsilon = [[b1]] > 0$.`, justification: 'jcontra' },
        { id: 's2', text: r`There are $n_1, n_2$ with $|a_n - a| < \varepsilon$ for $n \ge n_1$ and $|a_n - b| < \varepsilon$ for $n \ge n_2$.`, justification: 'jdef' },
        { id: 's3', text: r`For $n \ge \max(n_1, n_2)$: $|a - b| \le |a - a_n| + |a_n - b| < 2\varepsilon = |a - b|$.`, justification: 'jtri' },
        { id: 's4', text: r`$|a - b| < |a - b|$ is a contradiction, so $a = b$.`, justification: 'jcontra' },
      ],
      blanks: [{ id: 'b1', accepted: ['|a-b|/2', '|a - b|/2', 'abs(a-b)/2'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jcontra', label: 'Proof by contradiction' },
        { id: 'jdef', label: 'Def 4.5 convergence' },
        { id: 'jtri', label: 'Triangle inequality' },
      ],
      examTemplate: r`Suppose $a \ne b$, $\varepsilon := \frac{|a-b|}{2}$. Choose $n_1, n_2$ (Def 4.5). For $n \ge \max(n_1,n_2)$: $|a-b| \le |a-a_n| + |a_n-b| < 2\varepsilon = |a-b|$. Contradiction.`,
      keyPhrases: [['|a - b|/2', '|a-b|/2', '\\frac{|a-b|}{2}'], ['max'], ['contradiction']],
    },
    {
      id: 'conv-bounded', moduleId: 'sequences', title: 'Convergent sequences are bounded', source: 'Thm 4.9',
      statement: r`If $a_n \to a$, then there is $K$ with $|a_n| \le K$ for all $n$.`,
      idea: 'Epsilon = 1 controls the tail, the finitely many first terms are bounded by their maximum.',
      steps: [
        { id: 's1', text: r`With $\varepsilon = 1$ there is $n_0$ such that $|a_n - a| < 1$ for $n \ge n_0$.`, justification: 'jdef' },
        { id: 's2', text: r`For $n \ge n_0$: $|a_n| \le |a_n - a| + |a| < [[b1]]$.`, justification: 'jtri' },
        { id: 's3', text: r`Set $K = \max\{|a_1|, \dots, |a_{n_0 - 1}|, 1 + |a|\}$. Then $|a_n| \le K$ for all $n$.`, justification: 'jmax' },
      ],
      blanks: [{ id: 'b1', accepted: ['1+|a|', '1 + |a|', '|a|+1', '|a| + 1'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jdef', label: 'Def 4.5 with epsilon = 1' },
        { id: 'jtri', label: 'Triangle inequality' },
        { id: 'jmax', label: 'A finite set has a maximum' },
      ],
      examTemplate: r`$\varepsilon = 1$: $\exists n_0$ with $|a_n - a| < 1$ for $n \ge n_0$, so $|a_n| < 1 + |a|$. $K := \max\{|a_1|, \dots, |a_{n_0-1}|, 1 + |a|\}$.`,
      keyPhrases: [['\\varepsilon = 1', 'eps = 1', 'ε = 1', 'epsilon = 1'], ['1 + |a|', '1+|a|', '|a| + 1'], ['max']],
    },
    {
      id: 'minus-one-diverges', moduleId: 'sequences', title: '(-1)^n diverges', source: 'Ex 4.8',
      statement: r`The sequence $a_n = (-1)^n$ diverges.`,
      idea: 'Consecutive terms are 2 apart, so they cannot both be within 1 of the same number.',
      steps: [
        { id: 's1', text: r`Suppose $a_n \to a$. Take $\varepsilon = 1$: there is $n_0$ with $|a_n - a| < 1$ for $n \ge n_0$.`, justification: 'jdef' },
        { id: 's2', text: r`For $n \ge n_0$: $2 = |a_{n+1} - a_n| \le |a_{n+1} - a| + |a - a_n| < [[b1]]$.`, justification: 'jtri' },
        { id: 's3', text: r`$2 < 2$ is a contradiction.`, justification: 'jcontra' },
      ],
      blanks: [{ id: 'b1', accepted: ['2', '1+1'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jdef', label: 'Def 4.5 with epsilon = 1' },
        { id: 'jtri', label: 'Triangle inequality' },
        { id: 'jcontra', label: 'Proof by contradiction' },
      ],
      examTemplate: r`Assume $(-1)^n \to a$. $\varepsilon = 1$ gives $n_0$. Then $2 = |a_{n+1} - a_n| \le |a_{n+1}-a| + |a - a_n| < 2$. Contradiction.`,
      keyPhrases: [['\\varepsilon = 1', 'eps = 1', 'ε = 1'], ['|a_{n+1} - a_n|', 'a_{n+1} - a_n', '2 <'], ['contradiction']],
    },
    {
      id: 'squeeze', moduleId: 'sequences', title: 'Squeeze theorem', source: 'Thm 4.12 (iv)',
      statement: r`If $a_n \le c_n \le b_n$ for all $n$ and $a_n \to a$, $b_n \to a$, then $c_n \to a$.`,
      idea: 'Both outer sequences enter the tube, so the middle one is trapped inside.',
      steps: [
        { id: 's1', text: r`Let $\varepsilon > 0$. Choose $n_1$ with $a - \varepsilon < a_n$ for $n \ge n_1$ and $n_2$ with $b_n < a + \varepsilon$ for $n \ge n_2$.`, justification: 'jdef' },
        { id: 's2', text: r`Set $n_0 = [[b1]]$.`, justification: 'jmax' },
        { id: 's3', text: r`For $n \ge n_0$: $a - \varepsilon < a_n \le c_n \le b_n < a + \varepsilon$, so $|c_n - a| < \varepsilon$.`, justification: 'jtrans' },
      ],
      blanks: [{ id: 'b1', accepted: ['max(n_1,n_2)', 'max(n1,n2)', 'max(n_1, n_2)', 'max(n1, n2)', 'max{n_1,n_2}'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jdef', label: 'Def 4.5 for both outer sequences' },
        { id: 'jmax', label: 'Take the larger index' },
        { id: 'jtrans', label: '(1.7.2) transitivity' },
      ],
      examTemplate: r`Let $\varepsilon > 0$, $n_1, n_2$ from Def 4.5, $n_0 = \max(n_1, n_2)$. For $n \ge n_0$: $a - \varepsilon < a_n \le c_n \le b_n < a + \varepsilon$.`,
      keyPhrases: [['max'], ['a - \\varepsilon < a_n', 'a-eps < a_n', 'a - ε < a_n', 'a - eps < a_n'], ['b_n < a + \\varepsilon', 'b_n < a+eps', 'b_n < a + ε', 'b_n < a + eps']],
    },
  ],
  flashcards: [
    { id: 'fc-conv', kind: 'definition', name: 'Convergence (Def 4.5)', statement: r`$a_n \to a$ iff $\forall \varepsilon > 0\ \exists n_0 \in \mathbb{N}\ \forall n \ge n_0: |a_n - a| < \varepsilon$.`, keyPhrases: [['\\forall \\varepsilon', 'for all eps', 'for every epsilon', 'for all epsilon'], ['\\exists n_0', 'exists n_0', 'exists n0'], ['|a_n - a| < ', '|a_n-a|<']], source: 'Def 4.5' },
    { id: 'fc-monotone', kind: 'theorem', name: 'Monotone convergence (Thm 4.16)', statement: r`A monotone and bounded sequence converges (to its sup if increasing, inf if decreasing).`, hypotheses: ['monotone', 'bounded'], keyPhrases: [['monoton'], ['bounded'], ['converge']], source: 'Thm 4.16' },
    { id: 'fc-bw', kind: 'theorem', name: 'Bolzano-Weierstrass (Thm 4.25)', statement: r`Every bounded sequence in $\mathbb{R}$ has a convergent subsequence.`, hypotheses: ['bounded'], keyPhrases: [['bounded'], ['subsequence']], source: 'Thm 4.25' },
    { id: 'fc-cauchy', kind: 'definition', name: 'Cauchy sequence (Def 4.26)', statement: r`$\forall \varepsilon > 0\ \exists n_0\ \forall n, m \ge n_0: |a_n - a_m| < \varepsilon$. In $\mathbb{R}$: Cauchy iff convergent (Thm 4.27).`, keyPhrases: [['n, m', 'n,m'], ['|a_n - a_m|', '|a_n-a_m|']], source: 'Def 4.26' },
    { id: 'fc-squeeze', kind: 'theorem', name: 'Squeeze (Thm 4.12 iv)', statement: r`$a_n \le c_n \le b_n$, $a_n \to a$, $b_n \to a$ $\Rightarrow c_n \to a$.`, hypotheses: ['same limit a for both outer sequences'], keyPhrases: [['a_n \\le c_n \\le b_n', 'a_n <= c_n <= b_n'], ['same limit', 'b_n \\to a', 'b_n -> a']], source: 'Thm 4.12' },
  ],
  formulas: [
    { title: 'Important limits', latex: r`\sqrt[n]{n} \to 1,\quad \sqrt[n]{c} \to 1,\quad \left(1 + \tfrac{x}{n}\right)^n \to e^x` },
    { title: 'Geometric', latex: r`x^n \to 0 \text{ for } |x| < 1` },
  ],
};
