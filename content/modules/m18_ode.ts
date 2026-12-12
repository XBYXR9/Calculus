import type { Module } from '../types';

const r = String.raw;

export const ode: Module = {
  id: 'ode',
  number: 18,
  title: 'Differential equations',
  short: 'ODEs',
  lecture: 'Ch. 12 Differential equations (24/25: ch. 13)',
  summary: r`An ODE relates an unknown function to its derivatives. You learn three recipes: **separation of variables** ($y' = f(x)g(y)$), **linear first order** ($y' = a(x)y + b(x)$, with variation of constants), and **linear with constant coefficients** via the characteristic polynomial. Always check your answer by plugging it in.`,
  topics: [
    {
      id: 'separation',
      title: 'Separation of variables',
      pages: [
        { kind: 'analogy', title: 'Sorting socks', body: r`Separation means sorting: all $y$ to one side, all $x$ to the other, then integrate both sides. $\frac{dy}{dx} = xy$ becomes $\frac{dy}{y} = x\,dx$.` },
        { kind: 'formal', title: 'Thm 13.3 (24/25)', body: r`For $y' = f(x)g(y)$, $y(x_0) = y_0$ with $g(y_0) \ne 0$: solve
$$\int_{y_0}^{y} \frac{ds}{g(s)} = \int_{x_0}^x f(t)\,dt$$
for $y$. If $g(y_0) = 0$, the constant $y \equiv y_0$ is a solution. State the domain of the solution (Ex 13.5).` },
        { kind: 'example', title: 'Ex 13.2: y\' = xy', body: r`$\frac{dy}{y} = x\,dx \Rightarrow \ln|y| = \frac{x^2}{2} + C \Rightarrow y = c\,e^{x^2/2}$. With $y(0) = 3$: $y = 3e^{x^2/2}$.
Check: $y' = 3x e^{x^2/2} = xy$. ✓` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Solve the IVP.', challenge: {
          id: 'yt-sep', type: 'ode', title: 'Separable', reference: '1/(1 - x)', spec: { rhs: 'y^2', order: 1, initial: { x0: 0, values: [1] }, domain: [-2, 0.9] },
          prompt: r`Solve $y' = y^2$, $y(0) = 1$. Type $y(x)$.`,
          hints: ['$\\frac{dy}{y^2} = dx$.', '$-\\frac1y = x + C$.', '$C = -1$, so $y = \\frac{1}{1 - x}$.'],
          solution: '$y = \\frac{1}{1 - x}$ on $(-\\infty, 1)$.', examTip: 'Give the maximal interval: the solution blows up at $x = 1$.',
        } },
      ],
    },
    {
      id: 'linear1',
      title: 'Linear first order',
      pages: [
        { kind: 'analogy', title: 'Free motion plus a push', body: r`The homogeneous part $y' = a(x)y$ is how the system evolves on its own. The inhomogeneity $b(x)$ is an external push. General solution = one particular response to the push + all free motions.` },
        { kind: 'formal', title: 'Thm 13.7, Cor 13.9 (24/25)', body: r`$y' = a(x)y + b(x)$. With $A' = a$:
- homogeneous: $y_h = c\,e^{A(x)}$,
- variation of constants: $y_p = c(x) e^{A(x)}$ with $c'(x) = b(x)e^{-A(x)}$,
- general solution $y = y_p + y_h$, unique for each initial value.` },
        { kind: 'example', title: 'y\' = y + x', body: r`$A = x$, $y_h = ce^x$. $c' = x e^{-x}$, $c = -(x + 1)e^{-x}$, $y_p = -(x + 1)$. General: $y = ce^x - x - 1$. With $y(0) = 0$: $c = 1$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Solve.', challenge: {
          id: 'yt-lin1', type: 'ode', title: 'Linear', reference: '1 + exp(-x)', spec: { rhs: '1 - y', order: 1, initial: { x0: 0, values: [2] }, domain: [-2, 3] },
          prompt: r`Solve $y' = -y + 1$, $y(0) = 2$.`,
          hints: ['$y_h = c e^{-x}$.', 'Guess $y_p = 1$ (constant).', '$y = 1 + c e^{-x}$, $c = 1$.'],
          solution: '$y = 1 + e^{-x}$.', examTip: 'Constant inhomogeneity: try a constant particular solution.',
        } },
      ],
    },
    {
      id: 'constcoef',
      title: 'Constant coefficients',
      pages: [
        { kind: 'analogy', title: 'Guess an exponential', body: r`For $y'' + py' + qy = 0$ try $y = e^{\lambda x}$: every derivative just multiplies by $\lambda$, so the ODE becomes an equation for $\lambda$: $\lambda^2 + p\lambda + q = 0$.` },
        { kind: 'formal', title: 'Def 13.11, Thm 13.13 (24/25)', body: r`$y^{(n)} + a_{n-1}y^{(n-1)} + \dots + a_0 y = 0$: the solutions form an $n$-dimensional space. Characteristic polynomial $\chi(\lambda) = \lambda^n + \dots + a_0$.
- real root $\lambda$ of multiplicity $m$: $e^{\lambda x}, x e^{\lambda x}, \dots, x^{m-1}e^{\lambda x}$,
- complex pair $a \pm bi$: $e^{ax}\cos(bx)$, $e^{ax}\sin(bx)$.
Inhomogeneous: $y = y_p + y_h$, ansatz for $y_p$ of the same type as the right side (polynomial, $e^{mx}$).` },
        { kind: 'example', title: 'Oscillator', body: r`$y'' + 4y = 0$: $\lambda^2 + 4 = 0$, $\lambda = \pm 2i$. $y = c_1 \cos 2x + c_2 \sin 2x$. With $y(0) = 1$, $y'(0) = 0$: $y = \cos 2x$.
$y'' - 2y' + y = 0$: $(\lambda - 1)^2$, double root: $y = (c_1 + c_2 x)e^x$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Solve the IVP.', challenge: {
          id: 'yt-cc', type: 'ode', title: 'Second order', reference: 'exp(2x)', spec: { residual: 'y2 - y1 - 2*y', order: 2, initial: { x0: 0, values: [1, 2] }, domain: [-1, 1] },
          prompt: r`Solve $y'' - y' - 2y = 0$, $y(0) = 1$, $y'(0) = 2$.`,
          hints: ['$\\lambda^2 - \\lambda - 2 = (\\lambda - 2)(\\lambda + 1)$.', '$y = c_1 e^{2x} + c_2 e^{-x}$.', '$c_1 + c_2 = 1$, $2c_1 - c_2 = 2$.'],
          solution: '$c_1 = 1$, $c_2 = 0$: $y = e^{2x}$.', examTip: 'Write $\\chi(\\lambda)$, roots, fundamental system, then constants.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Fundamental system for a double real root and for a complex pair.', answer: r`Double root $\lambda$: $e^{\lambda x}, xe^{\lambda x}$. Pair $a \pm bi$: $e^{ax}\cos bx, e^{ax}\sin bx$.` },
  stuck: {
    visual: 'Draw the slope field: at each point (x, y) a little dash with slope F(x, y). A solution follows the dashes.',
    algebraic: "Classify first: separable? linear first order? constant coefficients? Then follow that recipe and verify by plugging in.",
  },
  challenges: [
    { id: 'ode-sep2', type: 'ode', title: 'Separable', exam: true, reference: 'exp(x^2)', spec: { rhs: '2*x*y', order: 1, initial: { x0: 0, values: [1] }, domain: [-2, 2] },
      prompt: r`Solve $y' = 2xy$, $y(0) = 1$.`, hints: ['$\\frac{dy}{y} = 2x\\,dx$.', '$\\ln|y| = x^2 + C$.', '$y = e^{x^2}$.'], solution: '$y = e^{x^2}$.', examTip: 'Check by plugging in.' },
    { id: 'ode-sep3', type: 'ode', title: 'Separable with sqrt', reference: '(x/2 + 1)^2', spec: { rhs: 'sqrt(y)', order: 1, initial: { x0: 0, values: [1] }, domain: [-1.5, 3] },
      prompt: r`Solve $y' = \sqrt y$, $y(0) = 1$.`, hints: ['$\\frac{dy}{\\sqrt y} = dx$.', '$2\\sqrt y = x + 2$.', '$y = \\left(\\frac{x}{2} + 1\\right)^2$ for $x > -2$.'], solution: '$y = (\\frac x2 + 1)^2$, $x > -2$.', examTip: 'State the domain.' },
    { id: 'ode-lin', type: 'ode', title: 'Variation of constants', exam: true, reference: 'x^2*exp(-x) + exp(-x)', spec: { rhs: '-y + 2*x*exp(-x)', order: 1, initial: { x0: 0, values: [1] }, domain: [-2, 3] },
      prompt: r`Solve $y' = -y + 2x e^{-x}$, $y(0) = 1$.`, hints: ['$y_h = c e^{-x}$.', '$c\'(x) = 2x e^{-x} e^{x} = 2x$, $c = x^2$.', '$y = (x^2 + C)e^{-x}$, $C = 1$.'], solution: '$y = (x^2 + 1)e^{-x}$.', examTip: 'Variation of constants: $c\' = b e^{-A}$.' },
    { id: 'ode-lin2', type: 'ode', title: 'Linear with x', reference: 'x^3 + x', spec: { rhs: 'y/x + 2*x^2', order: 1, initial: { x0: 1, values: [2] }, domain: [0.2, 3] },
      prompt: r`Solve $y' = \frac{y}{x} + 2x^2$, $y(1) = 2$, for $x > 0$.`, hints: ['$A = \\ln x$, $y_h = cx$.', '$c\' = 2x^2 \\cdot \\frac1x = 2x$, $c = x^2$.', '$y = x^3 + Cx$, $C = 1$.'], solution: '$y = x^3 + x$.', examTip: '$e^{\\ln x} = x$.' },
    { id: 'ode-osc', type: 'ode', title: 'Oscillator', exam: true, reference: 'cos(3x) + sin(3x)/3', spec: { residual: 'y2 + 9*y', order: 2, initial: { x0: 0, values: [1, 1] }, domain: [-2, 2] },
      prompt: r`Solve $y'' + 9y = 0$, $y(0) = 1$, $y'(0) = 1$.`, hints: ['$\\lambda = \\pm 3i$.', '$c_1 \\cos 3x + c_2 \\sin 3x$.', '$c_1 = 1$, $3c_2 = 1$.'], solution: '$y = \\cos 3x + \\frac13 \\sin 3x$.', examTip: 'Derivative of $\\sin 3x$ brings a factor 3.' },
    { id: 'ode-double', type: 'ode', title: 'Double root', reference: '(1 - x)*exp(2x)', spec: { residual: 'y2 - 4*y1 + 4*y', order: 2, initial: { x0: 0, values: [1, 1] }, domain: [-1, 1] },
      prompt: r`Solve $y'' - 4y' + 4y = 0$, $y(0) = 1$, $y'(0) = 1$.`, hints: ['$(\\lambda - 2)^2$.', '$y = (c_1 + c_2 x)e^{2x}$.', '$c_1 = 1$, $2c_1 + c_2 = 1$.'], solution: '$y = (1 - x)e^{2x}$.', examTip: 'Double root: multiply by $x$.' },
    { id: 'ode-inhom', type: 'ode', title: 'Inhomogeneous', exam: true, reference: 'x + exp(-x)', spec: { residual: 'y2 + y1 - 1', order: 2, initial: { x0: 0, values: [1, 0] }, domain: [-1, 2] },
      prompt: r`Solve $y'' + y' = 1$, $y(0) = 1$, $y'(0) = 0$.`, hints: ['$\\lambda(\\lambda + 1)$: $y_h = c_1 + c_2 e^{-x}$.', 'Constant right side but 0 is a root: try $y_p = ax$, $a = 1$.', '$y = x + c_1 + c_2e^{-x}$.'], solution: '$y = x + e^{-x}$.', examTip: 'Resonance: multiply the ansatz by $x$.' },
    { id: 'ode-chi', type: 'choice', title: 'Fundamental system', prompt: r`A fundamental system of $y'' + 2y' + 5y = 0$ is`, options: ['$e^{-x}\\cos 2x,\\ e^{-x}\\sin 2x$', '$e^{x}\\cos 2x,\\ e^{x}\\sin 2x$', '$e^{-x},\\ e^{-5x}$', '$\\cos 5x,\\ \\sin 5x$'], correct: 0,
      hints: ['$\\lambda^2 + 2\\lambda + 5 = 0$.', '$\\lambda = -1 \\pm 2i$.', 'Real part $-1$, imaginary $2$.'], solution: '$e^{-x}\\cos 2x$, $e^{-x}\\sin 2x$.', examTip: 'Complete the square.' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-sep', kind: 'theorem', name: 'Separation of variables (Thm 13.3, 24/25)', statement: r`$y' = f(x)g(y)$, $y(x_0) = y_0$, $g(y_0) \ne 0$: the solution is given by $\int_{y_0}^{y}\frac{ds}{g(s)} = \int_{x_0}^x f(t)dt$.`, hypotheses: ['f, g continuous', 'g(y0) != 0'], keyPhrases: [['g(y_0) \\ne 0', 'g(y0) != 0', 'g(y_0) != 0'], ['\\frac{ds}{g(s)}', '1/g', 'ds/g(s)']], source: 'Thm 13.3 (24/25)' },
    { id: 'fc-lin', kind: 'theorem', name: 'Linear first order (Thm 13.7, 24/25)', statement: r`$y' = a(x)y + b(x)$: $y = y_p + c\,e^{A(x)}$ with $A' = a$; $y_p = c(x)e^{A(x)}$, $c' = b e^{-A}$.`, keyPhrases: [['e^{A(x)}', 'e^A', 'exp(A'], ['y_p + y_h', 'y_p', 'particular']], source: 'Thm 13.7 (24/25)' },
    { id: 'fc-cc', kind: 'theorem', name: 'Constant coefficients (Thm 13.13, 24/25)', statement: r`The solutions of $y^{(n)} + a_{n-1}y^{(n-1)} + \dots + a_0y = 0$ form an $n$-dimensional vector space with fundamental system from the roots of the characteristic polynomial.`, keyPhrases: [['characteristic'], ['n-dimensional', 'dimension n'], ['fundamental']], source: 'Thm 13.13 (24/25)' },
  ],
  formulas: [
    { title: 'Linear first order', latex: r`y = e^{A(x)}\left(c + \int b(x)e^{-A(x)}dx\right),\ A' = a` },
    { title: 'Complex roots', latex: r`\lambda = a \pm bi:\ e^{ax}\cos bx,\ e^{ax}\sin bx` },
  ],
};
