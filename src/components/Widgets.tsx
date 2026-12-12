import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Plotter, Window, fitWindow, Marker } from './Plotter';
import { Slider } from './Slider';
import { Button, Dim, Row, Chip } from './ui';
import { colors, font } from '../theme';
import { toFn, riemannSums, bisection, integrate, numDerivative } from '../../lib/numeric';
import { toSeq, findN, checkN } from '../../lib/sequences';
import { checkDelta, bestDelta } from '../../lib/epsilonDelta';
import { taylorCoefficients, evalTaylor } from '../../lib/taylor';
import { partialSums } from '../../lib/series';
import type { WidgetName } from '../../content/types';

const r3 = (x: number) => (Number.isFinite(x) ? String(Math.round(x * 1000) / 1000) : String(x));

function Readout({ children }: { children: React.ReactNode }) {
  return <Text style={{ color: colors.textDim, fontSize: font.small, marginTop: 6, fontVariant: ['tabular-nums'] }}>{children}</Text>;
}

/** epsilon-N game: the tube around L, the dots a_n, and the N that wins. */
export function EpsNWidget({ f = '1/n', L = 0 }: { f?: string; L?: number }) {
  const a = useMemo(() => toSeq(f), [f]);
  const [eps, setEps] = useState(0.2);
  const [N, setN] = useState(3);
  const check = useMemo(() => checkN(a, L, eps, Math.round(N)), [a, L, eps, N]);
  const best = useMemo(() => findN(a, L, eps, 1e6), [a, L, eps]);
  const nMax = Math.max(30, Math.min(400, (best ?? 30) * 2));
  const dots: Marker[] = [];
  for (let n = 1; n <= nMax; n++) {
    const y = a(n);
    if (Number.isFinite(y)) dots.push({ x: n, y, r: 3, color: n >= N ? (Math.abs(y - L) < eps ? colors.good : colors.bad) : colors.textFaint });
  }
  const ys = dots.map((d) => d.y);
  const ymin = Math.min(L - 1.5 * eps, ...ys.slice(0, 50));
  const ymax = Math.max(L + 1.5 * eps, ...ys.slice(0, 50));
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? { xmin: 0, xmax: nMax + 1, ymin: ymin - 0.1 * (ymax - ymin), ymax: ymax + 0.1 * (ymax - ymin) };
  return (
    <View>
      <Plotter curves={[]} window={win} onWindowChange={setW} overlay={{ hband: [{ y0: L - eps, y1: L + eps, color: '#7c9cff33' }], hlines: [{ y: L, color: colors.accent, dashed: true }], vlines: [{ x: N, color: colors.warn }], dots }} height={260} />
      <Slider label="epsilon (tube half-width)" value={eps} min={0.001} max={1} log onChange={setEps} />
      <Slider label="your N" value={N} min={1} max={nMax} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
      <Readout>{check.ok ? `N = ${Math.round(N)} works: ${check.message}` : check.message}</Readout>
      <Readout>Smallest working N: {best ?? 'none found (maybe the limit is wrong?)'}</Readout>
    </View>
  );
}

/** epsilon-delta: choose delta for the given epsilon, see the escape point if it fails. */
export function EpsDeltaWidget({ f = 'x^2', a = 1, L: Lgiven }: { f?: string; a?: number; L?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const L = Lgiven ?? g(a);
  const [eps, setEps] = useState(0.5);
  const [delta, setDelta] = useState(0.3);
  const res = useMemo(() => checkDelta(g, a, L, eps, delta), [g, a, L, eps, delta]);
  const best = useMemo(() => bestDelta(g, a, L, eps), [g, a, L, eps]);
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? { xmin: a - 2, xmax: a + 2, ymin: L - 2.5, ymax: L + 2.5 };
  const markers: Marker[] = [{ x: a, y: L, color: colors.accent }];
  if (res.escape) markers.push({ x: res.escape.x, y: res.escape.fx, color: colors.bad, label: 'escapes' });
  return (
    <View>
      <Plotter
        curves={[{ f: g }]}
        window={win}
        onWindowChange={setW}
        markers={markers}
        overlay={{ hband: [{ y0: L - eps, y1: L + eps, color: '#7c9cff33' }], vband: [{ x0: a - delta, x1: a + delta, color: res.ok ? '#3ddc9733' : '#ff6b7a33' }] }}
        height={260}
      />
      <Slider label="epsilon" value={eps} min={0.01} max={2} log onChange={setEps} />
      <Slider label="delta" value={delta} min={0.001} max={2} log onChange={setDelta} color={colors.good} />
      <Readout>{res.ok ? `delta = ${r3(delta)} works for epsilon = ${r3(eps)}.` : res.message}</Readout>
      <Readout>Largest delta that works (numerically): about {r3(best)}</Readout>
    </View>
  );
}

export function BisectionWidget({ f = 'x^3 - x - 1', a = 1, b = 2 }: { f?: string; a?: number; b?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const run = useMemo(() => bisection(g, a, b, 25), [g, a, b]);
  const [step, setStep] = useState(0);
  const t = run.trace[Math.min(step, run.trace.length - 1)];
  const lo = step === 0 ? a : t?.lo ?? a;
  const hi = step === 0 ? b : t?.hi ?? b;
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? fitWindow(g, a - 0.5, b + 0.5);
  return (
    <View>
      <Plotter curves={[{ f: g }]} window={win} onWindowChange={setW} overlay={{ vband: [{ x0: lo, x1: hi, color: '#ffc85733' }], hlines: [{ y: 0, color: colors.plotAxis }] }} markers={[{ x: lo, y: g(lo), color: colors.bad }, { x: hi, y: g(hi), color: colors.good }]} height={240} />
      <Row style={{ marginTop: 8 }}>
        <Button small title="Halve" onPress={() => setStep((s) => Math.min(s + 1, run.trace.length))} />
        <Button small kind="secondary" title="Reset" onPress={() => setStep(0)} />
      </Row>
      <Readout>Step {step}: root in [{r3(lo)}, {r3(hi)}], width {r3(hi - lo)}. f(lo) = {r3(g(lo))}, f(hi) = {r3(g(hi))}.</Readout>
    </View>
  );
}

export function RiemannWidget({ f = 'x^2', a = 0, b = 1 }: { f?: string; a?: number; b?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const [n, setN] = useState(4);
  const [kind, setKind] = useState<'lower' | 'upper'>('lower');
  const sums = useMemo(() => riemannSums(g, a, b, Math.round(n)), [g, a, b, n]);
  const exact = useMemo(() => integrate(g, a, b), [g, a, b]);
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? fitWindow(g, a - 0.2 * (b - a), b + 0.2 * (b - a));
  const rects = sums.pieces.map((p) => ({ x0: p.x0, x1: p.x1, y0: 0, y1: kind === 'lower' ? p.m : p.M, fill: kind === 'lower' ? '#3ddc9744' : '#ff6b7a44', stroke: kind === 'lower' ? colors.good : colors.bad }));
  return (
    <View>
      <Plotter curves={[{ f: g }]} window={win} onWindowChange={setW} overlay={{ rects }} height={240} />
      <Row style={{ marginTop: 8 }}>
        <Chip label="lower sum" active={kind === 'lower'} onPress={() => setKind('lower')} color={colors.good} />
        <Chip label="upper sum" active={kind === 'upper'} onPress={() => setKind('upper')} color={colors.bad} />
      </Row>
      <Slider label="pieces n" value={n} min={1} max={64} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
      <Readout>s = {r3(sums.lower)}   S = {r3(sums.upper)}   S - s = {r3(sums.upper - sums.lower)}   integral = {r3(exact)}</Readout>
    </View>
  );
}

export function SecantWidget({ f = 'x^2', a = 1 }: { f?: string; a?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const [h, setH] = useState(1);
  const slope = (g(a + h) - g(a)) / h;
  const tangent = numDerivative(g, a);
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? fitWindow(g, a - 2, a + 2.5);
  return (
    <View>
      <Plotter
        curves={[{ f: g }, { f: (x) => g(a) + slope * (x - a), color: colors.curve2, width: 1.5 }, { f: (x) => g(a) + tangent * (x - a), color: colors.good, width: 1, dashed: true }]}
        window={win}
        onWindowChange={setW}
        markers={[{ x: a, y: g(a), color: colors.accent }, { x: a + h, y: g(a + h), color: colors.curve2 }]}
        height={240}
      />
      <Slider label="h (distance of the second point)" value={h} min={0.001} max={2} log onChange={setH} />
      <Readout>secant slope = {r3(slope)}   tangent slope f&apos;({a}) = {r3(tangent)}</Readout>
    </View>
  );
}

export function AccumulateWidget({ f = 'cos(x)', a = 0 }: { f?: string; a?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const [x, setX] = useState(1.5);
  const F = (t: number) => integrate(g, a, t, 1e-6);
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? { xmin: a - 1, xmax: a + 7, ymin: -2, ymax: 2 };
  return (
    <View>
      <Plotter curves={[{ f: g }, { f: F, color: colors.curve2 }]} window={win} onWindowChange={setW} overlay={{ area: { f: g, a: Math.min(a, x), b: Math.max(a, x), color: '#7c9cff44' }, vlines: [{ x, color: colors.warn, dashed: true }] }} markers={[{ x, y: F(x), color: colors.curve2, label: 'F(x)' }]} height={240} />
      <Slider label="upper limit x" value={x} min={a} max={a + 6.5} onChange={setX} />
      <Readout>F(x) = area so far = {r3(F(x))}   F&apos;(x) = f(x) = {r3(g(x))}</Readout>
      <Dim>Blue: f. Orange: F(x) = integral of f from {a} to x. The slope of orange equals the height of blue.</Dim>
    </View>
  );
}

export function TaylorWidget({ f = 'sin(x)', x0 = 0 }: { f?: string; x0?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const [n, setN] = useState(1);
  const coeffs = useMemo(() => taylorCoefficients(f, x0, Math.round(n)), [f, x0, n]);
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? { xmin: x0 - 7, xmax: x0 + 7, ymin: -3, ymax: 3 };
  return (
    <View>
      <Plotter curves={[{ f: g }, { f: (x) => evalTaylor(coeffs, x0, x), color: colors.curve2 }]} window={win} onWindowChange={setW} markers={[{ x: x0, y: g(x0), color: colors.accent }]} height={240} />
      <Slider label="degree n" value={n} min={0} max={15} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
      <Readout>Error at x0 + 2: {r3(Math.abs(g(x0 + 2) - evalTaylor(coeffs, x0, x0 + 2)))}</Readout>
    </View>
  );
}

export function PartialSumsWidget({ a = '1/2^k' }: { a?: string }) {
  const [count, setCount] = useState(20);
  const sums = useMemo(() => partialSums(a, 1, Math.round(count)), [a, count]);
  const dots: Marker[] = sums.map((s, i) => ({ x: i + 1, y: s, r: 3, color: colors.accent }));
  const fin = sums.filter(Number.isFinite);
  const ymin = Math.min(0, ...fin);
  const ymax = Math.max(1, ...fin);
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? { xmin: 0, xmax: count + 1, ymin: ymin - 0.1 * (ymax - ymin), ymax: ymax + 0.1 * (ymax - ymin) };
  return (
    <View>
      <Plotter curves={[]} window={win} onWindowChange={setW} overlay={{ dots }} height={220} />
      <Slider label="number of terms" value={count} min={5} max={200} onChange={(v) => { setCount(Math.round(v)); setW(null); }} format={(v) => String(Math.round(v))} />
      <Readout>s_{Math.round(count)} = {r3(sums[sums.length - 1])}</Readout>
    </View>
  );
}

export function MvtWidget({ f = 'x^3 - x', a = -1, b = 2 }: { f?: string; a?: number; b?: number }) {
  const g = useMemo(() => toFn(f), [f]);
  const [xi, setXi] = useState((a + b) / 2);
  const secant = (g(b) - g(a)) / (b - a);
  const t = numDerivative(g, xi);
  const match = Math.abs(t - secant) < 0.05 * (1 + Math.abs(secant));
  const [w, setW] = useState<Window | null>(null);
  const win = w ?? fitWindow(g, a - 0.5, b + 0.5);
  return (
    <View>
      <Plotter
        curves={[{ f: g }, { f: (x) => g(a) + secant * (x - a), color: colors.curve2, width: 1.5 }, { f: (x) => g(xi) + t * (x - xi), color: match ? colors.good : colors.textFaint, width: 1.5, dashed: !match }]}
        window={win}
        onWindowChange={setW}
        markers={[{ x: a, y: g(a), color: colors.curve2 }, { x: b, y: g(b), color: colors.curve2 }, { x: xi, y: g(xi), color: match ? colors.good : colors.accent, label: 'xi' }]}
        height={240}
      />
      <Slider label="xi" value={xi} min={a} max={b} onChange={setXi} />
      <Readout>secant slope = {r3(secant)}   f&apos;(xi) = {r3(t)} {match ? '   parallel!' : ''}</Readout>
    </View>
  );
}

/** Lower a ceiling onto a set and see whether it is an upper bound and whether it touches. */
export function SupInfWidget({ set = 'open01' }: { set?: string }) {
  const presets: Record<string, { label: string; points: number[]; interval?: [number, number, boolean, boolean]; sup: number; inSet: boolean }> = {
    open01: { label: '(0, 1)', points: [], interval: [0, 1, false, false], sup: 1, inSet: false },
    oneMinus: { label: '{1 - 1/n}', points: Array.from({ length: 40 }, (_, i) => 1 - 1 / (i + 1)), sup: 1, inSet: false },
    closed: { label: '[0, 1]', points: [], interval: [0, 1, true, true], sup: 1, inSet: true },
  };
  const [key, setKey] = useState(set in presets ? set : 'open01');
  const p = presets[key];
  const [c, setC] = useState(1.4);
  const maxElem = p.interval ? p.interval[1] : Math.max(...p.points);
  const isUpper = p.interval ? (p.interval[3] ? c >= p.interval[1] : c >= p.interval[1]) : p.points.every((x) => x <= c);
  const isSup = Math.abs(c - p.sup) < 0.01;
  const markers: Marker[] = p.points.map((x) => ({ x, y: 0, r: 3, color: colors.accent }));
  if (p.interval) {
    markers.push({ x: p.interval[0], y: 0, color: colors.accent, hollow: !p.interval[2], r: 5 });
    markers.push({ x: p.interval[1], y: 0, color: colors.accent, hollow: !p.interval[3], r: 5 });
  }
  return (
    <View>
      <Row>{Object.entries(presets).map(([k, v]) => <Chip key={k} label={v.label} active={k === key} onPress={() => setKey(k)} />)}</Row>
      <Plotter
        curves={[]}
        window={{ xmin: -0.5, xmax: 2, ymin: -0.5, ymax: 0.5 }}
        interactive={false}
        markers={markers}
        overlay={{ segments: p.interval ? [{ x0: p.interval[0], y0: 0, x1: p.interval[1], y1: 0, color: colors.accent, width: 4 }] : [], vlines: [{ x: c, color: isUpper ? colors.good : colors.bad }] }}
        height={120}
      />
      <Slider label="ceiling position" value={c} min={0} max={2} onChange={setC} />
      <Readout>{isUpper ? (isSup ? `Upper bound and the least one: sup = ${p.sup}. ${p.inSet ? 'It belongs to the set, so it is also the max.' : 'It is not in the set: no max.'}` : 'An upper bound, but you can lower it further.') : `Not an upper bound: points above ${r3(c)} exist (up to ${r3(maxElem)}).`}</Readout>
    </View>
  );
}

export function GraphWidget({ f = 'x^2' }: { f?: string }) {
  const g = useMemo(() => toFn(f), [f]);
  const [w, setW] = useState<Window>(() => fitWindow(g, -5, 5));
  return <Plotter curves={[{ f: g }]} window={w} onWindowChange={setW} height={240} />;
}

export function Widget({ name, params = {} }: { name: WidgetName; params?: Record<string, string | number> }) {
  const p = params as Record<string, never>;
  switch (name) {
    case 'epsN': return <EpsNWidget {...p} />;
    case 'epsDelta': case 'tube': return <EpsDeltaWidget {...p} />;
    case 'bisection': return <BisectionWidget {...p} />;
    case 'riemann': return <RiemannWidget {...p} />;
    case 'secant': return <SecantWidget {...p} />;
    case 'accumulate': return <AccumulateWidget {...p} />;
    case 'taylor': return <TaylorWidget {...p} />;
    case 'partialSums': return <PartialSumsWidget {...p} />;
    case 'mvt': return <MvtWidget {...p} />;
    case 'supinf': return <SupInfWidget {...p} />;
    case 'graph': return <GraphWidget {...p} />;
    default: return <Dim>Open the lab from the home screen to explore this.</Dim>;
  }
}
