import type { Module } from '../types';

const r = String.raw;

export const fourier: Module = {
  id: 'fourier',
  number: 19,
  title: 'Periodic functions and Fourier series (preview)',
  short: 'Fourier',
  lecture: 'Ch. 13 (listed in the 2026 table of contents, notes not released yet)',
  placeholder: true,
  summary: r`**Preview, check against your lecture once chapter 13 is out.** A periodic function can be built from sines and cosines of different frequencies, like a chord from single notes. The Fourier coefficients say how much of each frequency is inside.`,
  topics: [
    {
      id: 'basics',
      title: 'Standard definitions',
      pages: [
        { kind: 'analogy', title: 'A chord from notes', body: r`A piano chord is a sum of pure tones. A Fourier series writes a periodic function as a sum of pure waves $\cos(kx)$ and $\sin(kx)$. The coefficients are the volumes of each tone.` },
        { kind: 'formal', title: 'Standard definitions (not yet from the lecture)', body: r`$f$ is $T$-periodic if $f(x + T) = f(x)$ for all $x$. For $2\pi$-periodic integrable $f$:
$$a_k = \frac1\pi \int_{-\pi}^{\pi} f(x)\cos(kx)\,dx,\quad b_k = \frac1\pi \int_{-\pi}^{\pi} f(x)\sin(kx)\,dx,$$
$$f(x) \sim \frac{a_0}{2} + \sum_{k=1}^\infty \big(a_k\cos(kx) + b_k\sin(kx)\big).$$
Even $f$: all $b_k = 0$. Odd $f$: all $a_k = 0$.` },
        { kind: 'example', title: 'Orthogonality', body: r`$\int_{-\pi}^{\pi}\sin(kx)\cos(mx)dx = 0$ always, and $\int_{-\pi}^\pi \sin(kx)\sin(mx)dx = 0$ for $k \ne m$. This is why each coefficient can be computed separately.` },
        { kind: 'yourTurn', title: 'Your turn', body: 'Symmetry.', challenge: {
          id: 'yt-fourier', type: 'choice', title: 'Which vanish?',
          prompt: r`For $f(x) = x$ on $(-\pi, \pi)$, extended $2\pi$-periodically, which coefficients are all 0?`,
          options: ['all $a_k$', 'all $b_k$', 'none'], correct: 0,
          hints: ['Is $x$ even or odd?', 'Odd times cos (even) is odd.', 'Odd functions integrate to 0 over symmetric intervals.'],
          solution: '$f$ is odd, so all $a_k = 0$.', examTip: 'Check symmetry first: it halves the work.',
        } },
      ],
    },
  ],
  remember: { prompt: 'Formula for the Fourier coefficients of a 2 pi periodic function.', answer: r`$a_k = \frac1\pi\int_{-\pi}^\pi f\cos(kx)$, $b_k = \frac1\pi\int_{-\pi}^\pi f\sin(kx)$.` },
  stuck: {
    visual: 'Plot f and the first few partial sums of its Fourier series: each extra term adds a faster wiggle.',
    algebraic: 'Use symmetry (even/odd), then integration by parts for the polynomial times sin/cos integrals.',
  },
  challenges: [
    { id: 'four-b1', type: 'number', title: 'First coefficient', prompt: r`For $f(x) = x$ on $(-\pi, \pi)$: compute $b_1 = \frac1\pi \int_{-\pi}^{\pi} x \sin x\,dx$.`, answer: '2',
      hints: ['Parts: $\\int x \\sin x = -x\\cos x + \\sin x$.', 'Evaluate from $-\\pi$ to $\\pi$: $2\\pi$.', 'Divide by $\\pi$.'], solution: '$b_1 = 2$.', examTip: 'In general $b_k = \\frac{2(-1)^{k+1}}{k}$.' },
    { id: 'four-period', type: 'number', title: 'Period', prompt: r`What is the smallest period of $\sin(3x)$?`, answer: '2*pi/3',
      hints: ['$\\sin$ has period $2\\pi$.', '$3(x + T) = 3x + 2\\pi$.', '$T = \\frac{2\\pi}{3}$.'], solution: '$\\frac{2\\pi}{3}$.', examTip: 'Period of $\\sin(\\omega x)$ is $\\frac{2\\pi}{\\omega}$.' },
  ],
  proofs: [],
  flashcards: [
    { id: 'fc-periodic', kind: 'definition', name: 'Periodic function (standard)', statement: r`$f$ is $T$-periodic if $f(x + T) = f(x)$ for all $x$.`, keyPhrases: [['f(x + T) = f(x)', 'f(x+T)=f(x)', 'f(x+T) = f(x)']], source: 'Ch. 13 (preview)' },
  ],
  formulas: [
    { title: 'Fourier coefficients', latex: r`a_k = \frac1\pi\int_{-\pi}^{\pi} f(x)\cos(kx)dx,\ b_k = \frac1\pi\int_{-\pi}^{\pi} f(x)\sin(kx)dx` },
  ],
};
