import type { Module } from '../types';

const r = String.raw;

export const series: Module = {
  id: 'series',
  number: 7,
  title: 'Series and convergence tests',
  short: 'Series',
  lecture: 'Ch. 5 Series',
  summary: r`A series $\sum a_k$ is the sequence of partial sums $s_n = a_1 + \dots + a_n$. The question is always: do the partial sums settle down? You get a toolbox of tests (term test, comparison, ratio, root, Leibniz) and a map for choosing the right one. Exam answers have three parts: **verdict, test, and the computed limit or reason**.`,
  topics: [
    {
      id: 'partial-sums',
      title: 'Partial sums, geometric, harmonic',
      pages: [
        { kind: 'analogy', title: 'Walking towards a wall', body: r`Walk half the way to a wall, then half the rest, then half again: $\frac12 + \frac14 + \frac18 + \dots$. You take infinitely many steps but never pass the wall: the sum is 1. Steps of $1, \frac12, \frac13, \dots$ also shrink to 0, but surprisingly you walk forever: the harmonic series diverges.`, widget: { name: 'partialSums', params: { a: '1/2^k' } } },
        { kind: 'formal', title: 'Def 5.1, 5.2 to 5.4', body: r`$\sum_{k=1}^\infty a_k$ **converges** if $s_n = \sum_{k=1}^n a_k$ converges; the limit is the value of the series.
- **Geometric** (5.4): $\sum_{k=0}^\infty q^k = \frac{1}{1 - q}$ for $|q| < 1$, divergent for $|q| \ge 1$.
- **Harmonic** (5.2): $\sum \frac1k = \infty$ (group terms: $\frac13 + \frac14 \ge \frac12$, $\frac15 + \dots + \frac18 \ge \frac12$, ...).
- **Telescoping** (5.3): $\sum \frac{1}{k(k+1)} = \sum \left(\frac1k - \frac{1}{k+1}\right) = 1$.
- $\sum \frac{1}{k^s}$ converges iff $s > 1$.` },
        { kind: 'example', title: 'A geometric sum', body: r`$$\sum_{k=1}^\infty \frac{2}{3^k} = \frac23 \sum_{k=0}^\infty \left(\frac13\right)^k = \frac23 \cdot \frac{1}{1 - \frac13} = 1.$$
Watch the starting index: $\sum_{k=0}$ starts with $q^0 = 1$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Sum it.', challenge: {
          id: 'yt-geo-sum', type: 'number', title: 'Geometric value',
          prompt: r`$\sum_{k=0}^\infty \left(-\frac12\right)^k = ?$`, answer: '2/3',
          hints: ['$q = -\\frac12$.', '$\\frac{1}{1 - q}$.', '$\\frac{1}{3/2}$.'],
          solution: '$\\frac{1}{1 + 1/2} = \\frac23$.', examTip: 'State $|q| < 1$ before using the formula.',
        } },
      ],
    },
    {
      id: 'tests',
      title: 'The convergence tests',
      pages: [
        { kind: 'analogy', title: 'A detective toolbox', body: r`Each test is a detective with a speciality. The **term test** catches obvious criminals: terms not going to 0. **Comparison** compares with a known suspect. **Ratio** and **root** love factorials and powers. **Leibniz** handles alternating signs. If ratio gives 1, that detective shrugs: try another.` },
        { kind: 'formal', title: 'Thm 5.5 to 5.18', body: r`- **Thm 5.5 term test**: $\sum a_k$ converges $\Rightarrow a_k \to 0$. (Contrapositive: $a_k \not\to 0 \Rightarrow$ divergent.)
- **Thm 5.6 Leibniz**: $(a_k)$ decreasing, $a_k \to 0$ $\Rightarrow \sum (-1)^k a_k$ converges.
- **Thm 5.10**: absolutely convergent $\Rightarrow$ convergent.
- **Thm 5.11 comparison**: $|a_k| \le b_k$, $\sum b_k$ converges $\Rightarrow \sum a_k$ converges absolutely. $0 \le b_k \le a_k$ and $\sum b_k = \infty$ $\Rightarrow \sum a_k = \infty$.
- **Thm 5.15 root**: $\limsup \sqrt[k]{|a_k|} < 1$ converges absolutely, $> 1$ diverges.
- **Thm 5.17 / Cor 5.18 ratio**: $\lim \left|\frac{a_{k+1}}{a_k}\right| < 1$ converges absolutely, $> 1$ diverges. $= 1$: no information (Ex 5.16).` },
        { kind: 'example', title: 'Three-part answer', body: r`$\sum \frac{k^2}{2^k}$. **Test:** ratio. $\left|\frac{a_{k+1}}{a_k}\right| = \frac{(k+1)^2}{2k^2} \to \frac12$. **Verdict:** $\frac12 < 1$, so it converges absolutely (Cor 5.18).

$\sum \frac{1}{\sqrt k}$: ratio $\to 1$ (useless). **Comparison:** $\frac{1}{\sqrt k} \ge \frac1k$ and $\sum \frac1k = \infty$, so divergent.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Three parts.', challenge: {
          id: 'yt-ratio', type: 'series', title: 'Factorial series',
          prompt: r`Decide $\sum_{k=1}^\infty \frac{3^k}{k!}$. Give verdict, test and the limit of the test quantity.`,
          key: { verdict: 'convergent', absolutely: true, tests: ['ratio', 'root'], reason: 'Ratio: 3/(k+1) -> 0 < 1.', testValue: '0' }, detailAnswer: '0', detailLabel: 'limit of the ratio',
          hints: ['Factorials scream ratio test.', '$\\frac{a_{k+1}}{a_k} = \\frac{3}{k+1}$.', 'That tends to 0.'],
          solution: 'Ratio: $\\frac{3}{k+1} \\to 0 < 1$, converges absolutely (its value is $e^3 - 1$).', examTip: 'Write the quotient, simplify, take the limit, compare with 1.',
        } },
      ],
    },
    {
      id: 'absolute',
      title: 'Absolute vs conditional, rearrangements',
      pages: [
        { kind: 'analogy', title: 'Fragile vs robust', body: r`An absolutely convergent series is robust: shuffle the terms however you like and the sum stays the same (Thm 5.21). A conditionally convergent one (converges, but not absolutely) is fragile: the positive and negative parts are both infinite, and clever reordering can reach any value (Riemann).` },
        { kind: 'formal', title: 'Def 5.8, Thm 5.21, Def 5.23', body: r`**Absolutely convergent**: $\sum |a_k|$ converges. **Conditionally**: converges but not absolutely, e.g. $\sum \frac{(-1)^{k+1}}{k} = \ln 2$.
**Thm 5.21** Absolutely convergent series can be rearranged without changing the value. **Ex 5.22** The alternating harmonic series has a rearrangement that diverges.
**Def 5.23 Cauchy product** $\left(\sum a_k\right)\left(\sum b_k\right) = \sum_n \sum_{k=0}^n a_k b_{n-k}$, valid if both converge absolutely.` },
        { kind: 'example', title: 'Classify', body: r`$\sum \frac{(-1)^k}{k^2}$: $\sum \frac{1}{k^2}$ converges, so **absolutely** convergent.
$\sum \frac{(-1)^k}{\sqrt k}$: Leibniz gives convergence, but $\sum \frac{1}{\sqrt k} = \infty$, so only **conditionally**.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Absolutely?', challenge: {
          id: 'yt-cond', type: 'choice', title: 'Classify',
          prompt: r`$\sum_{k=2}^\infty \frac{(-1)^k}{\ln k}$ is ...`,
          options: ['absolutely convergent', 'conditionally convergent', 'divergent'], correct: 1,
          hints: ['Leibniz: is $\\frac{1}{\\ln k}$ decreasing to 0?', 'Absolute: compare $\\frac{1}{\\ln k}$ with $\\frac1k$.', '$\\ln k < k$.'],
          solution: 'Leibniz gives convergence; $\\frac{1}{\\ln k} > \\frac1k$, so not absolutely.', examTip: 'Answer both questions: convergent? absolutely?',
        } },
      ],
    },
  ],
  remember: { prompt: 'Which tests can only prove divergence, which only convergence, and when are ratio and root useless?', answer: r`Term test only divergence. Leibniz only convergence. Ratio/root are inconclusive when the limit is 1 (e.g. all $\sum 1/k^s$).` },
  stuck: {
    visual: 'Open the partial sums widget: do the dots level off (converges) or keep climbing (diverges)? Then choose a test that proves what you see.',
    algebraic: r`Map: (1) $a_k \not\to 0$? Divergent. (2) Geometric / $1/k^s$ / telescoping? (3) Factorials or $c^k$: ratio. $k$-th powers: root. (4) Alternating: Leibniz. (5) Otherwise compare with $1/k^s$ or $q^k$.`,
  },
  challenges: [
    { id: 'ser-term', type: 'series', title: 'Term test', exam: true,
      prompt: r`Decide $\sum_{k=1}^\infty \frac{k}{2k + 1}$.`, key: { verdict: 'divergent', tests: ['term'], reason: 'a_k -> 1/2, not 0 (Thm 5.5).', testValue: '1/2' }, detailAnswer: '1/2', detailLabel: 'limit of the terms',
      hints: ['What do the terms tend to?', '$\\frac{k}{2k+1} \\to \\frac12$.', 'Thm 5.5.'], solution: 'Terms $\\to \\frac12 \\ne 0$: divergent by the term test.', examTip: 'Term test first: it is the cheapest check.' },
    { id: 'ser-pseries', type: 'series', title: 'p-series',
      prompt: r`Decide $\sum_{k=1}^\infty \frac{1}{k^{3/2}}$.`, key: { verdict: 'convergent', absolutely: true, tests: ['p-series', 'condensation', 'integral'], reason: 's = 3/2 > 1.' },
      hints: ['$\\sum 1/k^s$.', '$s = 3/2$.', 'Converges iff $s > 1$.'], solution: 'Converges since $\\frac32 > 1$.', examTip: 'Mention Cauchy condensation (Sheet 4 P4.1) as the reason.' },
    { id: 'ser-comp', type: 'series', title: 'Comparison', exam: true,
      prompt: r`Decide $\sum_{k=1}^\infty \frac{1}{k^2 + k + 1}$.`, key: { verdict: 'convergent', absolutely: true, tests: ['comparison', 'limit-comparison'], reason: '1/(k^2+k+1) <= 1/k^2 and sum 1/k^2 converges.' },
      hints: ['Drop the extra terms in the denominator.', '$\\frac{1}{k^2+k+1} \\le \\frac{1}{k^2}$.', 'Majorant $\\sum \\frac1{k^2}$.'], solution: 'Majorant $\\frac{1}{k^2}$: convergent (Thm 5.11).', examTip: 'Write the inequality explicitly and name the majorant.' },
    { id: 'ser-comp-div', type: 'series', title: 'Minorant',
      prompt: r`Decide $\sum_{k=2}^\infty \frac{1}{\ln k}$.`, key: { verdict: 'divergent', tests: ['comparison'], reason: '1/ln k >= 1/k and the harmonic series diverges.' },
      hints: ['Compare $\\ln k$ with $k$.', '$\\ln k \\le k$.', 'Harmonic minorant.'], solution: '$\\frac{1}{\\ln k} \\ge \\frac1k$: divergent minorant.', examTip: 'For divergence you need a lower bound by a divergent series.' },
    { id: 'ser-root', type: 'series', title: 'Root test', exam: true,
      prompt: r`Decide $\sum_{k=1}^\infty \left(\frac{k}{2k+1}\right)^k$. Give the root limit.`, key: { verdict: 'convergent', absolutely: true, tests: ['root'], reason: 'k-th root = k/(2k+1) -> 1/2 < 1.', testValue: '1/2' }, detailAnswer: '1/2', detailLabel: 'limit of the k-th root',
      hints: ['Power $k$: root test.', '$\\sqrt[k]{a_k} = \\frac{k}{2k+1}$.', '$\\to \\frac12$.'], solution: 'Root: $\\frac{k}{2k+1} \\to \\frac12 < 1$, absolutely convergent.', examTip: 'Write limsup in the statement, lim in the computation if it exists.' },
    { id: 'ser-ratio-fact', type: 'series', title: 'Ratio test', exam: true,
      prompt: r`Decide $\sum_{k=1}^\infty \frac{k!}{k^k}$. Give the ratio limit.`, key: { verdict: 'convergent', absolutely: true, tests: ['ratio', 'root', 'comparison'], reason: 'ratio = (k/(k+1))^k -> 1/e < 1.', testValue: '1/e' }, detailAnswer: '1/e', detailLabel: 'limit of the ratio',
      hints: ['$\\frac{a_{k+1}}{a_k} = \\frac{(k+1)! k^k}{(k+1)^{k+1} k!}$.', 'Simplifies to $\\left(\\frac{k}{k+1}\\right)^k$.', '$= \\frac{1}{(1 + 1/k)^k} \\to \\frac1e$.'],
      solution: 'Ratio $\\to \\frac1e < 1$: convergent.', examTip: 'Cancel $(k+1)! / k! = k + 1$ explicitly.' },
    { id: 'ser-leibniz', type: 'series', title: 'Leibniz', exam: true,
      prompt: r`Decide $\sum_{k=1}^\infty \frac{(-1)^k}{\sqrt k}$ (convergence, not absolute).`, key: { verdict: 'convergent', absolutely: false, tests: ['leibniz'], reason: '1/sqrt(k) decreases to 0.' },
      hints: ['Alternating.', 'Is $\\frac{1}{\\sqrt k}$ monotone decreasing with limit 0?', 'Leibniz.'], solution: 'Leibniz: converges (conditionally).', examTip: 'Check all three Leibniz hypotheses: alternating, monotone, null.' },
    { id: 'ser-tele', type: 'series', title: 'Telescoping value',
      prompt: r`Decide $\sum_{k=1}^\infty \frac{1}{k(k+2)}$ and give its value.`, key: { verdict: 'convergent', absolutely: true, tests: ['telescoping', 'comparison'], value: '3/4', reason: 'Partial fractions 1/2 (1/k - 1/(k+2)), sum = 1/2 (1 + 1/2).' }, detailAnswer: '3/4', detailLabel: 'value',
      hints: ['$\\frac{1}{k(k+2)} = \\frac12\\left(\\frac1k - \\frac{1}{k+2}\\right)$.', 'Two terms survive at the start.', '$\\frac12\\left(1 + \\frac12\\right)$.'], solution: 'Value $\\frac34$.', examTip: 'Write out $s_n$ and let $n \\to \\infty$.' },
    { id: 'ser-geo-div', type: 'series', title: 'Geometric with |q| > 1',
      prompt: r`Decide $\sum_{k=0}^\infty \frac{3^k}{2^{k+1}}$.`, key: { verdict: 'divergent', tests: ['geometric', 'term', 'ratio', 'root'], reason: 'q = 3/2 > 1, terms do not go to 0.' },
      hints: ['$q = \\frac32$.', '$|q| \\ge 1$.', 'Terms explode.'], solution: 'Divergent.', examTip: 'Name q.' },
    { id: 'term-test-tf', type: 'truefalse', title: 'Null sequence enough?', isTrue: false, statementId: 'null-series', exam: true,
      prompt: r`If $a_k \to 0$, then $\sum a_k$ converges.`, explanation: 'The harmonic series: 1/k -> 0 but the sum diverges.',
      hints: ['Think of $\\frac1k$.', 'Does the harmonic series converge?', 'No.'], solution: 'False: $\\sum \\frac1k$.', examTip: 'Thm 5.5 is one direction only.' },
    { id: 'abs-tf', type: 'truefalse', title: 'Converges => absolutely?', isTrue: false, statementId: 'series-abs',
      prompt: 'Every convergent series is absolutely convergent.', explanation: 'The alternating harmonic series converges but the harmonic series does not.',
      hints: ['Leibniz example.', '$\\sum \\frac{(-1)^k}{k}$.', 'Absolute values give the harmonic series.'], solution: 'False.', examTip: 'Thm 5.10 is the other direction.' },
    { id: 'harmonic-proof', type: 'proof', proofId: 'harmonic', title: 'Harmonic series diverges', exam: true, points: 3,
      prompt: r`Prove $\sum \frac1k = \infty$.`, hints: ['Look at $s_{2^m}$.', 'Each block of $2^{j-1}$ terms is at least $\\frac12$.', '$s_{2^m} \\ge 1 + \\frac m2$.'], solution: 'See the proof builder.', examTip: 'Block grouping.' },
    { id: 'term-proof', type: 'proof', proofId: 'term-test', title: 'Term test', exam: true, points: 2,
      prompt: 'Prove Thm 5.5.', hints: ['$a_n = s_n - s_{n-1}$.', 'Both converge to the same limit.', 'Limit rules.'], solution: 'See the proof builder.', examTip: 'One line: $a_n = s_n - s_{n-1} \\to s - s = 0$.' },
    { id: 'geo-proof', type: 'proof', proofId: 'geometric', title: 'Geometric series', exam: true, points: 3,
      prompt: r`Prove $\sum_{k=0}^\infty q^k = \frac{1}{1-q}$ for $|q| < 1$.`, hints: ['Compute $(1 - q)s_n$.', 'Telescopes to $1 - q^{n+1}$.', '$q^{n+1} \\to 0$.'], solution: 'See the proof builder.', examTip: 'Cite Ex 4.18 for $q^n \\to 0$.' },
  ],
  proofs: [
    {
      id: 'harmonic', moduleId: 'series', title: 'The harmonic series diverges', source: '5.2',
      statement: r`$\sum_{k=1}^\infty \frac1k$ diverges.`,
      idea: 'Group the terms in blocks of length 1, 2, 4, 8, ...; each block contributes at least 1/2.',
      steps: [
        { id: 's1', text: r`For $j \ge 1$ the block $\sum_{k = 2^{j-1}+1}^{2^j} \frac1k$ has $2^{j-1}$ terms, each $\ge \frac{1}{2^j}$.`, justification: 'jcount' },
        { id: 's2', text: r`So each block is $\ge 2^{j-1} \cdot \frac{1}{2^j} = [[b1]]$.`, justification: 'jcount' },
        { id: 's3', text: r`Hence $s_{2^m} \ge 1 + \frac{m}{2} \to \infty$.`, justification: 'jsum' },
        { id: 's4', text: r`The partial sums are unbounded, so the series diverges (Thm 4.9).`, justification: 'jbdd' },
      ],
      blanks: [{ id: 'b1', accepted: ['1/2', '0.5'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jcount', label: 'Estimate each term by the smallest one in the block' },
        { id: 'jsum', label: 'Adding the m blocks' },
        { id: 'jbdd', label: 'Convergent sequences are bounded (Thm 4.9)' },
      ],
      examTemplate: r`$s_{2^m} = 1 + \sum_{j=1}^m \sum_{k=2^{j-1}+1}^{2^j} \frac1k \ge 1 + \sum_{j=1}^m 2^{j-1} \frac{1}{2^j} = 1 + \frac m2$. Unbounded, so divergent.`,
      keyPhrases: [['2^{j-1}', '2^(j-1)'], ['1 + m/2', '1 + \\frac{m}{2}', '1+m/2'], ['unbounded', 'not bounded']],
    },
    {
      id: 'term-test', moduleId: 'series', title: 'Term test', source: 'Thm 5.5',
      statement: r`If $\sum a_k$ converges, then $a_k \to 0$.`,
      idea: 'Each term is the difference of two consecutive partial sums.',
      steps: [
        { id: 's1', text: r`Let $s_n \to s$. Then also $s_{n-1} \to s$.`, justification: 'jdef' },
        { id: 's2', text: r`$a_n = [[b1]]$ for $n \ge 2$.`, justification: 'jdiff' },
        { id: 's3', text: r`By the limit rules: $a_n \to s - s = 0$.`, justification: 'jrule' },
      ],
      blanks: [{ id: 'b1', accepted: ['s_n - s_{n-1}', 's_n-s_{n-1}', 's_n - s_(n-1)'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jdef', label: 'Def 5.1 (convergence of a series)' },
        { id: 'jdiff', label: 'Definition of partial sums' },
        { id: 'jrule', label: 'Thm 4.12 (ii) limit rules' },
      ],
      examTemplate: r`$a_n = s_n - s_{n-1} \to s - s = 0$ by Thm 4.12.`,
      keyPhrases: [['s_n - s_{n-1}', 's_n-s_{n-1}'], ['s - s', '= 0']],
    },
    {
      id: 'geometric', moduleId: 'series', title: 'Geometric series', source: '5.4',
      statement: r`For $|q| < 1$: $\sum_{k=0}^\infty q^k = \frac{1}{1 - q}$.`,
      idea: 'Multiply the partial sum by (1 - q): it telescopes.',
      steps: [
        { id: 's1', text: r`$s_n = \sum_{k=0}^n q^k$, so $(1 - q) s_n = 1 - [[b1]]$.`, justification: 'jtel' },
        { id: 's2', text: r`Since $q \ne 1$: $s_n = \frac{1 - q^{n+1}}{1 - q}$.`, justification: 'jfield' },
        { id: 's3', text: r`$|q| < 1$ gives $q^{n+1} \to 0$, hence $s_n \to \frac{1}{1-q}$.`, justification: 'j418' },
      ],
      blanks: [{ id: 'b1', accepted: ['q^(n+1)', 'q^{n+1}'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jtel', label: 'Telescoping sum' },
        { id: 'jfield', label: 'Divide by 1 - q (field)' },
        { id: 'j418', label: 'Ex 4.18: q^n -> 0 for |q| < 1' },
      ],
      examTemplate: r`$(1-q)s_n = 1 - q^{n+1}$, so $s_n = \frac{1-q^{n+1}}{1-q} \to \frac{1}{1-q}$ since $q^{n+1} \to 0$ (Ex 4.18).`,
      keyPhrases: [['1 - q^{n+1}', '1-q^{n+1}', '1 - q^(n+1)'], ['q^{n+1} \\to 0', 'q^(n+1) -> 0', 'q^{n+1} -> 0']],
    },
  ],
  flashcards: [
    { id: 'fc-leibniz', kind: 'theorem', name: 'Leibniz criterion (Thm 5.6)', statement: r`If $(a_k)$ is monotonically decreasing with $a_k \to 0$, then $\sum (-1)^k a_k$ converges.`, hypotheses: ['monotonically decreasing', 'a_k -> 0', 'alternating signs'], keyPhrases: [['decreasing', 'monoton'], ['\\to 0', '-> 0', 'null'], ['(-1)^k']], source: 'Thm 5.6' },
    { id: 'fc-ratio', kind: 'theorem', name: 'Ratio test (Thm 5.17)', statement: r`If $\left|\frac{a_{k+1}}{a_k}\right| \le q < 1$ for large $k$, $\sum a_k$ converges absolutely; if $\left|\frac{a_{k+1}}{a_k}\right| \ge 1$ for large $k$, it diverges. Limit $= 1$: no decision.`, hypotheses: ['a_k != 0', 'q < 1 fixed (not just ratio < 1)'], keyPhrases: [['a_{k+1}', 'a_(k+1)'], ['< 1', 'q < 1'], ['absolut']], source: 'Thm 5.17' },
    { id: 'fc-root', kind: 'theorem', name: 'Root test (Thm 5.15)', statement: r`$\limsup \sqrt[k]{|a_k|} < 1 \Rightarrow$ absolutely convergent; $> 1 \Rightarrow$ divergent.`, keyPhrases: [['limsup'], ['< 1'], ['> 1']], source: 'Thm 5.15' },
    { id: 'fc-comparison', kind: 'theorem', name: 'Comparison test (Thm 5.11)', statement: r`$|a_k| \le b_k$ and $\sum b_k$ convergent $\Rightarrow \sum a_k$ absolutely convergent. $0 \le b_k \le a_k$ and $\sum b_k$ divergent $\Rightarrow \sum a_k$ divergent.`, keyPhrases: [['|a_k| \\le b_k', '|a_k| <= b_k'], ['majorant', 'converg']], source: 'Thm 5.11' },
    { id: 'fc-term', kind: 'theorem', name: 'Term test (Thm 5.5)', statement: r`If $\sum a_k$ converges, then $a_k \to 0$.`, keyPhrases: [['a_k \\to 0', 'a_k -> 0']], source: 'Thm 5.5' },
  ],
  formulas: [
    { title: 'Geometric series', latex: r`\sum_{k=0}^\infty q^k = \frac{1}{1-q},\ |q| < 1` },
    { title: 'p-series', latex: r`\sum \frac{1}{k^s} < \infty \iff s > 1` },
    { title: 'Exponential', latex: r`e^x = \sum_{k=0}^\infty \frac{x^k}{k!}` },
  ],
};
