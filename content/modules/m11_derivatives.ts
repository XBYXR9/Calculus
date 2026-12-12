import type { Module } from '../types';

const r = String.raw;

export const derivatives: Module = {
  id: 'derivatives',
  number: 11,
  title: 'Differentiation',
  short: 'Derivatives',
  lecture: 'Ch. 9 Derivatives (24/25: ch. 10)',
  summary: r`The derivative is the slope of the tangent: the limit of secant slopes. You learn the definition (and use it on $x^n$ and $|x|$), the rules (sum, product, quotient, chain, inverse) and that differentiable implies continuous, but not the other way round.`,
  topics: [
    {
      id: 'def',
      title: 'Difference quotient',
      pages: [
        { kind: 'analogy', title: 'Speedometer', body: r`Average speed is distance over time between two moments: a secant slope. Your speedometer shows the speed at one instant: let the second moment slide towards the first. Drag the second point towards the first and watch the secant turn into the tangent.`, widget: { name: 'secant', params: { f: 'x^2', a: 1 } } },
        { kind: 'formal', title: 'Def 10.1, Thm 10.3 (24/25)', body: r`$f$ is **differentiable at** $x_0$ if
$$f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$$ exists.
**Thm 10.3** Differentiable at $x_0$ $\Rightarrow$ continuous at $x_0$. Converse false: $|x|$ at 0 (Ex 10.2).` },
        { kind: 'example', title: '(x^n)\' from the definition', body: r`$$\frac{(x+h)^n - x^n}{h} = \frac{\sum_{k=0}^n \binom nk x^{n-k} h^k - x^n}{h} = n x^{n-1} + \binom n2 x^{n-2} h + \dots \to n x^{n-1}.$$
For $|x|$ at 0: $\frac{|h|}{h}$ is $1$ for $h > 0$ and $-1$ for $h < 0$: no limit, not differentiable.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Use the definition.', challenge: {
          id: 'yt-diffquot', type: 'limit', title: 'Difference quotient', f: '((2 + h)^2 - 4)/h', at: '0', answer: '4', form: '0/0',
          prompt: r`Compute $\lim_{h \to 0} \frac{(2 + h)^2 - 4}{h}$ (this is $f'(2)$ for $f(x) = x^2$). Use $h$ as the variable.`,
          hints: ['Expand $(2 + h)^2$.', '$4 + 4h + h^2 - 4 = 4h + h^2$.', 'Divide by $h$: $4 + h$.'],
          solution: '$4 + h \\to 4$.', examTip: 'Expand, cancel $h$, then let $h \\to 0$.',
        } },
      ],
    },
    {
      id: 'rules',
      title: 'Rules',
      pages: [
        { kind: 'analogy', title: 'Machines in a row', body: r`The chain rule: $f(g(x))$ is two machines in a row. A small wiggle in $x$ gets multiplied by $g'$ in the first machine and then by $f'$ in the second. Total effect: the product $f'(g(x)) \cdot g'(x)$. The classic mistake is forgetting the second factor (the inner derivative).` },
        { kind: 'formal', title: 'Thm 10.4 to 10.6 (24/25)', body: r`$(f \pm g)' = f' \pm g'$, $(fg)' = f'g + fg'$, $\left(\frac fg\right)' = \frac{f'g - fg'}{g^2}$.
**Chain rule (Thm 10.6)** $(f \circ g)'(x) = f'(g(x)) \, g'(x)$.
**Inverse (Thm 10.5)** $(f^{-1})'(y) = \frac{1}{f'(f^{-1}(y))}$ if $f' \ne 0$. Gives $(\ln x)' = \frac1x$, $(\arctan x)' = \frac{1}{1 + x^2}$.
Table: $(e^x)' = e^x$, $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$, $(x^\alpha)' = \alpha x^{\alpha - 1}$, $(a^x)' = a^x \ln a$.` },
        { kind: 'example', title: 'Chain + product', body: r`$f(x) = x^2 e^{3x}$: $f'(x) = 2x e^{3x} + x^2 \cdot 3 e^{3x} = (2x + 3x^2) e^{3x}$.
$g(x) = \sqrt{1 + x^2}$: $g'(x) = \frac{1}{2\sqrt{1 + x^2}} \cdot 2x = \frac{x}{\sqrt{1 + x^2}}$.
$x^x = e^{x \ln x}$: $(x^x)' = x^x (\ln x + 1)$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Differentiate.', challenge: {
          id: 'yt-chain', type: 'expr', title: 'Chain rule', answer: '2x*cos(x^2)', diagnose: { kind: 'derivative', f: 'sin(x^2)' },
          prompt: r`Differentiate $f(x) = \sin(x^2)$.`,
          hints: ['Outer sin, inner $x^2$.', 'Outer derivative: $\\cos(x^2)$.', 'Times inner derivative $2x$.'],
          solution: '$f\'(x) = 2x \\cos(x^2)$.', examTip: 'Write "chain rule" and both factors.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Product, quotient and chain rule.', answer: r`$(fg)' = f'g + fg'$, $(f/g)' = (f'g - fg')/g^2$, $(f \circ g)' = (f' \circ g) \cdot g'$.` },
  stuck: {
    visual: 'Zoom in on the graph until it looks straight: that line has slope f\'(x0). A corner never looks straight, however far you zoom.',
    algebraic: 'Identify the outermost operation first (sum, product, quotient or composition), apply that rule, then recurse on the pieces.',
  },
  challenges: [
    { id: 'd-prod', type: 'expr', title: 'Product', exam: true, answer: 'exp(x)*(x^2 + 2x)', diagnose: { kind: 'derivative', f: 'x^2*exp(x)' },
      prompt: r`$\frac{d}{dx}\left(x^2 e^x\right)$`, hints: ['Product rule.', '$(x^2)\' e^x + x^2 (e^x)\'$.', '$2x e^x + x^2 e^x$.'], solution: '$(x^2 + 2x) e^x$.', examTip: 'Factor $e^x$ at the end.' },
    { id: 'd-quot', type: 'expr', title: 'Quotient', exam: true, answer: '(1 - x^2)/(1 + x^2)^2', diagnose: { kind: 'derivative', f: 'x/(1 + x^2)' },
      prompt: r`$\frac{d}{dx} \frac{x}{1 + x^2}$`, hints: ['Quotient rule: $\\frac{f\'g - fg\'}{g^2}$.', '$\\frac{1 \\cdot (1 + x^2) - x \\cdot 2x}{(1+x^2)^2}$.', 'Simplify the numerator.'], solution: '$\\frac{1 - x^2}{(1 + x^2)^2}$.', examTip: 'Order in the numerator: $f\'g - fg\'$.' },
    { id: 'd-chain-ln', type: 'expr', title: 'ln chain', answer: '2x/(x^2 + 1)', diagnose: { kind: 'derivative', f: 'ln(x^2 + 1)' },
      prompt: r`$\frac{d}{dx} \ln(x^2 + 1)$`, hints: ['$(\\ln u)\' = \\frac{u\'}{u}$.', '$u = x^2 + 1$.', '$\\frac{2x}{x^2+1}$.'], solution: '$\\frac{2x}{x^2 + 1}$.', examTip: 'Log derivative = inner derivative over inner.' },
    { id: 'd-sqrt', type: 'expr', title: 'Root', answer: 'x/sqrt(x^2 + 4)', diagnose: { kind: 'derivative', f: 'sqrt(x^2 + 4)' },
      prompt: r`$\frac{d}{dx} \sqrt{x^2 + 4}$`, hints: ['$\\sqrt u = u^{1/2}$.', '$\\frac{1}{2\\sqrt u} u\'$.', '$\\frac{2x}{2\\sqrt{x^2+4}}$.'], solution: '$\\frac{x}{\\sqrt{x^2 + 4}}$.', examTip: 'Do not forget the inner derivative $2x$.' },
    { id: 'd-xx', type: 'expr', title: 'x to the x', exam: true, answer: 'x^x*(ln(x) + 1)',
      prompt: r`$\frac{d}{dx} x^x$ for $x > 0$`, hints: ['$x^x = e^{x \\ln x}$.', 'Chain rule with inner $x \\ln x$.', '$(x \\ln x)\' = \\ln x + 1$.'], solution: '$x^x(\\ln x + 1)$.', examTip: 'Variable in the exponent: rewrite with $e^{\\dots}$.' },
    { id: 'd-arctan', type: 'expr', title: 'arctan', answer: '2/(1 + 4x^2)', diagnose: { kind: 'derivative', f: 'arctan(2x)' },
      prompt: r`$\frac{d}{dx} \arctan(2x)$`, hints: ['$(\\arctan u)\' = \\frac{1}{1 + u^2}$.', '$u = 2x$, $u\' = 2$.', '$\\frac{2}{1 + 4x^2}$.'], solution: '$\\frac{2}{1 + 4x^2}$.', examTip: 'Def 10.17.' },
    { id: 'd-tan', type: 'expr', title: 'tan', answer: '1/cos(x)^2',
      prompt: r`$\frac{d}{dx} \tan x$`, hints: ['$\\tan = \\frac{\\sin}{\\cos}$.', 'Quotient rule.', '$\\frac{\\cos^2 + \\sin^2}{\\cos^2}$.'], solution: '$\\frac{1}{\\cos^2 x} = 1 + \\tan^2 x$.', examTip: 'Both forms are accepted.' },
    { id: 'd-cont-tf', type: 'truefalse', title: 'Continuous => differentiable?', isTrue: false, statementId: 'cont-diff',
      prompt: 'Every continuous function is differentiable.', explanation: '|x| is continuous but not differentiable at 0 (Ex 10.2).',
      hints: ['A corner.', '$|x|$.', 'Left slope -1, right slope 1.'], solution: 'False: $|x|$ at 0.', examTip: 'Thm 10.3 only goes one way.' },
    { id: 'd-c1-tf', type: 'truefalse', title: 'Differentiable => C^1?', isTrue: false, statementId: 'diff-c1',
      prompt: r`If $f$ is differentiable on $\mathbb{R}$, then $f'$ is continuous.`, explanation: 'x^2 sin(1/x) (with f(0) = 0) is differentiable, but f\' has no limit at 0 (Ex 10.19 is similar).',
      hints: ['Oscillation near 0.', '$x^2 \\sin\\frac1x$.', 'Its derivative contains $-\\cos\\frac1x$.'], solution: 'False.', examTip: 'Ex 10.19 (24/25).' },
    { id: 'diff-cont-proof', type: 'proof', proofId: 'diff-cont', title: 'Differentiable => continuous', exam: true, points: 3,
      prompt: 'Prove Thm 10.3.', hints: ['Write $f(x) - f(x_0)$ as quotient times $(x - x_0)$.', 'Limits multiply.', '$f\'(x_0) \\cdot 0 = 0$.'], solution: 'See the proof builder.', examTip: 'One line with the limit laws.' },
    { id: 'product-proof', type: 'proof', proofId: 'product-rule', title: 'Product rule', exam: true, points: 3,
      prompt: 'Prove the product rule.', hints: ['Add and subtract $f(x)g(x+h)$.', 'Split the quotient.', 'Use continuity of $g$ (Thm 10.3).'], solution: 'See the proof builder.', examTip: 'Add zero.' },
    { id: 'power-proof', type: 'proof', proofId: 'power-rule', title: '(x^n)\' = n x^(n-1)', exam: true, points: 3,
      prompt: r`Prove $(x^n)' = n x^{n-1}$ from the definition.`, hints: ['Binomial theorem.', 'The $k = 0$ term cancels.', 'All terms with $h^k$, $k \\ge 2$ vanish.'], solution: 'See the proof builder.', examTip: 'Write the sum with binomial coefficients.' },
    { id: 'chain-proof', type: 'proof', proofId: 'chain-rule', title: 'Chain rule', exam: true, points: 5,
      prompt: 'Prove the chain rule (Thm 10.6).', hints: ['Auxiliary function $\\tilde g$.', '$\\tilde g(y) = \\frac{g(y) - g(y_0)}{y - y_0}$ for $y \\ne y_0$ and $g\'(y_0)$ else.', 'Then $g(f(x)) - g(f(x_0)) = \\tilde g(f(x))(f(x) - f(x_0))$.'], solution: 'See the proof builder.', examTip: 'The trick avoids dividing by $f(x) - f(x_0) = 0$.' },
  ],
  proofs: [
    {
      id: 'diff-cont', moduleId: 'derivatives', title: 'Differentiable implies continuous', source: 'Thm 10.3 (24/25)',
      statement: r`If $f$ is differentiable at $x_0$, then $f$ is continuous at $x_0$.`,
      idea: 'Multiply the difference quotient by (x - x0), which goes to 0.',
      steps: [
        { id: 's1', text: r`For $x \ne x_0$: $f(x) - f(x_0) = \frac{f(x) - f(x_0)}{x - x_0} \cdot (x - x_0)$.`, justification: 'jalg' },
        { id: 's2', text: r`As $x \to x_0$: the quotient tends to $f'(x_0)$ and $x - x_0 \to 0$.`, justification: 'jdef' },
        { id: 's3', text: r`So $f(x) - f(x_0) \to f'(x_0) \cdot 0 = [[b1]]$, i.e. $\lim_{x \to x_0} f(x) = f(x_0)$.`, justification: 'jlaw' },
      ],
      blanks: [{ id: 'b1', accepted: ['0'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jalg', label: 'Multiply and divide by x - x0' },
        { id: 'jdef', label: 'Def 10.1' },
        { id: 'jlaw', label: 'Limit laws (Thm 8.8)' },
      ],
      examTemplate: r`$f(x) - f(x_0) = \frac{f(x)-f(x_0)}{x - x_0}(x - x_0) \to f'(x_0) \cdot 0 = 0$.`,
      keyPhrases: [['(x - x_0)', '(x-x_0)', '(x - x0)'], ['\\cdot 0', '* 0', 'times 0']],
    },
    {
      id: 'product-rule', moduleId: 'derivatives', title: 'Product rule', source: 'Thm 10.4 (24/25)',
      statement: r`If $f, g$ are differentiable at $x$, then $(fg)'(x) = f'(x)g(x) + f(x)g'(x)$.`,
      idea: 'Add and subtract f(x)g(x + h).',
      steps: [
        { id: 's1', text: r`$f(x+h)g(x+h) - f(x)g(x) = (f(x+h) - f(x))\, g(x+h) + f(x)\,([[b1]])$.`, justification: 'jzero' },
        { id: 's2', text: r`Divide by $h$: $\frac{f(x+h) - f(x)}{h} g(x+h) + f(x) \frac{g(x+h) - g(x)}{h}$.`, justification: 'jalg' },
        { id: 's3', text: r`As $h \to 0$: $g(x + h) \to g(x)$ since $g$ is continuous.`, justification: 'j103' },
        { id: 's4', text: r`The limit is $f'(x)g(x) + f(x)g'(x)$.`, justification: 'jlaw' },
      ],
      blanks: [{ id: 'b1', accepted: ['g(x+h) - g(x)', 'g(x+h)-g(x)'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jzero', label: 'Add and subtract f(x) g(x+h)' },
        { id: 'jalg', label: 'Divide by h' },
        { id: 'j103', label: 'Thm 10.3: differentiable => continuous' },
        { id: 'jlaw', label: 'Limit laws' },
      ],
      examTemplate: r`Add zero: $f(x+h)g(x+h) - f(x)g(x) = (f(x+h)-f(x))g(x+h) + f(x)(g(x+h)-g(x))$. Divide by $h$, use $g(x+h) \to g(x)$ (Thm 10.3) and the limit laws.`,
      keyPhrases: [['g(x+h) - g(x)', 'g(x+h)-g(x)'], ['continuous', '10.3']],
    },
    {
      id: 'power-rule', moduleId: 'derivatives', title: 'Power rule', source: 'Ex 10.2 (24/25)',
      statement: r`For $n \in \mathbb{N}$: $(x^n)' = n x^{n-1}$.`,
      idea: 'Expand with the binomial theorem; only the linear term in h survives.',
      steps: [
        { id: 's1', text: r`$(x + h)^n = \sum_{k=0}^n \binom nk x^{n-k} h^k$.`, justification: 'jbin' },
        { id: 's2', text: r`$\frac{(x+h)^n - x^n}{h} = \binom n1 x^{n-1} + \sum_{k=2}^n \binom nk x^{n-k} h^{k-1}$.`, justification: 'jalg' },
        { id: 's3', text: r`Every term with $h^{k-1}$, $k \ge 2$, tends to 0, so the limit is $[[b1]]$.`, justification: 'jlaw' },
      ],
      blanks: [{ id: 'b1', accepted: ['n*x^(n-1)', 'nx^(n-1)', 'n x^(n-1)', 'n x^{n-1}', 'nx^{n-1}'], kind: 'math', placeholder: '?' }],
      justifications: [
        { id: 'jbin', label: 'Binomial theorem' },
        { id: 'jalg', label: 'The k = 0 term cancels, divide by h' },
        { id: 'jlaw', label: 'Limit laws (finite sum)' },
      ],
      examTemplate: r`$\frac{(x+h)^n - x^n}{h} = \sum_{k=1}^n \binom nk x^{n-k}h^{k-1} \to \binom n1 x^{n-1} = n x^{n-1}$.`,
      keyPhrases: [['binom', 'binomial'], ['h^{k-1}', 'h^(k-1)'], ['n x^{n-1}', 'nx^{n-1}', 'n x^(n-1)']],
    },
    {
      id: 'chain-rule', moduleId: 'derivatives', title: 'Chain rule', source: 'Thm 10.6 (24/25)',
      statement: r`$f$ differentiable at $x_0$, $g$ differentiable at $y_0 = f(x_0)$. Then $(g \circ f)'(x_0) = g'(y_0) f'(x_0)$.`,
      idea: 'Use an auxiliary function that equals the difference quotient of g, and g\'(y0) at y0, to avoid dividing by zero.',
      steps: [
        { id: 's1', text: r`Define $\tilde g(y) = \frac{g(y) - g(y_0)}{y - y_0}$ for $y \ne y_0$ and $\tilde g(y_0) = [[b1]]$. Then $\tilde g$ is continuous at $y_0$.`, justification: 'jaux' },
        { id: 's2', text: r`For all $y$: $g(y) - g(y_0) = \tilde g(y)(y - y_0)$.`, justification: 'jaux' },
        { id: 's3', text: r`So $\frac{g(f(x)) - g(f(x_0))}{x - x_0} = \tilde g(f(x)) \frac{f(x) - f(x_0)}{x - x_0}$.`, justification: 'jsub' },
        { id: 's4', text: r`As $x \to x_0$: $f(x) \to y_0$ (Thm 10.3), so $\tilde g(f(x)) \to g'(y_0)$ and the quotient $\to f'(x_0)$.`, justification: 'jlaw' },
      ],
      blanks: [{ id: 'b1', accepted: ["g'(y_0)", "g'(y0)", 'g\'(y_0)'], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jaux', label: 'Definition of the auxiliary function' },
        { id: 'jsub', label: 'Substitute y = f(x)' },
        { id: 'jlaw', label: 'Continuity of f, g~ and limit laws' },
      ],
      examTemplate: r`$\tilde g(y) := \frac{g(y)-g(y_0)}{y-y_0}$ ($y \ne y_0$), $\tilde g(y_0) := g'(y_0)$; continuous at $y_0$. Then $\frac{g(f(x)) - g(f(x_0))}{x-x_0} = \tilde g(f(x)) \frac{f(x)-f(x_0)}{x-x_0} \to g'(y_0) f'(x_0)$.`,
      keyPhrases: [['\\tilde g', 'g~', 'auxiliary'], ["g'(y_0)", "g'(y0)"], ["f'(x_0)", "f'(x0)"]],
    },
  ],
  flashcards: [
    { id: 'fc-deriv', kind: 'definition', name: 'Derivative (Def 10.1, 24/25)', statement: r`$f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$ if the limit exists.`, keyPhrases: [['\\lim', 'lim'], ['f(x_0 + h) - f(x_0)', 'f(x0+h)-f(x0)', 'f(x_0+h)-f(x_0)'], ['/h', '{h}']], source: 'Def 10.1 (24/25)' },
    { id: 'fc-chain', kind: 'theorem', name: 'Chain rule (Thm 10.6, 24/25)', statement: r`$(g \circ f)'(x_0) = g'(f(x_0)) \, f'(x_0)$.`, hypotheses: ['f differentiable at x0', 'g differentiable at f(x0)'], keyPhrases: [["g'(f(x_0))", "g'(f(x0))"], ["f'(x_0)", "f'(x0)"]], source: 'Thm 10.6 (24/25)' },
    { id: 'fc-inverse', kind: 'theorem', name: 'Inverse function rule (Thm 10.5, 24/25)', statement: r`$(f^{-1})'(y_0) = \frac{1}{f'(x_0)}$ where $y_0 = f(x_0)$ and $f'(x_0) \ne 0$.`, hypotheses: ["f strictly monotone and continuous", "f'(x0) != 0"], keyPhrases: [["1/f'", "\\frac{1}{f'"], ["f'(x_0) \\ne 0", "f'(x0) != 0", "!= 0", "\\ne 0"]], source: 'Thm 10.5 (24/25)' },
  ],
  formulas: [
    { title: 'Rules', latex: r`(fg)' = f'g + fg',\ \left(\frac fg\right)' = \frac{f'g - fg'}{g^2},\ (g \circ f)' = (g' \circ f) f'` },
    { title: 'Table', latex: r`(\ln x)' = \frac1x,\ (\arctan x)' = \frac{1}{1 + x^2},\ (a^x)' = a^x \ln a` },
  ],
};
