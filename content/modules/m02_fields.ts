import type { Module } from '../types';

const r = String.raw;

export const fields: Module = {
  id: 'fields',
  number: 2,
  title: 'Structures, fields, functions',
  short: 'Fields & maps',
  lecture: 'Ch. 0 Recap (Def 0.1 to 0.13)',
  summary: r`Before we can talk about limits we need to know what we are allowed to do with numbers. A **field** is a set where you can add, subtract, multiply and divide (except by 0) with the usual rules. Plus: injective, surjective, bijective maps and the complex numbers. Bonus test problem 1 was a field proof.`,
  topics: [
    {
      id: 'groups-fields',
      title: 'Groups and fields',
      pages: [
        { kind: 'analogy', title: 'A board game with rules', body: r`An algebraic structure is a board game: a set of pieces and a move that combines two pieces into one. A **group** is a game where you can always undo a move (inverse), there is a "do nothing" piece (identity) and it does not matter how you bracket several moves (associative).

A **field** is two such games played on the same board, $+$ and $\cdot$, that cooperate through the distributive law.` },
        { kind: 'formal', title: 'Definitions 0.3 and 0.6', body: r`A **group** $(G, *)$: associative, there is an identity $e$ with $a * e = a$, every $a$ has an inverse $a^{-1}$ with $a * a^{-1} = e$. **Abelian** if also commutative.

A **field** $(F, +, \cdot)$:
1. $(F, +)$ is an Abelian group (identity 0),
2. $(F \setminus \{0\}, \cdot)$ is an Abelian group (identity 1),
3. distributive: $a(b + c) = ab + ac$.

Examples: $\mathbb{Q}, \mathbb{R}, \mathbb{C}$ and $\mathbb{Z}/2\mathbb{Z}$. Not: $\mathbb{Z}$ (2 has no multiplicative inverse), $\mathbb{N}$.` },
        { kind: 'example', title: 'Bonus test 1, problem 1 (sketch)', body: r`Show the rational functions $R(X) = \{ f/g : f, g \in \mathbb{R}[X], g \ne 0 \}$ form a field. Associativity, commutativity and distributivity are inherited. You check:
- **closure:** $\frac{f}{g} + \frac{u}{v} = \frac{fv + ug}{gv}$, and $gv \ne 0$ because $\mathbb{R}[X]$ has no zero divisors,
- **neutral elements** $0 = \frac{0}{1}$ and $1 = \frac{1}{1}$,
- **inverses:** $-\frac{f}{g} = \frac{-f}{g}$, and for $\frac{f}{g} \ne 0$ (so $f \ne 0$): $\left(\frac{f}{g}\right)^{-1} = \frac{g}{f}$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Which one is a field?', challenge: {
          id: 'yt-field', type: 'choice', title: 'Field or not?',
          prompt: 'Which of these is a field with the usual operations?',
          options: ['$\\mathbb{Z}$', '$\\mathbb{N}_0$', '$\\mathbb{Q}$', '$\\{0, 1, 2, 3\\}$ with addition and multiplication mod 4'],
          correct: 2,
          explain: ['2 has no multiplicative inverse in $\\mathbb{Z}$.', 'No additive inverses.', 'Yes!', '$2 \\cdot 2 = 0$ mod 4, so 2 has no inverse (zero divisor).'],
          hints: ['Check inverses.', 'Which elements have a multiplicative inverse?', 'Look for zero divisors in the mod 4 case.'],
          solution: '$\\mathbb{Q}$. $\\mathbb{Z}$ lacks multiplicative inverses, $\\mathbb{N}_0$ lacks additive ones, and mod 4 has the zero divisor 2.',
          examTip: 'To disprove "field", name one axiom and one element that breaks it.',
        } },
      ],
    },
    {
      id: 'maps',
      title: 'Injective, surjective, bijective',
      pages: [
        { kind: 'analogy', title: 'Coats and hooks', body: r`$f: X \to Y$ hangs every coat ($x$) on a hook ($y$).
**Injective:** no two coats share a hook.
**Surjective:** every hook gets at least one coat.
**Bijective:** both, a perfect one to one matching. Then you can walk back from each hook to its coat: the inverse function.` },
        { kind: 'formal', title: 'Definition 0.5', body: r`$f$ injective $:\iff$ $\forall x_1, x_2 \in X: f(x_1) = f(x_2) \Rightarrow x_1 = x_2$.
$f$ surjective $:\iff$ $\forall y \in Y\ \exists x \in X: y = f(x)$.
$f$ bijective $:\iff$ injective and surjective.

Composition $(f \circ g)(x) = f(g(x))$. The bijections $S(X)$ of a set form a group under composition.` },
        { kind: 'example', title: 'Checking injectivity', body: r`$f: \mathbb{R} \to \mathbb{R}$, $f(x) = x^2$ is **not** injective: $f(-1) = f(1)$. It is not surjective either: $-1$ has no preimage.
$g: [0, \infty) \to [0, \infty)$, $g(x) = x^2$ is bijective, with inverse $\sqrt{y}$. Same formula, different domain and codomain: always say which sets you mean!` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Decide.', challenge: {
          id: 'yt-exp-inj', type: 'choice', title: 'exp',
          prompt: r`$\exp: \mathbb{R} \to \mathbb{R}$ is ...`,
          options: ['injective, not surjective', 'surjective, not injective', 'bijective', 'neither'],
          correct: 0,
          explain: ['Right: strictly increasing, but negative numbers are never hit.', 'It never takes negative values.', 'Not onto $\\mathbb{R}$.', 'It is injective (strictly increasing).'],
          hints: ['Is exp strictly monotone?', 'Which values does exp take?', 'Ex 9.12: exp(R) = (0, inf).'],
          solution: 'Injective (strictly increasing) but $\\exp(\\mathbb{R}) = (0, \\infty) \\ne \\mathbb{R}$. As a map $\\mathbb{R} \\to (0, \\infty)$ it is bijective with inverse ln.',
          examTip: 'Surjectivity depends on the codomain. Write it down.',
        } },
      ],
    },
    {
      id: 'complex',
      title: 'Complex numbers',
      pages: [
        { kind: 'analogy', title: 'Points that can multiply', body: r`A complex number is a point $(a, b)$ in the plane. Adding is moving like vectors. Multiplying is the clever part: lengths multiply and angles add. Multiplying by $i$ is a quarter turn.` },
        { kind: 'formal', title: 'Construction in the lecture', body: r`On $\mathbb{R} \times \mathbb{R}$: $(a_1, b_1) + (a_2, b_2) = (a_1 + a_2, b_1 + b_2)$ and
$$(a_1, b_1)(a_2, b_2) = (a_1 a_2 - b_1 b_2,\ a_1 b_2 + a_2 b_1).$$
$i = (0, 1)$, $z = a + ib$, $\operatorname{Re}(z) = a$, $\operatorname{Im}(z) = b$, $\bar z = a - ib$, $z \bar z = a^2 + b^2$, $|z| = \sqrt{a^2 + b^2}$, inverse $z^{-1} = \frac{\bar z}{|z|^2}$. Polar form $z = |z|(\cos\varphi + i \sin\varphi)$.

$\mathbb{C}$ is a field but **not ordered** (Ex 1.3): $i^2 = -1 < 0$ would contradict $x^2 > 0$.` },
        { kind: 'example', title: 'Dividing', body: r`$\frac{1}{1 + i} = \frac{1 - i}{(1+i)(1-i)} = \frac{1 - i}{2}$. Multiply by the conjugate to make the denominator real.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Compute a modulus.', challenge: {
          id: 'yt-modulus', type: 'number', title: 'Modulus',
          prompt: r`Compute $|3 - 4i|$.`, answer: '5',
          hints: ['$|a + ib| = \\sqrt{a^2 + b^2}$.', '$9 + 16$.', '$\\sqrt{25}$.'],
          solution: r`$\sqrt{9 + 16} = 5$.`, examTip: 'Show the formula, then the numbers.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Name the three bullet points of the field definition, and the two definitions of injective and surjective with quantifiers.', answer: r`$(F,+)$ Abelian group, $(F \setminus \{0\}, \cdot)$ Abelian group, distributivity. Injective: $f(x_1) = f(x_2) \Rightarrow x_1 = x_2$. Surjective: $\forall y\ \exists x: f(x) = y$.` },
  stuck: {
    visual: 'Draw two blobs X and Y with arrows from X to Y. Injective: no two arrows end at the same point. Surjective: every point of Y has an arrow arriving.',
    algebraic: r`To prove injective: take $f(x_1) = f(x_2)$, compute, end with $x_1 = x_2$. To prove surjective: take any $y$, solve $f(x) = y$ for $x$ and check $x \in X$.`,
  },
  challenges: [
    {
      id: 'zero-divisor', type: 'choice', title: 'Why no zero divisors matter', exam: true,
      prompt: r`In the field proof for $R(X)$ (Bonus test P1), why is $\frac{f}{g} \cdot \frac{u}{v} = \frac{fu}{gv}$ again in $R(X)$?`,
      options: ['Because $fu \\ne 0$', 'Because $gv \\ne 0$, since $\\mathbb{R}[X]$ has no zero divisors', 'Because multiplication is commutative', 'Because $R(X)$ is ordered'],
      correct: 1,
      hints: ['What does an element of R(X) need?', 'The denominator must be non zero.', 'Product of two non zero polynomials.'],
      solution: 'Elements of $R(X)$ need a non zero denominator. $g \\ne 0$ and $v \\ne 0$ give $gv \\ne 0$ because $\\mathbb{R}[X]$ has no zero divisors.',
      examTip: 'For closure, always check the condition in the set definition (here: denominator not 0).',
    },
    {
      id: 'smallest-field', type: 'number', title: 'Smallest field', exam: true,
      prompt: 'How many elements does the smallest field have (Sheet 1 T1.1)?', answer: '2',
      hints: ['A field needs 0 and 1.', 'Are 0 and 1 allowed to be equal?', 'No, $0 \\ne 1$; $\\mathbb{Z}/2\\mathbb{Z}$ works.'],
      solution: 'Two: $0 \\ne 1$ are needed, and $\\{0, 1\\}$ with arithmetic mod 2 is a field.',
      examTip: 'Argue both: at least two (0 and 1 differ) and two suffice (give the example).',
    },
    {
      id: 'mean-op', type: 'choice', title: 'Associative?',
      prompt: r`The operation $x A y = \frac{x + y}{2}$ on $\mathbb{R}$ (Ex 0.2) is ...`,
      options: ['associative and commutative', 'commutative but not associative', 'associative but not commutative', 'neither'],
      correct: 1,
      hints: ['Swap x and y.', 'Compute (1 A 2) A 3 and 1 A (2 A 3).', '2.25 vs 1.75.'],
      solution: 'Commutative, but $(1 A 2) A 3 = 2.25 \\ne 1.75 = 1 A (2 A 3)$.',
      examTip: 'One numeric counterexample is a full proof of "not associative".',
    },
    {
      id: 'complex-mult', type: 'choice', title: 'Multiply',
      prompt: r`$(1 + 2i)(3 - i) = $`,
      options: ['$5 + 5i$', '$3 - 2i$', '$1 + 5i$', '$5 - 5i$'], correct: 0,
      hints: ['Use $(a_1 a_2 - b_1 b_2) + i(a_1 b_2 + a_2 b_1)$.', 'Real part: $3 - (2)(-1)$.', 'Imaginary: $-1 + 6$.'],
      solution: '$3 - i + 6i - 2i^2 = 3 + 5i + 2 = 5 + 5i$.', examTip: 'Write $i^2 = -1$ explicitly.',
    },
    {
      id: 'bijective-inverse', type: 'truefalse', title: 'Inverse', isTrue: true,
      prompt: 'True or false: a map $f: X \\to Y$ has an inverse map $f^{-1}: Y \\to X$ if and only if $f$ is bijective.',
      explanation: 'Injective makes the way back unique, surjective makes it defined everywhere.',
      hints: ['What could go wrong without injectivity?', 'And without surjectivity?', 'Both are needed.'],
      solution: 'True.', examTip: 'Use this when a task says "show f is invertible".',
    },
    {
      id: 'injective-proof', type: 'text', title: 'Prove injectivity',
      prompt: r`Show that $f: \mathbb{R} \to \mathbb{R}$, $f(x) = 3x - 7$ is injective. Write the proof in two or three sentences.`,
      keyPhrases: [['f(x_1) = f(x_2)', 'f(x1) = f(x2)', 'f(x1)=f(x2)'], ['3x_1', '3x1'], ['x_1 = x_2', 'x1 = x2', 'x1=x2']],
      model: r`Let $x_1, x_2 \in \mathbb{R}$ with $f(x_1) = f(x_2)$. Then $3x_1 - 7 = 3x_2 - 7$, so $3x_1 = 3x_2$ and $x_1 = x_2$.`,
      hints: ['Start with two inputs with the same output.', 'Write out $3x_1 - 7 = 3x_2 - 7$.', 'Conclude $x_1 = x_2$.'],
      solution: r`Let $f(x_1) = f(x_2)$. Then $3x_1 - 7 = 3x_2 - 7 \Rightarrow x_1 = x_2$.`,
      examTip: 'Start every injectivity proof with "Let $x_1, x_2$ with $f(x_1) = f(x_2)$".',
    },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-field', kind: 'definition', name: 'Field (Def 0.6)', statement: r`$(F, +, \cdot)$ is a field if $(F, +)$ is an Abelian group, $(F \setminus \{0\}, \cdot)$ is an Abelian group and $a(b+c) = ab + ac$, $(a+b)c = ac + bc$.`, keyPhrases: [['abelian group'], ['F \\setminus \\{0\\}', 'without 0', 'F\\{0}'], ['distributive', 'a(b+c)']], source: 'Def 0.6' },
    { id: 'fc-group', kind: 'definition', name: 'Group (Def 0.3)', statement: r`A monoid $(G, *)$ (associative with identity $e$) in which every $a$ has an inverse $a^{-1}$ with $a * a^{-1} = e$.`, keyPhrases: [['associative'], ['identity', 'neutral'], ['inverse']], source: 'Def 0.3' },
    { id: 'fc-injective', kind: 'definition', name: 'Injective / surjective (Def 0.5)', statement: r`Injective: $f(x_1) = f(x_2) \Rightarrow x_1 = x_2$. Surjective: $\forall y \in Y\ \exists x \in X: y = f(x)$. Bijective: both.`, keyPhrases: [['f(x_1) = f(x_2)', 'f(x1) = f(x2)'], ['\\forall y', 'for all y'], ['\\exists x', 'exists x']], source: 'Def 0.5' },
  ],
  formulas: [
    { title: 'Complex product', latex: r`(a_1 + i b_1)(a_2 + i b_2) = (a_1a_2 - b_1b_2) + i(a_1b_2 + a_2b_1)` },
    { title: 'Complex inverse', latex: r`z^{-1} = \frac{\bar z}{|z|^2} = \frac{a - ib}{a^2 + b^2}` },
  ],
};
