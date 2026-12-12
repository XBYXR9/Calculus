import type { Module } from '../types';

const r = String.raw;

export const multivar: Module = {
  id: 'multivar',
  number: 14,
  title: 'Derivatives in several variables',
  short: 'Several variables',
  lecture: 'Ch. 10 Derivatives in higher dimensions (24/25: ch. 11)',
  summary: r`For $f(x, y)$ you can walk in the $x$ direction or the $y$ direction: **partial derivatives**. Collect them in the **gradient**. Second partials form the **Hessian**, which classifies critical points: minimum, maximum or saddle.`,
  topics: [
    {
      id: 'partials',
      title: 'Partial derivatives and gradient',
      pages: [
        { kind: 'analogy', title: 'A hiker on a mountain', body: r`Standing on a mountain $z = f(x, y)$, $\frac{\partial f}{\partial x}$ is the slope if you walk due east, $\frac{\partial f}{\partial y}$ the slope due north. The gradient $\nabla f$ points uphill, in the steepest direction. At a summit, a valley floor or a mountain pass, it is zero.` },
        { kind: 'formal', title: 'Def 11.1 to 11.10 (24/25)', body: r`$\frac{\partial f}{\partial x_i}(x) = \lim_{h \to 0} \frac{f(x + h e_i) - f(x)}{h}$: differentiate in $x_i$, treat the other variables as constants.
$\nabla f = \left(\frac{\partial f}{\partial x_1}, \dots, \frac{\partial f}{\partial x_n}\right)$.
**Thm 11.8 (Schwarz)** $f \in C^2 \Rightarrow \frac{\partial^2 f}{\partial x \partial y} = \frac{\partial^2 f}{\partial y \partial x}$.
**Def 11.9** $f$ (totally) differentiable at $x_0$: $f(x_0 + h) = f(x_0) + \nabla f(x_0) \cdot h + o(|h|)$. Differentiable $\Rightarrow$ continuous and partially differentiable (Thm 11.10); continuous partials $\Rightarrow$ differentiable (Thm 11.12). Partials alone are not enough: $\frac{xy}{x^2 + y^2}$ (Ex 11.2) has partials at 0 but is not even continuous.` },
        { kind: 'example', title: 'Gradient', body: r`$f(x, y) = x^2 y + e^{xy}$: $f_x = 2xy + y e^{xy}$, $f_y = x^2 + x e^{xy}$. At $(1, 0)$: $\nabla f = (0, 2)$.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Partial derivative.', challenge: {
          id: 'yt-partial', type: 'expr', title: 'Partial in y', vars: ['x', 'y'],
          prompt: r`$f(x, y) = x^3 y^2 + \sin(xy)$. Compute $\frac{\partial f}{\partial y}$.`, answer: '2x^3*y + x*cos(x*y)',
          hints: ['Treat $x$ as a constant.', '$\\partial_y (x^3 y^2) = 2x^3 y$.', '$\\partial_y \\sin(xy) = x \\cos(xy)$.'],
          solution: '$2x^3 y + x\\cos(xy)$.', examTip: 'Chain rule: the inner derivative with respect to $y$ is $x$.',
        } },
      ],
    },
    {
      id: 'hessian',
      title: 'Hessian and critical points',
      pages: [
        { kind: 'analogy', title: 'Bowl, dome, saddle', body: r`At a flat point the surface looks like a bowl (minimum), a dome (maximum) or a horse saddle (up in one direction, down in another). The Hessian is the "second derivative" that tells them apart.` },
        { kind: 'formal', title: 'Def 11.13, Thm 11.17 (24/25)', body: r`$$H_f = \begin{pmatrix} f_{xx} & f_{xy} \\ f_{yx} & f_{yy} \end{pmatrix}$$
**Thm 11.17** $\nabla f(x_0) = 0$ and $H_f(x_0)$ positive definite $\Rightarrow$ local min; negative definite $\Rightarrow$ local max; indefinite $\Rightarrow$ saddle point.
For $2 \times 2$: $\det H > 0$, $f_{xx} > 0$: min. $\det H > 0$, $f_{xx} < 0$: max. $\det H < 0$: saddle. $\det H = 0$: no decision (Ex 11.18: $x^4 + y^4$).` },
        { kind: 'example', title: 'Classify', body: r`$f = x^2 + xy + y^2 - 3x$: $\nabla f = (2x + y - 3, x + 2y) = 0 \Rightarrow (x, y) = (2, -1)$. $H = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$, $\det = 3 > 0$, $f_{xx} = 2 > 0$: minimum.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Classify.', challenge: {
          id: 'yt-saddle', type: 'choice', title: 'Classify (0,0)',
          prompt: r`$f(x, y) = x^2 - y^2$ at $(0, 0)$ is a ...`, options: ['local minimum', 'local maximum', 'saddle point', 'not critical'], correct: 2,
          hints: ['$\\nabla f = (2x, -2y)$, zero at the origin.', '$H = \\mathrm{diag}(2, -2)$.', '$\\det H = -4 < 0$.'],
          solution: 'Saddle point (indefinite Hessian).', examTip: 'Ex 11.18.',
        } },
      ],
    },
  ],
  remember: { prompt: 'How do you classify a critical point of f(x, y) with the Hessian?', answer: r`$\det H > 0, f_{xx} > 0$: min; $\det H > 0, f_{xx} < 0$: max; $\det H < 0$: saddle; $\det H = 0$: no decision.` },
  stuck: {
    visual: 'Imagine slicing the surface along the x direction and along the y direction. Two parabolas opening up: bowl. One up, one down: saddle.',
    algebraic: 'For a partial derivative, freeze every other variable into a number and differentiate as usual.',
  },
  challenges: [
    { id: 'mv-fx', type: 'expr', title: 'Partial in x', exam: true, vars: ['x', 'y'], answer: 'y*exp(x*y) + 2x/(x^2 + y^2)',
      prompt: r`$\frac{\partial}{\partial x}\left(e^{xy} + \ln(x^2 + y^2)\right)$`, hints: ['Treat $y$ as constant.', '$\\partial_x e^{xy} = y e^{xy}$.', '$\\partial_x \\ln(x^2+y^2) = \\frac{2x}{x^2+y^2}$.'], solution: '$y e^{xy} + \\frac{2x}{x^2+y^2}$.', examTip: 'Chain rule, inner derivative in $x$.' },
    { id: 'mv-fxy', type: 'expr', title: 'Mixed partial', vars: ['x', 'y'], answer: '6x*y^2 + 1',
      prompt: r`$f = x^2 y^3 + xy$. Compute $f_{xy} = \frac{\partial^2 f}{\partial y \partial x}$.`, hints: ['$f_x = 2xy^3 + y$.', 'Then differentiate in $y$.', '$6xy^2 + 1$.'], solution: '$6xy^2 + 1$ (Schwarz: same as $f_{yx}$).', examTip: 'Check with Schwarz.' },
    { id: 'mv-crit', type: 'choice', title: 'Classify', exam: true,
      prompt: r`$f(x, y) = x^3 - 3x + y^2$. The critical point $(1, 0)$ is ...`, options: ['local min', 'local max', 'saddle'], correct: 0,
      hints: ['$\\nabla f = (3x^2 - 3, 2y)$.', '$H = \\mathrm{diag}(6x, 2)$.', 'At $(1,0)$: $\\mathrm{diag}(6, 2)$.'], solution: 'Positive definite: local minimum. $(-1, 0)$ is a saddle.', examTip: 'Write down $H$ and its determinant.' },
    { id: 'mv-crit2', type: 'choice', title: 'Classify again',
      prompt: r`$f(x, y) = x^3 - 3x + y^2$. The critical point $(-1, 0)$ is ...`, options: ['local min', 'local max', 'saddle'], correct: 2,
      hints: ['$H = \\mathrm{diag}(6x, 2)$.', 'At $(-1,0)$: $\\mathrm{diag}(-6, 2)$.', '$\\det < 0$.'], solution: 'Saddle.', examTip: 'Different signs on the diagonal: saddle.' },
    { id: 'mv-x4', type: 'choice', title: 'Inconclusive',
      prompt: r`For $f = x^4 + y^4$ at $(0,0)$ the Hessian test ...`, options: ['shows a min', 'shows a max', 'gives no decision, but (0,0) is a min', 'shows a saddle'], correct: 2,
      hints: ['$H(0,0) = 0$.', 'Determinant 0: no decision.', 'But $f \\ge 0 = f(0,0)$.'], solution: 'No decision from the Hessian; directly $f \\ge 0$, so min (Ex 11.18).', examTip: 'When the test fails, argue directly.' },
    { id: 'mv-diff-tf', type: 'truefalse', title: 'Partials => differentiable?', isTrue: false,
      prompt: r`If all partial derivatives of $f: \mathbb{R}^2 \to \mathbb{R}$ exist at $0$, then $f$ is continuous at $0$.`, explanation: 'xy/(x^2 + y^2) (Ex 11.2) has both partials 0 at the origin, but along y = x it equals 1/2.',
      hints: ['Ex 11.2.', 'Along the axes $f = 0$.', 'Along $y = x$: $\\frac12$.'], solution: 'False.', examTip: 'Thm 11.12 needs continuous partials.' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-schwarz', kind: 'theorem', name: 'Schwarz (Thm 11.8, 24/25)', statement: r`If $f \in C^2$, then $\partial_x \partial_y f = \partial_y \partial_x f$.`, hypotheses: ['f twice continuously differentiable'], keyPhrases: [['C^2', 'twice continuously'], ['\\partial_x \\partial_y', 'f_xy', 'f_{xy}']], source: 'Thm 11.8 (24/25)' },
    { id: 'fc-hessian', kind: 'theorem', name: 'Critical points (Thm 11.17, 24/25)', statement: r`$\nabla f(x_0) = 0$; $H_f(x_0)$ positive definite: local min; negative definite: local max; indefinite: saddle.`, hypotheses: ['f in C^2', 'gradient zero'], keyPhrases: [['\\nabla f', 'gradient'], ['positive definite'], ['indefinite', 'saddle']], source: 'Thm 11.17 (24/25)' },
  ],
  formulas: [
    { title: '2x2 test', latex: r`\det H = f_{xx}f_{yy} - f_{xy}^2` },
  ],
};
