import type { Module } from '../types';

const r = String.raw;

export const language: Module = {
  id: 'language',
  number: 1,
  title: 'Language of math',
  short: 'Logic & proofs',
  lecture: 'Toolbox, induction (24/25 ch. 4)',
  summary: r`Analysis is a language before it is a calculation. Here you learn to read and write it: quantifiers ($\forall$, $\exists$), how to negate them, the proof styles your lecture uses (direct, contrapositive, contradiction, induction), sum notation and the toolbox inequalities like **Bernoulli**.`,
  topics: [
    {
      id: 'quantifiers',
      title: 'Quantifiers and negation',
      pages: [
        { kind: 'analogy', title: 'The bouncer and the guest list', body: r`"For all" ($\forall$) is a bouncer who checks **every** guest. "There exists" ($\exists$) is a party that needs **just one** person who brought cake.

To prove "every guest has a ticket" you must check everyone. To destroy it, you only need **one** guest without a ticket. That one guest is a **counterexample**. Negation swaps the roles: the bouncer becomes the party and vice versa.` },
        { kind: 'formal', title: 'The rules', body: r`$$\neg(\forall x: A(x)) \iff \exists x: \neg A(x)$$
$$\neg(\exists x: A(x)) \iff \forall x: \neg A(x)$$
To negate a long statement, walk from left to right: flip every $\forall \leftrightarrow \exists$ and negate the part at the end. Inequalities flip like this: $<$ becomes $\ge$, $\le$ becomes $>$.

**Implication.** $A \Rightarrow B$ is false only when $A$ is true and $B$ is false. Its negation is $A \wedge \neg B$. The **contrapositive** $\neg B \Rightarrow \neg A$ says exactly the same thing. The converse $B \Rightarrow A$ does **not**.` },
        { kind: 'example', title: 'Negating the limit definition', body: r`Definition 4.5: $a_n \to a$ means
$$\forall \varepsilon > 0\ \exists n_0 \in \mathbb{N}\ \forall n \ge n_0: |a_n - a| < \varepsilon.$$
Negation, step by step:
$$\exists \varepsilon > 0\ \forall n_0 \in \mathbb{N}\ \exists n \ge n_0: |a_n - a| \ge \varepsilon.$$
In words: there is a fixed tolerance that the sequence breaks again and again, no matter how far out you go. That is exactly how the lecture shows $(-1)^n$ diverges (Ex 4.8 d, with $\varepsilon = \frac{1}{2}$).` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Negate the statement. Pick the right option.', challenge: {
          id: 'yt-negate-bounded', type: 'choice', title: 'Negate boundedness',
          prompt: r`$(a_n)$ is bounded: $\exists K > 0\ \forall n \in \mathbb{N}: |a_n| \le K$. Which is the negation?`,
          options: [r`$\forall K > 0\ \exists n \in \mathbb{N}: |a_n| > K$`, r`$\exists K > 0\ \forall n: |a_n| > K$`, r`$\forall K > 0\ \forall n: |a_n| > K$`, r`$\forall K > 0\ \exists n: |a_n| \ge K$`],
          correct: 0,
          explain: ['Flip both quantifiers and negate the inequality: $\\le$ becomes $>$.', 'You must flip $\\exists K$ into $\\forall K$.', 'Only the first quantifier flips to $\\forall$; $\\forall n$ becomes $\\exists n$.', 'The negation of $\\le$ is $>$, not $\\ge$.'],
          hints: ['Flip every quantifier from left to right.', 'Exists K becomes for all K, for all n becomes exists n.', 'Then negate $|a_n| \\le K$.'],
          solution: r`$\forall K > 0\ \exists n \in \mathbb{N}: |a_n| > K$. "Unbounded": whatever bound you propose, some term beats it.`,
          examTip: 'Write the negation symbol by symbol. Examiners check every quantifier.',
        } },
      ],
    },
    {
      id: 'proof-methods',
      title: 'Proof methods',
      pages: [
        { kind: 'analogy', title: 'Four ways into a locked room', body: r`**Direct:** walk through the door (assume $A$, compute until you reach $B$).
**Contrapositive:** prove that leaving the room means you were never inside ($\neg B \Rightarrow \neg A$).
**Contradiction:** pretend the room is empty, then find a footprint inside. Impossible, so someone is there.
**Induction:** a row of dominoes. Knock over the first one, and show each one knocks over the next.` },
        { kind: 'formal', title: 'Induction (Thm 4.4, 24/25)', body: r`Let $A(n)$ be a statement for every $n \in \mathbb{N}$. If
1. **base case:** $A(1)$ is true, and
2. **induction step:** for every $n$: $A(n) \Rightarrow A(n+1)$,

then $A(n)$ holds for all $n \in \mathbb{N}$. Behind it: the set $\{n : A(n)\}$ is inductive and contained in $\mathbb{N}$, so it equals $\mathbb{N}$ (Thm 4.3, 24/25).

**Contradiction** template: "Assume (negation of the claim). Then ... which contradicts ... Hence the claim holds."` },
        { kind: 'example', title: 'Gauss with induction', body: r`Claim: $\sum_{k=1}^{n} k = \frac{n(n+1)}{2}$.

**Base** $n = 1$: left $= 1$, right $= \frac{1 \cdot 2}{2} = 1$. Good.
**Step** $n \to n+1$: assume it holds for $n$. Then
$$\sum_{k=1}^{n+1} k = \frac{n(n+1)}{2} + (n+1) = \frac{(n+1)(n+2)}{2},$$
which is the claim for $n+1$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Find a closed formula, the checker tests it for many n.', challenge: {
          id: 'yt-sum-odd', type: 'expr', title: 'Sum of odd numbers', integerVars: ['n'], vars: ['n'],
          prompt: r`Compute a closed formula for $\sum_{k=1}^{n} (2k - 1)$ in terms of $n$.`,
          answer: 'n^2',
          hints: ['Write out the first few: 1, 1 + 3, 1 + 3 + 5.', 'You get 1, 4, 9, 16 ...', 'It is a perfect square.'],
          solution: r`$\sum_{k=1}^n (2k-1) = 2 \cdot \frac{n(n+1)}{2} - n = n^2$. Prove it by induction: $n^2 + (2(n+1) - 1) = (n+1)^2$.`,
          examTip: 'Always do base case AND step, and say clearly where you use the induction hypothesis.',
        } },
      ],
    },
    {
      id: 'toolbox',
      title: 'Sums, binomial theorem, Bernoulli',
      pages: [
        { kind: 'analogy', title: 'Shorthand for "and so on"', body: r`$\sum$ is a loop: $\sum_{k=1}^{n} a_k$ means "start at $k=1$, add $a_k$, increase $k$, stop after $n$". $\prod$ does the same with multiplication.

Bernoulli is the "compound interest is at least simple interest" inequality: growing by $x$ per step for $n$ steps gives at least $1 + nx$.` },
        { kind: 'formal', title: 'Toolbox (lecture)', body: r`**Binomial coefficients:** $\binom{n}{k} = \frac{n!}{k!(n-k)!}$ and $\binom{n}{k} + \binom{n}{k-1} = \binom{n+1}{k}$.

**Binomial theorem:** $(a+b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^k$.

**Bernoulli's inequality:** for $x \ge -1$ and $n \in \mathbb{N}$:
$$(1+x)^n \ge 1 + nx.$$

**Geometric sum:** $\sum_{k=0}^{n} x^k = \frac{1 - x^{n+1}}{1 - x}$ for $x \ne 1$ (Ex 4.32).` },
        { kind: 'example', title: 'Bernoulli in action (Sheet 2 T2.3 a)', body: r`Show $(1 + \frac{1}{n^2})^n \to 1$. Upper bound with $1 + t \le e^t$ or a squeeze, lower bound with Bernoulli:
$$\left(1 + \frac{1}{n^2}\right)^n \ge 1 + n \cdot \frac{1}{n^2} = 1 + \frac{1}{n} \ge 1.$$
For the upper bound, Bernoulli with $x = -\frac{1}{n^2}$ gives $(1 - \frac{1}{n^2})^n \ge 1 - \frac{1}{n}$. Since $(1 + \frac{1}{n^2})(1 - \frac{1}{n^2}) \le 1$,
$$\left(1 + \frac{1}{n^2}\right)^n \le \left(1 - \frac{1}{n^2}\right)^{-n} \le \frac{1}{1 - \frac{1}{n}} = \frac{n}{n-1}.$$
Both bounds go to 1, so the squeeze theorem (Thm 4.12 iv) gives the limit 1.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Use the binomial theorem.', challenge: {
          id: 'yt-binom', type: 'number', title: 'A binomial coefficient',
          prompt: r`What is the coefficient of $x^3$ in $(1 + x)^7$?`,
          answer: '35',
          hints: ['Binomial theorem with a = 1, b = x.', 'The coefficient of $x^k$ is $\\binom{7}{k}$.', '$\\binom{7}{3} = \\frac{7 \\cdot 6 \\cdot 5}{3!}$.'],
          solution: r`$\binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{6} = 35$.`,
          examTip: 'Write the general term $\\binom{n}{k} a^{n-k} b^k$ first, then plug in.',
        } },
      ],
    },
  ],
  remember: {
    prompt: 'Without looking: how do you negate "for all epsilon there exists N such that for all n >= N the statement holds"? And what are the two parts of every induction proof?',
    answer: r`Negation: $\exists \varepsilon\ \forall N\ \exists n \ge N$ with the statement false. Induction: base case and induction step (where you use the hypothesis).`,
  },
  stuck: {
    visual: 'Imagine the quantifiers as a game between you and an opponent. "For all" moves belong to the opponent (they pick anything), "exists" moves are yours (you pick something clever). Negating the statement swaps who moves when.',
    algebraic: r`Negation rules: $\neg \forall = \exists \neg$, $\neg \exists = \forall \neg$, $\neg(A \Rightarrow B) = A \wedge \neg B$, $\neg(A \wedge B) = \neg A \vee \neg B$. Apply them from the outside in.`,
  },
  challenges: [
    {
      id: 'negate-cauchy', type: 'choice', title: 'Negate Cauchy', exam: true,
      prompt: r`$(a_n)$ is Cauchy: $\forall \varepsilon > 0\ \exists N\ \forall k, m \ge N: |a_k - a_m| < \varepsilon$. Which is "not Cauchy"?`,
      options: [r`$\exists \varepsilon > 0\ \forall N\ \exists k, m \ge N: |a_k - a_m| \ge \varepsilon$`, r`$\forall \varepsilon > 0\ \exists N\ \exists k, m \ge N: |a_k - a_m| \ge \varepsilon$`, r`$\exists \varepsilon > 0\ \exists N\ \forall k, m \ge N: |a_k - a_m| \ge \varepsilon$`],
      correct: 0,
      hints: ['Three quantifiers, three flips.', 'For all eps becomes exists eps; exists N becomes for all N.', 'For all k, m becomes exists k, m and < becomes >=.'],
      solution: r`$\exists \varepsilon > 0\ \forall N\ \exists k, m \ge N: |a_k - a_m| \ge \varepsilon$.`,
      examTip: 'Keep the order of the quantifiers. Only the type flips.',
    },
    {
      id: 'contrapositive', type: 'choice', title: 'Contrapositive',
      prompt: r`What is the contrapositive of "if $\sum a_n$ converges, then $a_n \to 0$" (Thm 5.5)?`,
      options: ['If $a_n \\to 0$, then $\\sum a_n$ converges.', 'If $a_n \\not\\to 0$, then $\\sum a_n$ diverges.', 'If $\\sum a_n$ diverges, then $a_n \\not\\to 0$.'],
      correct: 1,
      explain: ['That is the converse, and it is false (harmonic series).', 'Exactly. This is the term test you use to prove divergence.', 'That is the inverse, which is false too.'],
      hints: ['Contrapositive: not B implies not A.', 'Here A = "series converges", B = "terms go to 0".', 'Negate both and swap.'],
      solution: 'If $a_n \\not\\to 0$, then $\\sum a_n$ diverges. Same truth value as the original.',
      examTip: 'In a "prove or disprove" question, a converse is a classic trap.',
    },
    {
      id: 'implication-truth', type: 'truefalse', title: 'False premise', isTrue: true,
      prompt: r`True or false: "If $1 = 2$, then every sequence converges."`,
      explanation: 'An implication with a false premise is always true.',
      hints: ['When is $A \\Rightarrow B$ false?', 'Only when A is true and B is false.', 'Is "1 = 2" true?'],
      solution: 'True: an implication is only false if the premise is true and the conclusion false.',
      examTip: 'You rarely need this in proofs, but it explains why "vacuous" cases are fine.',
    },
    {
      id: 'sum-squares', type: 'expr', title: 'Sum formula', vars: ['n'], integerVars: ['n'], exam: true,
      prompt: r`Find a closed formula for $\sum_{k=1}^{n} k(k+1)$.`,
      answer: 'n*(n+1)*(n+2)/3',
      hints: ['Compute the first values: 2, 8, 20, 40.', 'Try a cubic polynomial in n.', 'Compare with $\\frac{n(n+1)(n+2)}{3}$.'],
      solution: r`$\sum k(k+1) = \sum k^2 + \sum k = \frac{n(n+1)(2n+1)}{6} + \frac{n(n+1)}{2} = \frac{n(n+1)(n+2)}{3}$. Prove it by induction.`,
      examTip: 'Guess with small n, then prove by induction.',
    },
    {
      id: 'telescoping-sum', type: 'expr', title: 'Telescoping', vars: ['n'], integerVars: ['n'],
      prompt: r`Compute $\sum_{k=1}^{n} \frac{1}{k(k+1)}$ in closed form.`,
      answer: '1 - 1/(n+1)',
      hints: ['Split the fraction: $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$.', 'Write out the sum: almost everything cancels.', 'Only the first and the last term survive.'],
      solution: r`$\sum_{k=1}^n \left(\frac1k - \frac1{k+1}\right) = 1 - \frac{1}{n+1}$ (Def 5.3, the series has value 1).`,
      examTip: 'Show the partial fraction split explicitly, then write "telescoping".',
    },
    {
      id: 'bernoulli-use', type: 'choice', title: 'When does Bernoulli apply?',
      prompt: r`For which $x$ does the lecture's Bernoulli inequality $(1+x)^n \ge 1 + nx$ hold for all $n \in \mathbb{N}$?`,
      options: ['$x \\ge 0$ only', '$x \\ge -1$', 'all $x \\in \\mathbb{R}$', '$|x| < 1$'],
      correct: 1,
      explain: ['It holds more generally.', 'Right: the step uses $1 + x \\ge 0$.', 'False: for $x = -4$, $n = 3$ we get $(-3)^3 = -27 < 1 - 12 = -11$.', 'Too narrow.'],
      hints: ['Look at the induction step.', 'You multiply by $1 + x$.', 'That needs $1 + x \\ge 0$.'],
      solution: 'For $x \\ge -1$: the induction step multiplies the inequality by $1 + x \\ge 0$, which keeps its direction.',
      examTip: 'State the hypothesis $x \\ge -1$ whenever you use Bernoulli.',
    },
    { id: 'bernoulli-proof', type: 'proof', proofId: 'bernoulli', title: 'Prove Bernoulli', prompt: 'Rebuild the induction proof of Bernoulli\'s inequality.', hints: ['Base case n = 1.', 'Multiply the hypothesis by 1 + x.', 'Drop the non-negative term $nx^2$.'], solution: 'See the proof builder.', examTip: 'Name the base case and the step explicitly.', exam: true, points: 4 },
  ],
  proofs: [
    {
      id: 'bernoulli', moduleId: 'language', title: 'Bernoulli\'s inequality', source: 'Toolbox f) of the lecture',
      statement: r`For $x \ge -1$ and all $n \in \mathbb{N}$: $(1+x)^n \ge 1 + nx$.`,
      idea: 'Induction: multiply the hypothesis by the non-negative number 1 + x and throw away a square.',
      steps: [
        { id: 's1', text: r`**Base case** $n = 1$: $(1+x)^1 = 1 + x \ge 1 + 1 \cdot x$. True.`, justification: 'j-base' },
        { id: 's2', text: r`**Hypothesis:** assume $(1+x)^n \ge 1 + nx$ holds for some $n \in \mathbb{N}$.`, justification: 'j-hyp' },
        { id: 's3', text: r`**Step:** since $1 + x \ge [[b1]]$, multiplying the hypothesis by $1+x$ keeps the direction: $(1+x)^{n+1} = (1+x)(1+x)^n \ge (1+x)(1+nx)$.`, justification: 'j-mult' },
        { id: 's4', text: r`Expand: $(1+x)(1+nx) = 1 + (n+1)x + [[b2]]$.`, justification: 'j-alg' },
        { id: 's5', text: r`Since $nx^2 \ge 0$ we get $(1+x)^{n+1} \ge 1 + (n+1)x$, the claim for $n+1$.`, justification: 'j-drop' },
        { id: 's6', text: r`By induction (Thm 4.4, 24/25) the inequality holds for all $n \in \mathbb{N}$.`, justification: 'j-ind' },
      ],
      blanks: [
        { id: 'b1', accepted: ['0'], kind: 'math', placeholder: '?' },
        { id: 'b2', accepted: ['n*x^2', 'nx^2'], kind: 'math', placeholder: '?' },
      ],
      justifications: [
        { id: 'j-base', label: 'Check the smallest n' },
        { id: 'j-hyp', label: 'Induction hypothesis' },
        { id: 'j-mult', label: 'Multiplying by a non-negative number keeps the inequality (1.7.6)' },
        { id: 'j-alg', label: 'Algebra (distributivity)' },
        { id: 'j-drop', label: 'Dropping a non-negative term' },
        { id: 'j-ind', label: 'Principle of induction' },
        { id: 'j-tri', label: 'Triangle inequality' },
      ],
      examTemplate: r`**Base case** ($n = 1$): ... **Induction hypothesis:** assume $A(n)$ holds for some $n$. **Induction step** ($n \to n+1$): ... (use the hypothesis here, say where) ... $= A(n+1)$. **By induction**, $A(n)$ holds for all $n \in \mathbb{N}$.`,
      keyPhrases: [['base case', 'n = 1', 'n=1'], ['hypothesis', 'assume'], ['1 + x', '1+x'], ['nx^2', 'n x^2'], ['induction']],
    },
  ],
  flashcards: [
    { id: 'fc-induction', kind: 'theorem', name: 'Proof by induction (Thm 4.4, 24/25)', statement: r`If $A(1)$ is true and $A(n) \Rightarrow A(n+1)$ for all $n \in \mathbb{N}$, then $A(n)$ is true for all $n \in \mathbb{N}$.`, hypotheses: ['base case A(1)', 'step for every n'], keyPhrases: [['A(1)', 'base'], ['A(n+1)'], ['for all n', 'all n']], source: '24/25 ch. 4' },
    { id: 'fc-bernoulli', kind: 'theorem', name: 'Bernoulli\'s inequality', statement: r`For $x \ge -1$ and $n \in \mathbb{N}$: $(1+x)^n \ge 1 + nx$.`, hypotheses: ['x >= -1'], keyPhrases: [['x \\ge -1', 'x >= -1'], ['(1+x)^n'], ['1 + nx', '1+nx']], source: 'Toolbox f)' },
    { id: 'fc-binomial', kind: 'theorem', name: 'Binomial theorem', statement: r`$(a+b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^k$ for $a, b \in \mathbb{R}$, $n \in \mathbb{N}_0$.`, keyPhrases: [['\\binom', 'n choose k', 'binom'], ['a^{n-k}', 'a^(n-k)'], ['b^k']], source: 'Toolbox e)' },
    { id: 'fc-negation', kind: 'definition', name: 'Negating quantifiers', statement: r`$\neg(\forall x: A(x)) \iff \exists x: \neg A(x)$ and $\neg(\exists x: A(x)) \iff \forall x: \neg A(x)$.`, keyPhrases: [['exists'], ['for all', 'forall']], source: 'logic' },
  ],
  formulas: [
    { title: 'Gauss', latex: r`\sum_{k=1}^{n} k = \frac{n(n+1)}{2}` },
    { title: 'Geometric sum', latex: r`\sum_{k=0}^{n} x^k = \frac{1 - x^{n+1}}{1-x},\ x \ne 1` },
    { title: 'Binomial theorem', latex: r`(a+b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^k` },
    { title: 'Bernoulli', latex: r`(1+x)^n \ge 1 + nx,\ x \ge -1` },
    { title: 'Pascal', latex: r`\binom{n}{k} + \binom{n}{k-1} = \binom{n+1}{k}` },
  ],
};
