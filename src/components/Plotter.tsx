import React, { useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, LayoutChangeEvent, PanResponder, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText, G } from 'react-native-svg';
import { colors } from '../theme';

export interface Window { xmin: number; xmax: number; ymin: number; ymax: number }
export interface Curve { f: (x: number) => number; color?: string; width?: number; dashed?: boolean; xmin?: number; xmax?: number }
export interface Marker { x: number; y: number; color?: string; label?: string; hollow?: boolean; r?: number }
export interface Overlay {
  hband?: { y0: number; y1: number; color: string }[]; // epsilon tube
  vband?: { x0: number; x1: number; color: string }[]; // delta band
  vlines?: { x: number; color: string; dashed?: boolean }[];
  hlines?: { y: number; color: string; dashed?: boolean }[];
  rects?: { x0: number; x1: number; y0: number; y1: number; fill: string; stroke?: string }[];
  segments?: { x0: number; y0: number; x1: number; y1: number; color: string; width?: number; dashed?: boolean }[];
  area?: { f: (x: number) => number; a: number; b: number; color: string };
  dots?: Marker[]; // for sequences (discrete points)
}

interface Props {
  curves: Curve[];
  markers?: Marker[];
  overlay?: Overlay;
  window: Window;
  onWindowChange?: (w: Window) => void;
  onTap?: (x: number, y: number) => void;
  height?: number;
  interactive?: boolean;
}

const niceStep = (range: number) => {
  const raw = range / 8;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
};

const fmt = (v: number) => {
  const r = Math.round(v * 1e6) / 1e6;
  return Math.abs(r) >= 1e4 || (Math.abs(r) < 1e-3 && r !== 0) ? r.toExponential(0) : String(r);
};

export function Plotter({ curves, markers = [], overlay = {}, window: w, onWindowChange, onTap, height = 320, interactive = true }: Props) {
  const [size, setSize] = useState({ w: 320, h: height });
  const gesture = useRef<{ startW: Window; startDist?: number; startMid?: { x: number; y: number }; moved: boolean; startX: number; startY: number } | null>(null);
  const winRef = useRef(w);
  winRef.current = w;

  const sx = (x: number) => ((x - w.xmin) / (w.xmax - w.xmin)) * size.w;
  const sy = (y: number) => size.h - ((y - w.ymin) / (w.ymax - w.ymin)) * size.h;
  const toData = (px: number, py: number) => ({ x: w.xmin + (px / size.w) * (w.xmax - w.xmin), y: w.ymin + ((size.h - py) / size.h) * (w.ymax - w.ymin) });

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e: GestureResponderEvent) => {
          gesture.current = { startW: winRef.current, moved: false, startX: e.nativeEvent.locationX, startY: e.nativeEvent.locationY };
        },
        onPanResponderMove: (e, g) => {
          const st = gesture.current;
          if (!st || !onWindowChange || !interactive) {
            if (st && (Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6)) st.moved = true;
            return;
          }
          const touches = e.nativeEvent.touches;
          const W = st.startW;
          if (touches.length >= 2) {
            const [a, b] = touches;
            const dist = Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
            if (!st.startDist) {
              st.startDist = dist;
              st.startW = winRef.current;
              st.startMid = { x: (a.locationX + b.locationX) / 2, y: (a.locationY + b.locationY) / 2 };
              return;
            }
            st.moved = true;
            const scale = st.startDist / Math.max(dist, 1);
            const W0 = st.startW;
            const mid = st.startMid!;
            const cx = W0.xmin + (mid.x / size.w) * (W0.xmax - W0.xmin);
            const cy = W0.ymin + ((size.h - mid.y) / size.h) * (W0.ymax - W0.ymin);
            onWindowChange({ xmin: cx - (cx - W0.xmin) * scale, xmax: cx + (W0.xmax - cx) * scale, ymin: cy - (cy - W0.ymin) * scale, ymax: cy + (W0.ymax - cy) * scale });
            return;
          }
          if (st.startDist) return; // finished a pinch, ignore the leftover finger
          if (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4) st.moved = true;
          const dx = (g.dx / size.w) * (W.xmax - W.xmin);
          const dy = (g.dy / size.h) * (W.ymax - W.ymin);
          onWindowChange({ xmin: W.xmin - dx, xmax: W.xmax - dx, ymin: W.ymin + dy, ymax: W.ymax + dy });
        },
        onPanResponderRelease: () => {
          const st = gesture.current;
          if (st && !st.moved && onTap) {
            const d = toData(st.startX, st.startY);
            onTap(d.x, d.y);
          }
          gesture.current = null;
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [size.w, size.h, onWindowChange, onTap, interactive, w.xmin, w.xmax, w.ymin, w.ymax],
  );

  const paths = useMemo(() => {
    return curves.map((c) => {
      const N = Math.max(200, Math.round(size.w * 1.5));
      let d = '';
      let pen = false;
      let prevY = NaN;
      const lo = Math.max(w.xmin, c.xmin ?? -Infinity);
      const hi = Math.min(w.xmax, c.xmax ?? Infinity);
      const yRange = w.ymax - w.ymin;
      for (let i = 0; i <= N; i++) {
        const x = lo + ((hi - lo) * i) / N;
        let y: number;
        try { y = c.f(x); } catch { y = NaN; }
        const bad = !Number.isFinite(y) || Math.abs(y - (w.ymin + w.ymax) / 2) > yRange * 20;
        const jump = pen && Number.isFinite(prevY) && Math.abs(y - prevY) > yRange * 1.5;
        if (bad || jump) { pen = false; prevY = y; if (bad) continue; }
        const X = sx(x).toFixed(1);
        const Y = Math.max(-2000, Math.min(2000 + size.h, sy(y))).toFixed(1);
        d += pen ? `L${X},${Y}` : `M${X},${Y}`;
        pen = true;
        prevY = y;
      }
      return { d, c };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curves, w.xmin, w.xmax, w.ymin, w.ymax, size.w, size.h]);

  const area = useMemo(() => {
    const a = overlay.area;
    if (!a) return null;
    const N = 120;
    let d = `M${sx(a.a)},${sy(0)}`;
    for (let i = 0; i <= N; i++) {
      const x = a.a + ((a.b - a.a) * i) / N;
      const y = a.f(x);
      d += `L${sx(x)},${sy(Number.isFinite(y) ? y : 0)}`;
    }
    d += `L${sx(a.b)},${sy(0)}Z`;
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlay.area, w.xmin, w.xmax, w.ymin, w.ymax, size.w, size.h]);

  const xs = niceStep(w.xmax - w.xmin);
  const ys = niceStep(w.ymax - w.ymin);
  const gridX: number[] = [];
  for (let x = Math.ceil(w.xmin / xs) * xs; x <= w.xmax; x += xs) gridX.push(x);
  const gridY: number[] = [];
  for (let y = Math.ceil(w.ymin / ys) * ys; y <= w.ymax; y += ys) gridY.push(y);
  const ax = Math.min(Math.max(sx(0), 0), size.w);
  const ay = Math.min(Math.max(sy(0), 0), size.h);

  return (
    <View
      style={{ height, borderRadius: 16, overflow: 'hidden', backgroundColor: '#0d1119', borderWidth: 1, borderColor: colors.border }}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...responder.panHandlers}
    >
      <Svg width={size.w} height={size.h}>
        {gridX.map((x) => <Line key={`gx${x}`} x1={sx(x)} x2={sx(x)} y1={0} y2={size.h} stroke={colors.plotGrid} strokeWidth={1} />)}
        {gridY.map((y) => <Line key={`gy${y}`} y1={sy(y)} y2={sy(y)} x1={0} x2={size.w} stroke={colors.plotGrid} strokeWidth={1} />)}
        {overlay.hband?.map((b, i) => <Rect key={`hb${i}`} x={0} width={size.w} y={sy(Math.max(b.y0, b.y1))} height={Math.abs(sy(b.y0) - sy(b.y1))} fill={b.color} />)}
        {overlay.vband?.map((b, i) => <Rect key={`vb${i}`} y={0} height={size.h} x={sx(Math.min(b.x0, b.x1))} width={Math.abs(sx(b.x1) - sx(b.x0))} fill={b.color} />)}
        {area ? <Path d={area} fill={overlay.area!.color} /> : null}
        {overlay.rects?.map((r, i) => <Rect key={`r${i}`} x={sx(r.x0)} width={Math.max(0.5, sx(r.x1) - sx(r.x0))} y={sy(Math.max(r.y0, r.y1))} height={Math.abs(sy(r.y0) - sy(r.y1))} fill={r.fill} stroke={r.stroke} strokeWidth={r.stroke ? 1 : 0} />)}
        <Line x1={0} x2={size.w} y1={ay} y2={ay} stroke={colors.plotAxis} strokeWidth={1.5} />
        <Line y1={0} y2={size.h} x1={ax} x2={ax} stroke={colors.plotAxis} strokeWidth={1.5} />
        {gridX.filter((x) => Math.abs(x) > 1e-12).map((x) => <SvgText key={`tx${x}`} x={sx(x) + 2} y={Math.min(size.h - 4, ay + 14)} fill={colors.textFaint} fontSize={10}>{fmt(x)}</SvgText>)}
        {gridY.filter((y) => Math.abs(y) > 1e-12).map((y) => <SvgText key={`ty${y}`} x={Math.min(size.w - 30, ax + 4)} y={sy(y) - 2} fill={colors.textFaint} fontSize={10}>{fmt(y)}</SvgText>)}
        {overlay.vlines?.map((l, i) => <Line key={`vl${i}`} x1={sx(l.x)} x2={sx(l.x)} y1={0} y2={size.h} stroke={l.color} strokeWidth={1.5} strokeDasharray={l.dashed ? '6,5' : undefined} />)}
        {overlay.hlines?.map((l, i) => <Line key={`hl${i}`} y1={sy(l.y)} y2={sy(l.y)} x1={0} x2={size.w} stroke={l.color} strokeWidth={1.5} strokeDasharray={l.dashed ? '6,5' : undefined} />)}
        {paths.map(({ d, c }, i) => <Path key={`p${i}`} d={d} stroke={c.color ?? colors.curve} strokeWidth={c.width ?? 2.5} fill="none" strokeDasharray={c.dashed ? '7,6' : undefined} />)}
        {overlay.segments?.map((s, i) => <Line key={`s${i}`} x1={sx(s.x0)} y1={sy(s.y0)} x2={sx(s.x1)} y2={sy(s.y1)} stroke={s.color} strokeWidth={s.width ?? 2} strokeDasharray={s.dashed ? '6,5' : undefined} />)}
        {overlay.dots?.map((m, i) => <Circle key={`d${i}`} cx={sx(m.x)} cy={sy(m.y)} r={m.r ?? 3} fill={m.color ?? colors.curve} />)}
        {markers.map((m, i) => (
          <G key={`m${i}`}>
            <Circle cx={sx(m.x)} cy={sy(m.y)} r={m.r ?? 6} fill={m.hollow ? '#0d1119' : m.color ?? colors.warn} stroke={m.color ?? colors.warn} strokeWidth={2} />
            {m.label ? <SvgText x={sx(m.x) + 8} y={sy(m.y) - 8} fill={m.color ?? colors.warn} fontSize={12} fontWeight="bold">{m.label}</SvgText> : null}
          </G>
        ))}
      </Svg>
    </View>
  );
}

export function fitWindow(f: (x: number) => number, xmin: number, xmax: number): Window {
  const ys: number[] = [];
  for (let i = 0; i <= 200; i++) {
    const y = f(xmin + ((xmax - xmin) * i) / 200);
    if (Number.isFinite(y)) ys.push(y);
  }
  ys.sort((a, b) => a - b);
  if (!ys.length) return { xmin, xmax, ymin: -5, ymax: 5 };
  let lo = ys[Math.floor(ys.length * 0.05)];
  let hi = ys[Math.floor(ys.length * 0.95)];
  if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.25;
  return { xmin, xmax, ymin: lo - pad, ymax: hi + pad };
}
