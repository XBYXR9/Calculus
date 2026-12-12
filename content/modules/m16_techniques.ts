import type { Module } from '../types';

const r = String.raw;

export const techniques: Module = {
  id: 'techniques',
  number: 16,
  title: 'Integration techniques',
  short: 'Techniques',
  lecture: 'Ch. 11 Integration (24/25: 12.25 to 12.29)',
  summary: r`Two big tools: **partial integration** (the product rule backwards) and **substitution** (the chain rule backwards). Partial fractions are not a lecture theorem but appear in exercises. The hard part is choosing the right tool: this module trains exactly that.`,
  topics: [
    {
      id: 'parts',
      title: 'Partial integration',
      pages: [
        { kind: 'analogy', title: 'Trading problems', body: r`Partial integration trades one integral for another. Pick the factor that gets simpler when differentiated ($x$, $\ln x$) as $f$, and the one you can integrate easily ($e^x$, $\sin x$) as $g'$. A bad choice makes it worse (Ex 12.26).` },
        { kind: 'formal', title: 'Thm 12.25 (24/25)', body: r`$$\int_a^b f(x) g'(x)\,dx = \big[f(x)g(x)\big]_a^b - \int_a^b f'(x) g(x)\,dx.$$
Tricks: $\int \ln x\,dx = \int 1 \cdot \ln x\,dx$ with $g' = 1$. For $\int e^x \sin x$ integrate by parts twice and solve for the integral.` },
        { kind: 'example', title: 'x e^x', body: r`$f = x$, $g' = e^x$: $\int x e^x dx = x e^x - \int e^x dx = (x - 1)e^x + C$.
$\int \ln x\,dx = x \ln x - \int x \cdot \frac1x dx = x\ln x - x + C$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Integrate.', challenge: {
          id: 'yt-parts', type: 'expr', title: 'x cos x', check: 'antiderivative', integrand: 'x*cos(x)', answer: 'x*sin(x) + cos(x)', diagnose: { kind: 'integral', integrand: 'x*cos(x)' },
          prompt: r`Find an antiderivative of $x \cos x$.`,
          hints: ['$f = x$, $g\' = \\cos x$.', '$x \\sin x - \\int \\sin x\\,dx$.', '$\\int \\sin = -\\cos$.'],
          solution: '$x\\sin x + \\cos x + C$.', examTip: 'Write $f, f\', g, g\'$ in a little table first.',
        } },
      ],
    },
    {
      id: 'substitution',
      title: 'Substitution',
      pages: [
        { kind: 'analogy', title: 'Changing units', body: r`Substitution is changing units: measure in $u$ instead of $x$. If the integrand contains a function and (a multiple of) its derivative, call the inside $u$ and everything collapses.` },
        { kind: 'formal', title: 'Thm 12.27 (24/25)', body: r`$$\int_a^b f(\varphi(t))\varphi'(t)\,dt = \int_{\varphi(a)}^{\varphi(b)} f(x)\,dx.$$
Practical: $u = \varphi(t)$, $du = \varphi'(t)\,dt$, **change the limits**. Ex 12.29: $\int \sqrt{1 - x^2}dx$ with $x = \sin t$.` },
        { kind: 'example', title: 'Classic', body: r`$\int_0^1 2x e^{x^2} dx$: $u = x^2$, $du = 2x\,dx$, limits $0 \to 0$, $1 \to 1$: $\int_0^1 e^u du = e - 1$.
$\int \frac{x}{1 + x^2}dx = \frac12 \ln(1 + x^2) + C$ (the numerator is half the derivative of the denominator).` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Pick the tool.', challenge: {
          id: 'yt-technique', type: 'technique', title: 'Which tool?', integrand: 'cos(x)*exp(sin(x))', technique: 'substitution',
          prompt: r`Best technique for $\int \cos x \, e^{\sin x} dx$?`,
          hints: ['Is the derivative of an inner function present?', 'Inner $\\sin x$, derivative $\\cos x$.', '$u = \\sin x$.'],
          solution: 'Substitution $u = \\sin x$: $e^{\\sin x} + C$.', examTip: 'Look for "function and its derivative".',
        } },
      ],
    },
    {
      id: 'pf',
      title: 'Partial fractions (exercise tool)',
      pages: [
        { kind: 'analogy', title: 'Undoing common denominators', body: r`You know $\frac1{x-1} - \frac1{x+1} = \frac{2}{x^2 - 1}$. Partial fractions go backwards: split a rational function into simple pieces whose antiderivatives are logs and arctans.` },
        { kind: 'formal', title: 'Recipe (not a lecture theorem)', body: r`1. If $\deg p \ge \deg q$: polynomial division first. 2. Factor $q$. 3. Ansatz $\frac{A}{x - a}$ per simple root, $\frac{A}{x-a} + \frac{B}{(x-a)^2}$ for double roots, $\frac{Bx + C}{x^2 + px + q}$ for irreducible quadratics. 4. Compare coefficients or plug in the roots.` },
        { kind: 'example', title: 'Split', body: r`$\frac{1}{x^2 - 1} = \frac{A}{x - 1} + \frac{B}{x + 1}$. Multiply out: $1 = A(x + 1) + B(x - 1)$. $x = 1$: $A = \frac12$. $x = -1$: $B = -\frac12$.
So $\int \frac{dx}{x^2 - 1} = \frac12 \ln\left|\frac{x - 1}{x + 1}\right| + C$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Integrate.', challenge: {
          id: 'yt-pf', type: 'expr', title: 'Partial fractions', check: 'antiderivative', integrand: '1/(x*(x+1))', answer: 'ln(x) - ln(x + 1)',
          prompt: r`Find an antiderivative of $\frac{1}{x(x+1)}$ for $x > 0$.`,
          hints: ['$\\frac{1}{x(x+1)} = \\frac Ax + \\frac{B}{x+1}$.', '$A = 1$, $B = -1$.', 'Integrate each.'],
          solution: '$\\ln x - \\ln(x + 1) + C$.', examTip: 'Plug in the roots to find the constants fast.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Formulas for partial integration and substitution.', answer: r`$\int f g' = [fg] - \int f' g$. $\int f(\varphi(t))\varphi'(t)dt = \int_{\varphi(a)}^{\varphi(b)} f(x)dx$.` },
  stuck: {
    visual: 'Underline any inner function whose derivative also appears: substitution. A product of a polynomial and exp/sin/cos/ln: parts. A quotient of polynomials: partial fractions.',
    algebraic: 'Check your antiderivative by differentiating it. If you get the integrand back (up to a constant), you are done.',
  },
  challenges: [
    { id: 'tech-ln', type: 'expr', title: 'ln x', exam: true, check: 'antiderivative', integrand: 'ln(x)', answer: 'x*ln(x) - x', diagnose: { kind: 'integral', integrand: 'ln(x)' },
      prompt: r`Find an antiderivative of $\ln x$.`, hints: ['Write $1 \\cdot \\ln x$.', '$f = \\ln x$, $g\' = 1$.', '$x \\ln x - \\int 1 dx$.'], solution: '$x\\ln x - x + C$.', examTip: 'Ex 12.26.' },
    { id: 'tech-x2ex', type: 'expr', title: 'Twice by parts', check: 'antiderivative', integrand: 'x^2*exp(x)', answer: '(x^2 - 2x + 2)*exp(x)',
      prompt: r`Find an antiderivative of $x^2 e^x$.`, hints: ['Parts with $f = x^2$.', '$x^2 e^x - 2\\int x e^x$.', '$\\int x e^x = (x-1)e^x$.'], solution: '$(x^2 - 2x + 2)e^x + C$.', examTip: 'Each round lowers the power by one.' },
    { id: 'tech-sub-def', type: 'number', title: 'Definite substitution', exam: true, prompt: r`$\int_0^{\sqrt\pi} x \sin(x^2)\,dx$`, answer: '1',
      hints: ['$u = x^2$, $du = 2x\\,dx$.', 'Limits $0$ and $\\pi$.', '$\\frac12\\int_0^\\pi \\sin u\\,du$.'], solution: '$\\frac12 \\cdot 2 = 1$.', examTip: 'Change the limits instead of substituting back.' },
    { id: 'tech-log', type: 'expr', title: 'Log derivative', check: 'antiderivative', integrand: '(2x + 1)/(x^2 + x + 1)', answer: 'ln(x^2 + x + 1)',
      prompt: r`Find an antiderivative of $\frac{2x + 1}{x^2 + x + 1}$.`, hints: ['Numerator = derivative of denominator.', '$\\int \\frac{u\'}{u} = \\ln|u|$.', '$x^2 + x + 1 > 0$.'], solution: '$\\ln(x^2 + x + 1) + C$.', examTip: 'Spot $u\'/u$ immediately.' },
    { id: 'tech-pf2', type: 'expr', title: 'Partial fractions', exam: true, check: 'antiderivative', integrand: '(3x + 1)/((x - 1)*(x + 1))', answer: '2*ln(x - 1) + ln(x + 1)',
      prompt: r`Find an antiderivative of $\frac{3x + 1}{(x - 1)(x + 1)}$ for $x > 1$.`, hints: ['$\\frac{A}{x-1} + \\frac{B}{x+1}$.', '$x = 1$: $4 = 2A$; $x = -1$: $-2 = -2B$.', '$A = 2$, $B = 1$.'], solution: '$2\\ln(x-1) + \\ln(x+1) + C$.', examTip: 'Cover-up: plug in each root.' },
    { id: 'tech-exsin', type: 'expr', title: 'e^x sin x', check: 'antiderivative', integrand: 'exp(x)*sin(x)', answer: 'exp(x)*(sin(x) - cos(x))/2',
      prompt: r`Find an antiderivative of $e^x \sin x$.`, hints: ['Parts twice.', 'You get $I = e^x \\sin x - e^x\\cos x - I$.', 'Solve for $I$.'], solution: '$\\frac{e^x(\\sin x - \\cos x)}{2} + C$.', examTip: 'The "solve for I" trick.' },
    { id: 'tech-pick1', type: 'technique', title: 'Which tool?', integrand: 'x*ln(x)', technique: 'parts',
      prompt: r`Best technique for $\int x \ln x\,dx$?`, hints: ['Product of polynomial and ln.', 'Differentiate ln, integrate x.', 'Parts.'], solution: 'Parts: $\\frac{x^2}{2}\\ln x - \\frac{x^2}{4}$.', examTip: 'ln goes to f.' },
    { id: 'tech-pick2', type: 'technique', title: 'Which tool?', integrand: '1/(x^2 - 4)', technique: 'partial-fractions',
      prompt: r`Best technique for $\int \frac{dx}{x^2 - 4}$?`, hints: ['Rational function.', 'Denominator factors: $(x-2)(x+2)$.', 'Partial fractions.'], solution: 'Partial fractions.', examTip: 'Factor the denominator first.' },
    { id: 'tech-pick3', type: 'technique', title: 'Which tool?', integrand: '1/(1 + x^2)', technique: 'basic',
      prompt: r`Best technique for $\int \frac{dx}{1 + x^2}$?`, hints: ['Do you know a function with this derivative?', '$\\arctan$.', 'Table.'], solution: 'Basic: $\\arctan x + C$.', examTip: 'Know the table by heart.' },
    { id: 'parts-proof', type: 'proof', proofId: 'parts', title: 'Partial integration', exam: true, points: 3,
      prompt: 'Prove Thm 12.25.', hints: ['Product rule: $(fg)\' = f\'g + fg\'$.', 'Integrate both sides with the FTC.', 'Rearrange.'], solution: 'See the proof builder.', examTip: 'Two lines.' },
  ],
  proofs: [
    {
      id: 'parts', moduleId: 'techniques', title: 'Partial integration', source: 'Thm 12.25 (24/25)',
      statement: r`For $f, g \in C^1[a, b]$: $\int_a^b f g' = [fg]_a^b - \int_a^b f' g$.`,
      idea: 'Integrate the product rule.',
      steps: [
        { id: 's1', text: r`Product rule: $(fg)' = [[b1]]$.`, justification: 'jprod' },
        { id: 's2', text: r`All terms are continuous, hence integrable. By the 1st FTC: $\int_a^b (fg)' = f(b)g(b) - f(a)g(a)$.`, justification: 'jftc' },
        { id: 's3', text: r`Linearity: $[fg]_a^b = \int_a^b f'g + \int_a^b fg'$. Rearrange.`, justification: 'jlin' },
      ],
      blanks: [{ id: 'b1', accepted: ["f'g + fg'", "f'g+fg'", "fg' + f'g"], kind: 'text', placeholder: '?' }],
      justifications: [
        { id: 'jprod', label: 'Product rule' },
        { id: 'jftc', label: '1st FTC (Thm 12.10)' },
        { id: 'jlin', label: 'Linearity of the integral (Thm 12.4)' },
      ],
      examTemplate: r`$(fg)' = f'g + fg'$ continuous; FTC: $[fg]_a^b = \int_a^b f'g + \int_a^b fg'$.`,
      keyPhrases: [["f'g + fg'", "f'g+fg'"], ['FTC', 'fundamental']],
    },
  ],
  flashcards: [
    { id: 'fc-parts', kind: 'theorem', name: 'Partial integration (Thm 12.25, 24/25)', statement: r`$f, g \in C^1[a,b]$: $\int_a^b f g' = [fg]_a^b - \int_a^b f' g$.`, hypotheses: ['f, g continuously differentiable'], keyPhrases: [["fg'", "f g'"], ['[fg]', 'fg]_a^b'], ["f'g", "f' g"]], source: 'Thm 12.25 (24/25)' },
    { id: 'fc-subst', kind: 'theorem', name: 'Substitution (Thm 12.27, 24/25)', statement: r`$f$ continuous, $\varphi \in C^1$: $\int_a^b f(\varphi(t))\varphi'(t)dt = \int_{\varphi(a)}^{\varphi(b)} f(x)dx$.`, hypotheses: ['f continuous', 'phi continuously differentiable'], keyPhrases: [["\\varphi'(t)", "phi'(t)", "φ'(t)"], ['\\varphi(a)', 'phi(a)', 'φ(a)']], source: 'Thm 12.27 (24/25)' },
  ],
  formulas: [
    { title: 'Parts', latex: r`\int f g' = fg - \int f' g` },
    { title: 'Log derivative', latex: r`\int \frac{u'}{u} = \ln|u| + C` },
  ],
};
