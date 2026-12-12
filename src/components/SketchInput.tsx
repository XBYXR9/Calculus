import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Plotter, Window, Marker } from './Plotter';
import { Button, Chip, Dim, Row, Section } from './ui';
import { colors, font } from '../theme';
import type { PointKind, SketchAnswer, SketchInterval } from '../../lib/analysis';

const KINDS: { kind: PointKind; label: string; color: string }[] = [
  { kind: 'zero', label: 'zero', color: colors.accent },
  { kind: 'max', label: 'max', color: colors.good },
  { kind: 'min', label: 'min', color: colors.bad },
  { kind: 'inflection', label: 'inflection', color: colors.warn },
  { kind: 'vertical-asymptote', label: 'vert. asymptote', color: colors.accent2 },
  { kind: 'hole', label: 'hole', color: colors.textDim },
];

const ENDS = ['inf', '-inf', '0', '1', 'dne'];

/** Tap the axis to place key points, then set up/down and convex/concave for each interval. */
export function SketchInput({ window: range, onSubmit }: { window: [number, number]; onSubmit: (a: SketchAnswer) => void }) {
  const [kind, setKind] = useState<PointKind>('zero');
  const [points, setPoints] = useState<{ kind: PointKind; x: number }[]>([]);
  const [w, setW] = useState<Window>({ xmin: range[0], xmax: range[1], ymin: -3, ymax: 3 });
  const [ivs, setIvs] = useState<Record<string, { inc: boolean | null; up: boolean | null }>>({});
  const [leftEnd, setLeftEnd] = useState<string | undefined>();
  const [rightEnd, setRightEnd] = useState<string | undefined>();

  const breaks = useMemo(() => {
    const xs = points.filter((p) => p.kind !== 'zero').map((p) => p.x).sort((a, b) => a - b);
    const uniq = xs.filter((x, i) => i === 0 || Math.abs(x - xs[i - 1]) > 1e-6);
    return [range[0], ...uniq, range[1]];
  }, [points, range]);

  const intervals: SketchInterval[] = breaks.slice(0, -1).map((from, i) => {
    const to = breaks[i + 1];
    const key = `${i}`;
    return { from, to, increasing: ivs[key]?.inc ?? null, concaveUp: ivs[key]?.up ?? null };
  });

  const snap = (x: number) => {
    const step = (w.xmax - w.xmin) / 200;
    const nice = Math.round(x * 4) / 4; // quarter units snap
    return Math.abs(nice - x) < step * 3 ? nice : Math.round(x * 100) / 100;
  };

  const markers: Marker[] = points.filter((p) => p.kind !== 'vertical-asymptote').map((p) => ({ x: p.x, y: 0, color: KINDS.find((k) => k.kind === p.kind)!.color, label: p.kind === 'inflection' ? 'infl' : p.kind, hollow: p.kind === 'hole' }));
  const vlines = points.filter((p) => p.kind === 'vertical-asymptote').map((p) => ({ x: p.x, color: colors.accent2, dashed: true }));

  return (
    <View>
      <Dim>1. Pick a kind, then tap the x-axis where it happens. Tap a placed point again to remove it.</Dim>
      <Row style={{ marginVertical: 8 }}>
        {KINDS.map((k) => <Chip key={k.kind} label={k.label} active={kind === k.kind} color={k.color} onPress={() => setKind(k.kind)} />)}
      </Row>
      <Plotter
        curves={[]}
        window={w}
        onWindowChange={setW}
        markers={markers}
        overlay={{ vlines }}
        onTap={(x) => {
          const sx = snap(x);
          const near = points.findIndex((p) => Math.abs(p.x - sx) < (w.xmax - w.xmin) / 40 && p.kind === kind);
          if (near >= 0) setPoints(points.filter((_, i) => i !== near));
          else setPoints([...points, { kind, x: sx }]);
        }}
        height={220}
      />
      <Text style={{ color: colors.textDim, fontSize: font.small, marginTop: 4 }}>
        {points.length ? points.slice().sort((a, b) => a.x - b.x).map((p) => `${p.kind} at ${p.x}`).join(',  ') : 'No points yet.'}
      </Text>

      <Section title="2. Each interval">
        {intervals.map((iv, i) => (
          <View key={i} style={{ marginBottom: 8 }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>({fmt(iv.from)}, {fmt(iv.to)})</Text>
            <Row>
              <Chip label="↗ increasing" active={iv.increasing === true} onPress={() => setIvs({ ...ivs, [i]: { inc: true, up: ivs[i]?.up ?? null } })} />
              <Chip label="↘ decreasing" active={iv.increasing === false} onPress={() => setIvs({ ...ivs, [i]: { inc: false, up: ivs[i]?.up ?? null } })} />
              <Chip label="∪ convex" active={iv.concaveUp === true} onPress={() => setIvs({ ...ivs, [i]: { inc: ivs[i]?.inc ?? null, up: true } })} />
              <Chip label="∩ concave" active={iv.concaveUp === false} onPress={() => setIvs({ ...ivs, [i]: { inc: ivs[i]?.inc ?? null, up: false } })} />
            </Row>
          </View>
        ))}
      </Section>

      <Section title="3. Ends: f(x) as x -> -inf and +inf">
        <Row><Text style={{ color: colors.textDim, width: 60 }}>-inf:</Text>{ENDS.map((e) => <Chip key={e} label={e} active={leftEnd === e} onPress={() => setLeftEnd(leftEnd === e ? undefined : e)} />)}</Row>
        <Row style={{ marginTop: 6 }}><Text style={{ color: colors.textDim, width: 60 }}>+inf:</Text>{ENDS.map((e) => <Chip key={e} label={e} active={rightEnd === e} onPress={() => setRightEnd(rightEnd === e ? undefined : e)} />)}</Row>
      </Section>

      <Button title="Check my sketch" style={{ marginTop: 12 }} onPress={() => onSubmit({ points, intervals, leftEnd, rightEnd })} />
    </View>
  );
}

const fmt = (x: number) => (Math.abs(x) > 1e6 ? (x > 0 ? 'inf' : '-inf') : String(Math.round(x * 100) / 100));
