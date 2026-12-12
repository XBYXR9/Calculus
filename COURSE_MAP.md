# COURSE_MAP - Analysis / Calculus (INHN0014), TUM Campus Heilbronn, WS 2026/27

Lecturer: Prof. Dr. Hartwig Anzt. Source files read: lecture chapters 1 to 6 (2026 version),
the full lecture script "Calculus 24/25 notes" (chapters 0 to 13), exercise sheets 1 to 6,
bonus test 1 with sample solution. The "Binder" PDF is a scanned graded retake exam with no
extractable text (it also contains another student's personal data, so it is not copied
anywhere into the app).

## Numbering note

The 2026 chapter files number things like this: 1 Ordering axioms, 2 Extrema, 3 Absolute value
and metric, 4 Sequences, 5 Series, 6 Power series. The 24/25 script has an extra chapter
"Natural numbers / induction" (4), so from sequences on its numbers are one higher
(sequences = 5, series = 6, power series = 7, limits of functions = 8, continuity = 9,
derivatives = 10, higher dimensions = 11, integration = 12, ODEs = 13).
The app uses the 2026 numbers for chapters 1 to 6 (for example "Thm 4.12 (iv)") and, for the
later chapters that are not released yet, names plus the 24/25 number marked "(24/25)".
The 2026 table of contents also lists "14 Periodic functions and Fourier series"; that chapter
is not in any file yet.

Style of the exam (from the bonus test and the sheets): proofs written in the lecture's own
style, "prove or disprove", finding sup/inf/max/min with justification, metric space proofs,
ordered-field inequality proofs where every step cites a numbered property, absolute value
inequalities by case split, convergence of sequences and series with a named test, radius and
interval of convergence. Allowed: one A4 double-sided cheat sheet.

---

## Chapter 0 - Toolbox and recap of linear algebra

Toolbox: exponentiation rules; factorial; binomial coefficients and Pascal's rule
C(n,k) + C(n,k-1) = C(n+1,k); a^(n+1) - b^(n+1) = (a-b) sum a^(n-k) b^k; binomial theorem;
**Bernoulli's inequality** (x >= -1: (1+x)^n >= 1 + nx) **with proof by induction**; n-th roots;
rational powers.

Recap: algebraic structure, associative, commutative (Def 0.1, Ex 0.2 incl. the mean operation
(x+y)/2 being commutative but not associative); semigroup, monoid, group, Abelian group
(Def 0.3, Ex 0.4 incl. Z/2Z); **injective, surjective, bijective** (Def 0.5); S(X) with
composition is a group; **field** (Def 0.6); complex numbers as R x R with
(a1,b1)(a2,b2) = (a1a2 - b1b2, a1b2 + a2b1), inverse (a/(a^2+b^2), -b/(a^2+b^2)), i, Re, Im,
conjugate, |z|, polar form; vector space (Def 0.8), subspace criterion (Thm 0.9), linear maps,
homomorphism / isomorphism / endomorphism / automorphism (Def 0.12, Ex 0.13).

Exercises: Bonus 1 P1 (prove R(X), the rational functions, is a field: closure, neutral elements,
inverses).

## Chapter 1 - Ordering axioms

- Def 1.1 ordered field (trichotomy, x>0 and y>0 => x+y>0, xy>0).
- Def 1.2 the relations >, <, >=, <=.
- Ex 1.3: R ordered; C is not (i^2 = -1 < 0); Z2 is not (1+1 = 0).
- Def 1.4 Archimedean ordered field: for x, y > 0 there is n with nx > y. Ex 1.5: Q, R.
- Def 1.6 max/min of two elements.
- **Thm 1.7** (1.7.1 trichotomy, 1.7.2 transitivity, 1.7.3 shifting, 1.7.4 mirroring,
  1.7.5 adding inequalities, 1.7.6 scaling by a > 0, 1.7.7 0 <= x < y and 0 <= a < b => ax < by,
  1.7.8 scaling by a < 0 flips, 1.7.9 x != 0 => x^2 > 0 so 1 > 0, 1.7.10 x > 0 <=> 1/x > 0,
  1.7.11 0 < x < y => 1/x > 1/y, 1.7.12 floor and ceil, 1.7.13 for every eps > 0 there is n
  with 1/n < eps). All with proofs.

Exercises: Sheet 1 T1.1 (a^2 > 0, n > 0, smallest field has 2 elements, a < a + 1/n < b);
Sheet 1 P1.1 (computable numbers are an Archimedean ordered field that is not complete);
Bonus 1 P1b/c (order on R(X), not Archimedean); Bonus 1 P4 (inequality proofs citing each
property; "find the first wrong step": multiplying by -2 without flipping).

## Chapter 2 - Extrema

- Def 2.1 bounded above/below, upper/lower bound, **supremum, infimum, maximum, minimum**.
- **Def 2.2 completeness axiom.** Ex 2.3: R complete; **Q not complete** ({x in Q: x^2 < 2},
  proof via the smaller upper bound (y^2+2)/(2y)).
- **Thm 2.4** sup(X+Y) = sup X + sup Y (proof by two inequalities, this was Bonus 1 P2 word for
  word); sup(lambda X) = lambda sup X for lambda > 0 (proof by contradiction); X subset Y =>
  sup X <= sup Y.
- Ex 2.5: M = {1/n}: sup = max = 1, inf = 0, no minimum.
- Def 2.6 sup(empty) = -inf, sup = +inf if unbounded. Def 2.8 intervals.

Exercises: Sheet 1 T1.2 (A = {(n^2-1)/n^2}, B = [-pi, inf)); Bonus 1 P5 (S = {(-1)^n + 2/n},
standard intervals).

## Chapter 3 - Absolute value and metric

- Def 3.1 |x|. **Thm 3.2**: |x| >= 0 and = 0 iff x = 0; |xy| = |x||y|; **triangle inequality**;
  |x/y| = |x|/|y|; **reverse triangle inequality** |x - y| >= ||x| - |y||. With proofs.
- **Def 3.3 metric** (d(x,y) = 0 iff x = y, symmetry, triangle inequality); metric space.
- Thm 3.4 d >= 0 (proof from the three axioms).
- Ex 3.5: |x - y| on R and C; discrete metric; inner products, norms, induced metric; max norm.

Exercises: Sheet 1 T1.3 (d/(1+d) is a metric and < 1); Sheet 1 P1.1d; Bonus 1 P3 (first-
disagreement metric on bit strings, an ultrametric); Bonus 1 P6 (|2x-1| + |x+2| <= 7 by cases,
smallest |x - y| given |x| = 7, |y| = 4).

## Chapter 4 - Sequences (24/25: ch. 5, plus ch. 4 Natural numbers / induction)

- Induction (24/25 ch. 4: inductive set, Thm 4.3, Thm 4.4 proof by induction).
- Def 4.1 sequence; Ex 4.2; Def 4.3 bounded sequence, sup/inf of a sequence.
- **Def 4.5 convergence** (for all eps > 0 there is n0 with d(a_n, a) < eps for all n >= n0).
  Ex 4.6 1/n -> 0.
- Def 4.7 divergent, improper convergence to +-inf. Ex 4.8 incl. **(-1)^n diverges** (proof by
  contradiction with eps = 1/2 and the triangle inequality).
- **Thm 4.9 convergent => bounded** (proof with eps = 1, K = max{...}).
- **Thm 4.12** (i) |a_n - a| <= alpha_n -> 0 => a_n -> a; (ii) limit laws (abs, sum, scalar,
  product, reciprocal); (iii) a_n <= b_n => a <= b; (iv) **squeeze theorem**. Remark 4.13:
  a_n < b_n does not give a < b. Ex 4.14 divide by the highest power.
- Def 4.15 monotone. **Thm 4.16 monotone + bounded => convergent** (limit = sup / inf).
- Ex 4.17; **Ex 4.18 x^n** -> 0 for |x| < 1, 1 for x = 1, divergent otherwise (Bernoulli).
- Def 4.19 subsequence; Def 4.21 accumulation point, L(a_n); Def 4.22 balls;
  Thm 4.23 accumulation point iff infinitely many terms in every ball; Remark 4.24.
- **Thm 4.25 Bolzano-Weierstrass** (proof by interval halving).
- **Def 4.26 Cauchy sequence; Thm 4.27 convergent => Cauchy, and in R Cauchy => convergent.**
  Remark 4.28 Heron's sequence is Cauchy in Q but has no limit in Q.
- Important limits: **n^(1/n) -> 1 (Ex 4.30), c^(1/n) -> 1 (Ex 4.31)**, geometric sum (Ex 4.32),
  **e = lim (1+1/n)^n = sum 1/k! (Ex 4.33, Def 4.34)**.
- limsup / liminf: used in the root test (24/25 Lemma 6.15) and Cauchy-Hadamard.

Exercises: Sheet 2 (uniqueness of the limit, sqrt(n) differences, n!/n^n, (1+1/n^2)^n with
Bernoulli, convergence in R^K and in matrix spaces, limit points form an interval);
Sheet 3 (recursive sequence x_{n+2} = x_n^2 x_{n+1} - x_n^2 + 1: bounds, monotone, limit;
(n+2)/(n^2+1) -> 0 by eps-N, limit laws, squeeze, monotone convergence and Cauchy;
limits involving e; Heron's method with AM-GM; Cauchy in matrix spaces);
Sheet 4 T4.1-T4.2 (even/odd subsequences, "one accumulation point => convergent?" (false,
counterexample a_n = n for odd n), Cauchy check of (-1/2)^n and b_{n+1} = 1 + 1/b_n).

## Chapter 5 - Series (24/25: ch. 6)

- Def 5.1 partial sums, convergence of a series. **Harmonic series diverges** (5.2).
  Telescoping series sum 1/(k(k+1)) = 1 (5.3). **Geometric series** (5.4).
- **Thm 5.5 term test** (sum converges => a_n -> 0), Cauchy criterion for series.
- **Thm 5.6 Leibniz criterion** (monotonically decreasing null sequence => alternating series
  converges). Ex 5.7 alternating harmonic series.
- Def 5.8 absolute convergence; Ex 5.9; **Thm 5.10 absolutely convergent => convergent**,
  triangle inequality for series.
- **Thm 5.11 comparison test** (majorant and minorant). Ex 5.12, 5.13.
- **Thm 5.15 root test** (with limsup), **Thm 5.17 ratio test, Cor 5.18** limit version.
  Ex 5.16: both inconclusive for 1/n and 1/n^2.
- Def 5.19 rearrangement; **Thm 5.21** (absolutely convergent => every rearrangement converges
  to the same value); **Ex 5.22** the alternating harmonic series has a divergent rearrangement.
- **Def 5.23 Cauchy product**, product theorem for absolutely convergent series.
- **Def 5.24 exponential function** exp(x) = sum x^n/n!, exp(x+y) = exp(x)exp(y), exp(0) = 1,
  exp(1) = e.

Sheets also use: **limit comparison test, Cauchy condensation test** (Sheet 4 P4.1: sum 1/n^s
converges iff s > 1), integral-style test for sum 1/(k (ln k)^alpha) (Sheet 5 T5.1b),
D'Alembert (ratio limit => root limit), the "convergence tests map" flowchart (Sheet 5 T5.2),
Riemann rearrangement theorem (Sheet 5 P5.1), abs. convergent times bounded (Sheet 6 T6.1).

## Chapter 6 - Power series (24/25: ch. 7)

- **Def 6.1 power series, alpha = limsup |a_n|^(1/n), radius r = 1/alpha (Cauchy-Hadamard).**
- **Thm 6.2**: r = 0 only x0; r = inf everywhere absolutely; |x - x0| < r converges absolutely,
  > r diverges, **no statement on the boundary** (proof via root test).
- Ex 6.3 geometric, **Ex 6.4 sum x^n/n: r = 1, diverges at 1, converges at -1 (Leibniz).**
- **Thm 6.5 ratio formula r = lim |a_n / a_(n+1)|.**
- Ex 6.6 cos and sin as power series, symmetry, addition theorems, cos^2 + sin^2 = 1.

Exercises: Sheet 5 P5.2; Sheet 6 T6.2-T6.3, P6.1 (radius and interval incl. endpoints, gap
series like sum 2^n x^(n^2), x + x^2 + x^4 + ..., n! x^(2n)/n^n).

## Chapter 7 - Limits of functions (24/25: ch. 8)

- Def 8.1 accumulation point of a set; Lemma 8.3 (every ball contains points of D \ {x0}).
- **Def 8.4 limit of a function via sequences** (sequence criterion). Remark 8.5 f(x0) does not
  matter. Ex 8.6 one-sided limits.
- **Thm 8.7 (i) eps-delta characterisation** (with proof both directions), (iii) Cauchy criterion.
- **Thm 8.8 limit laws and squeeze for functions.**

## Chapter 8 - Continuity (24/25: ch. 9)

- **Def 9.1 continuity via sequences**; Ex 9.2. **Thm 9.3 eps-delta continuity;
  continuous iff lim f(x) = f(x0).**
- Thm 9.4 sums/products/quotients continuous, C(D) vector space; **Thm 9.6 composition.**
- Thm 9.7 power series are continuous; **Ex 9.9 sin(x)/x -> 1.**
- **Thm 9.10 Intermediate value theorem** (proof via sup of M = {f <= y0}); Cor 9.11 zeros;
  Ex 9.12 exp(R) = (0, inf).
- Def 9.13 closed, compact; **Thm 9.14 compact iff closed and bounded (Heine-Borel in R)**.
- **Thm 9.17 continuous image of compact is compact; extreme value theorem (min and max
  attained).** Thm 9.18 image of an interval is an interval, f([a,b]) = [A,B].
- Def 9.19 monotone functions; Def 9.20 inverse function; **Thm 9.21 inverse of continuous
  strictly monotone is continuous**; Def 9.22 ln; Thm 9.23 ln properties; a^x := e^(x ln a).
- **Def 9.25 uniform continuity** (sequence and eps-delta form; delta depends only on eps).
  **Thm 9.26 continuous on compact => uniformly continuous** (proof by contradiction).
  **Def 9.27 Lipschitz**, Remark 9.28 Lipschitz => uniform => continuous, Ex 9.29 x^2 on [0,1]
  vs [0, inf), sqrt(x).

## Chapter 9 - Derivatives (24/25: ch. 10)

- **Def 10.1 derivative as limit of difference quotient.** Ex 10.2: |x| not differentiable at 0;
  **(x^n)' = n x^(n-1) from the definition**; (e^x)' = e^x.
- **Thm 10.3 differentiable => continuous** (with proof; converse false).
- **Thm 10.4 sum, product, quotient rule** (quotient rule proved).
- **Thm 10.5 inverse function rule**; **Thm 10.6 chain rule** (proof with the auxiliary
  function g~). Ex 10.7: (ln x)' = 1/x, (x^alpha)' = alpha x^(alpha-1), sqrt.
- Def 10.8 inner point, local/global extrema; **Thm 10.9 local extremum at inner point =>
  f'(x0) = 0** (Fermat, not named in the lecture).
- **Thm 10.10 Mean value theorem** (proof with g(x) = f(x) - f(a) - slope (x - a); Rolle's
  argument appears inside the proof, Rolle is not stated separately).
- Cor 10.11 f' = 0 <=> constant; f' = f <=> f = c e^x. **Thm 10.12 monotonicity from f'.**
- **Thm 10.13 l'Hospital** (0/0 and inf/inf, at a or b; Ex 10.14 incl. a case where the
  hypotheses fail: lim ln(x)/x at 1 is not 0/0).
- Thm 10.15 power series differentiate termwise, same radius; Ex 10.16 sin' = cos, cos' = -sin.
- Def 10.17 tan, arctan, (arctan x)' = 1/(1+x^2).
- Def 10.18 higher derivatives, C^n, C^inf; Ex 10.19 x^(3/2) sin(1/x) differentiable but not C^1.
- Thm 10.20 coefficients a_k = f^(k)(x0)/k!. **Def 10.21 Taylor series. Thm 10.23 Taylor's
  theorem with Lagrange remainder.**

Not in the lecture as separate theorems: Rolle, Cauchy MVT, convexity / inflection points,
curve sketching recipe, optimization word problems. They are standard exam tools, so the app
teaches curve sketching and convexity as applications of Thm 10.12 and labels them
"not a lecture theorem".

## Chapter 10 - Derivatives in higher dimensions (24/25: ch. 11)

- Def 11.1 partial derivative; Ex 11.2 xy/(x^2+y^2) has partials at 0 but is not continuous.
- Def 11.3 gradient; Def 11.5 higher partials; Def 11.7 C^m; **Thm 11.8 Schwarz.**
- **Def 11.9 (total) differentiability; Thm 11.10 differentiable => continuous and partially
  differentiable, derivative = gradient; Ex 11.11 partials exist but not differentiable.**
- Thm 11.12 continuous partials => differentiable.
- **Def 11.13 Hessian**, Ex 11.15 Taylor in R^n.
- **Thm 11.17 critical points: grad = 0; Hessian positive definite => min, negative definite =>
  max, indefinite => saddle**; Ex 11.18 x^4 + y^4 (test inconclusive), x^2 - y^2 (saddle).
- Def 11.19 Jacobi matrix; Ex 11.20.

## Chapter 11 - Integration (24/25: ch. 12)

- **Def 12.1 decomposition, lower and upper Riemann sums; Def 12.2 Riemann integrable.**
  Ex 12.3 constant function; **Dirichlet function not integrable.**
- Thm 12.4 monotonicity and linearity of the integral; **Thm 12.5 Riemann criterion
  (S(Z) - s(Z) < eps)**; **Thm 12.6 monotone => integrable** (proof); **Thm 12.7 continuous
  => integrable** (proof with uniform continuity).
- Def 12.8 antiderivative; **Thm 12.10 1st FTC** (proof with MVT on each subinterval).
  Remark 12.13 integrable without antiderivative and vice versa.
- Thm 12.14 additivity over intervals. Ex 12.15 pointwise limit vs integral fails.
- **Def 12.16 uniform convergence; Thm 12.17 limit and integral commute under uniform
  convergence.** Ex 12.18 integrate power series termwise.
- Thm 12.19 Lipschitz composition, |f| integrable and triangle inequality for integrals,
  products, 1/g.
- **Thm 12.21 2nd FTC** (F(x) = int_a^x f is Lipschitz, F' = f if f continuous; proof).
  Cor 12.22.
- **Thm 12.25 partial integration** (Ex 12.26 ln x, x e^x, bad choice of parts).
- **Thm 12.27 substitution rule** (Ex 12.29 (e^(2x)+1)/e^x, sqrt(1 - x^2) with x = sin t).
- Thm 12.30 finitely many discontinuities still integrable.
- **Def 12.31 / 12.34 improper integrals**, Ex 12.33 **int_1^inf x^(-alpha) converges iff
  alpha > 1, int_0^1 x^(-alpha) iff alpha < 1**, int sin diverges; Ex 12.35 int x dx over R
  diverges although symmetric limits are 0.
- Thm 12.36 Cauchy criterion; Ex 12.37 int sin(x)/x converges; **Def 12.38 absolute
  convergence; Thm 12.39 comparison test for integrals**; Ex 12.40.

Not in the lecture: partial fractions and trig integral tricks are not stated as theorems; the
app trains them as practice for substitution and partial integration only.

## Chapter 12 - Introduction to differential equations (24/25: ch. 13)

- Def 13.1 first-order ODE, IVP, solution. Ex 13.2 y' = xy.
- **Thm 13.3 separation of variables** (with proof via inverse functions). Ex 13.5 three IVPs
  incl. the domain of the solution.
- **Def 13.6 linear first-order ODE, homogeneous / non-homogeneous; Thm 13.7 (y = c e^(Phi),
  y = y_p + y_h, variation of parameters, uniqueness); Cor 13.9 solution formula.**
  Ex 13.8, 13.10.
- **Def 13.11 linear ODE of order n with constant coefficients; Thm 13.13 (solution space
  dimension n, fundamental system); characteristic polynomial recipe (real roots e^(lambda x),
  x e^(lambda x) for multiplicity, complex roots e^(ax) cos(bx), e^(ax) sin(bx)); ansatz for
  the particular solution (polynomial, e^(mx)).**

## Chapter 13 - Periodic functions and Fourier series (only in the 2026 table of contents)

Not released yet. The app has a short placeholder module with the standard definitions
(periodic function, trigonometric polynomial, Fourier coefficients) clearly marked
"check against your lecture when chapter 13 is out".

---

## Exercise types (what the exam can ask)

| Type | Where |
|---|---|
| Prove a structure is a field / ordered field / Archimedean | Sheet 1 T1.1, P1.1; Bonus P1 |
| Prove an inequality citing ordered-field properties; spot the wrong step | Bonus P4 |
| Determine sup, inf, max, min of a set and justify | Sheet 1 T1.2; Bonus P5 |
| Prove sup(X+Y) = sup X + sup Y and similar | Thm 2.4; Bonus P2 |
| Prove something is a metric | Sheet 1 T1.3; Bonus P3 |
| Solve absolute value inequalities by cases | Bonus P6 |
| Convergence of a sequence: eps-N, limit laws, squeeze, monotone + bounded, Cauchy | Sheets 2, 3, 4 |
| Recursive sequences: bounds by induction, monotone, limit from the fixed point | Sheet 3 T3.1, P3.1 |
| Limits involving e | Sheet 3 T3.3 |
| Subsequences and accumulation points, prove or disprove | Sheet 4 T4.1 |
| Series: pick a test and carry it out (ratio, root, Leibniz, comparison, limit comparison, condensation, term test) | Sheets 4, 5 |
| Rearrangements, Cauchy product, absolute vs conditional | Sheet 5 P5.1, Sheet 6 T6.1 |
| Radius and interval of convergence incl. endpoints and gap series | Sheet 6 |
| eps-delta limits and continuity, IVT, compactness, uniform continuity, Lipschitz | Ch 7, 8 (24/25 sheets) |
| Derivatives, MVT, l'Hospital, Taylor with remainder | Ch 9 |
| Gradient, Hessian, classify critical points | Ch 10 |
| Riemann sums, FTC, substitution, partial integration, improper integrals | Ch 11 |
| Separable ODEs, linear first order, constant coefficients | Ch 12 |

---

## Final module list (built in the app)

| # | Module | Lecture |
|---|---|---|
| 1 | Language of math: logic, quantifiers, negation, proof methods, induction, sums, binomial theorem, Bernoulli | Toolbox, 24/25 ch. 4 |
| 2 | Algebraic structures and fields: groups, fields, injective/surjective/bijective, complex numbers | Ch 0 |
| 3 | Ordered fields: axioms, Thm 1.7, Archimedean | Ch 1 |
| 4 | Supremum and infimum, completeness, Thm 2.4 | Ch 2 |
| 5 | Absolute value and metric spaces, triangle inequality, absolute value inequalities | Ch 3 |
| 6 | Sequences: eps-N, limit laws, squeeze, monotone convergence, subsequences, Bolzano-Weierstrass, Cauchy, recursive sequences, important limits, e | Ch 4 |
| 7 | Series: geometric, harmonic, term test, Leibniz, comparison, limit comparison, root, ratio, condensation, absolute convergence, rearrangement, Cauchy product, exp | Ch 5 |
| 8 | Power series: Cauchy-Hadamard, ratio formula, interval with endpoints, exp/sin/cos | Ch 6 |
| 9 | Limits of functions: sequence criterion, eps-delta, one-sided, limit laws | Ch 7 (24/25: 8) |
| 10 | Continuity: eps-delta, IVT (bisection), compactness, extreme values, inverse functions, ln and a^x, uniform and Lipschitz continuity | Ch 8 (24/25: 9) |
| 11 | Differentiation: definition, rules, chain, inverse, the function zoo, differentiable => continuous | Ch 9a (24/25: 10) |
| 12 | Mean value theorem and applications: local extrema, MVT, monotonicity, l'Hospital, curve sketching | Ch 9b |
| 13 | Taylor: power series derivatives, Taylor series, Lagrange remainder, error estimates | Ch 9c |
| 14 | Several variables: partial derivatives, gradient, Schwarz, differentiability, Hessian, extrema, Jacobian | Ch 10 (24/25: 11) |
| 15 | Riemann integral and the fundamental theorems | Ch 11a (24/25: 12) |
| 16 | Integration techniques: partial integration, substitution (+ partial fractions practice) | Ch 11b |
| 17 | Improper integrals and the link to series | Ch 11c |
| 18 | Differential equations: separation of variables, linear first order, constant coefficients | Ch 12 (24/25: 13) |
| 19 | Fourier series (placeholder until the chapter is released) | Ch 13 (ToC 2026) |
| 20 | Exam training: timed sets, flashcards, prove-it-from-scratch, mock exam | all |

Dropped from the original request because the lecture does not teach them as theorems: Rolle
and Cauchy MVT as separate theorems, AM-GM (only a hint on Sheet 3), hyperbolic functions,
optimization word problems. Added because the lecture teaches them: algebraic structures and
fields, metric spaces, several-variable differentiation, ODEs, uniform convergence of
function sequences, Fourier (placeholder).
