import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { tryParse } from '../../lib/expr/parser';
import { toFn, describeLimit } from '../../lib/numeric';
import { analyze, checkSketch, SketchAnswer, SketchFeedback } from '../../lib/analysis';
import { Plotter, Window, Marker } from '../components/Plotter';
import { MathInput } from '../components/MathInput';
import { SketchInput } from '../components/SketchInput';
import { Button, Card, Chip, Dim, H2, Row, Screen, Section, StuckButton, Verdict } from '../components/ui';
import { colors, font } from '../theme';

const KIND_COLOR: Record<string, string> = { zero: colors.accent, max: colors.good, min: colors.bad, inflection: colors.warn, hole: colors.textDim, 'vertical-asymptote': colors.accent2 };

export default function GraphLab() {
  const [src, setSrc] = useState('x^3 - 3x');
  const [expr, setExpr] = useState('x^3 - 3x');
  const [w, setW] = useState<Window>({ xmin: -4, xmax: 4, ymin: -5, ymax: 5 });
  const [show, setShow] = useState<Record<string, boolean>>({ zero: true, max: true, min: true, inflection: true, 'vertical-asymptote': true, hole: true });
  const [mode, setMode] = useState<'explore' | 'sketch'>('explore');
  const [fb, setFb] = useState<SketchFeedback | null>(null);
  const [error, setError] = useState('');

  const f = useMemo(() => toFn(expr), [expr]);
  const info = useMemo(() => {
    try { return analyze(expr, w.xmin, w.xmax); } catch { return null; }
  }, [expr, w.xmin, w.xmax]);

  const plot = () => {
    const p = tryParse(src);
    if (!p.ok) { setError(p.error); return; }
    setError('');
    setExpr(src);
    setFb(null);
  };

  const markers: Marker[] = (info?.points ?? []).filter((p) => show[p.kind] && p.kind !== 'vertical-asymptote').map((p) => ({ x: p.x, y: Number.isFinite(p.y) ? p.y : 0, color: KIND_COLOR[p.kind], label: p.kind === 'inflection' ? 'infl' : p.kind, hollow: p.kind === 'hole' }));
  const vlines = (info?.points ?? []).filter((p) => show['vertical-asymptote'] && p.kind === 'vertical-asymptote').map((p) => ({ x: p.x, color: colors.accent2, dashed: true }));
  const hlines = (info?.horizontalAsymptotes ?? []).map((h) => ({ y: h.y, color: colors.textFaint, dashed: true }));
  const showCurve = mode === 'explore' || fb !== null;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Graph lab' }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Type f(x)</H2>
        <StuckButton visual="Pinch to zoom, drag to pan. Green dots are maxima, red minima, yellow inflection points, purple dashed lines vertical asymptotes." algebraic="Zeros: f = 0. Extrema: f' = 0 and f' changes sign. Inflection: f'' changes sign. Vertical asymptote: the denominator is 0 and the numerator is not." />
      </Row>
      <MathInput value={src} onChange={setSrc} onSubmit={plot} placeholder="f(x) = ..." />
      {error ? <Dim style={{ color: colors.bad }}>{error}</Dim> : null}
      <Row style={{ marginTop: 8 }}>
        <Button title="Plot" onPress={plot} />
        <Chip label="Explore" active={mode === 'explore'} onPress={() => { setMode('explore'); setFb(null); }} />
        <Chip label="Sketch mode" active={mode === 'sketch'} onPress={() => { setMode('sketch'); setFb(null); }} />
      </Row>

      <Card style={{ marginTop: 12, padding: 8 }}>
        <Plotter curves={showCurve ? [{ f }] : []} window={w} onWindowChange={setW} markers={showCurve ? markers : []} overlay={{ vlines: showCurve ? vlines : [], hlines: showCurve ? hlines : [] }} height={340} />
        <Row style={{ marginTop: 6 }}>
          <Button small kind="ghost" title="Reset view" onPress={() => setW({ xmin: -4, xmax: 4, ymin: -5, ymax: 5 })} />
        </Row>
      </Card>

      {mode === 'explore' && info && (
        <View>
          <Row>{Object.keys(KIND_COLOR).map((k) => <Chip key={k} label={k.replace('vertical-asymptote', 'asymptote')} active={show[k]} color={KIND_COLOR[k]} onPress={() => setShow({ ...show, [k]: !show[k] })} />)}</Row>
          <Section title="Key points in view">
            {info.points.length === 0 && <Dim>None in this window.</Dim>}
            {info.points.map((p, i) => (
              <Text key={i} style={{ color: KIND_COLOR[p.kind], fontSize: font.small, marginBottom: 2 }}>{p.kind} at {p.pretty}</Text>
            ))}
          </Section>
          <Section title="Monotonicity and curvature">
            {info.intervals.map((iv, i) => (
              <Text key={i} style={{ color: colors.textDim, fontSize: font.small }}>({fmt(iv.from)}, {fmt(iv.to)}): {iv.increasing ? '↗ increasing' : '↘ decreasing'}, {iv.concaveUp ? '∪ convex' : '∩ concave'}</Text>
            ))}
          </Section>
          <Section title="Ends">
            <Dim>x → -∞: {describeLimit(info.leftEnd)}    x → +∞: {describeLimit(info.rightEnd)}</Dim>
          </Section>
        </View>
      )}

      {mode === 'sketch' && (
        <Card style={{ marginTop: 8 }}>
          <Dim style={{ marginBottom: 6 }}>{"The curve is hidden. Mark what you computed on paper, then check. I compare with the sign of f' and f'' on each interval."}</Dim>
          <SketchInput window={[w.xmin, w.xmax]} onSubmit={(a: SketchAnswer) => setFb(checkSketch(expr, a, w.xmin, w.xmax))} />
          {fb && <Verdict ok={fb.ok}>{fb.ok ? `Spot on: ${fb.correctCount}/${fb.total}. The real graph is now shown.` : `${fb.correctCount}/${fb.total} right.\n\n${fb.issues.join('\n')}`}</Verdict>}
        </Card>
      )}
    </Screen>
  );
}

const fmt = (x: number) => (Math.abs(x) > 1e6 ? (x > 0 ? '∞' : '-∞') : String(Math.round(x * 100) / 100));
