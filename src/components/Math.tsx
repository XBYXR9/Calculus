import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextStyle, View } from 'react-native';
import { LNode, parseLatex, isBinaryMinus, latexToUnicode, splitRich } from '../../lib/latex';
import { colors, font } from '../theme';

const SPACED = new Set(['=', '<', '>', '≤', '≥', '≠', '≈', '→', '⇒', '⇔', '∈', '∉', '⊂', '⊆', '+', '·', '×', '↦', '∪', '∩', '±', ':=']);
const TALL = (n: LNode): boolean => {
  switch (n.t) {
    case 'frac': case 'bigop': case 'table': return true;
    case 'row': return n.items.some(TALL);
    case 'script': return TALL(n.base) || !!(n.sup && TALL(n.sup));
    case 'delim': case 'sqrt': case 'overline': return TALL(n.body);
    default: return false;
  }
};

function Node({ n, size, color }: { n: LNode; size: number; color: string }): React.ReactElement {
  const txt = (s: string, extra?: TextStyle) => <Text style={[{ fontSize: size, color, lineHeight: size * 1.25 }, extra]}>{s}</Text>;
  switch (n.t) {
    case 'text':
      return txt(SPACED.has(n.s) ? ` ${n.s} ` : n.s, { fontStyle: n.italic ? 'italic' : 'normal', fontWeight: n.bold ? '700' : '400', fontFamily: n.italic ? 'serif' : undefined });
    case 'space':
      return <View style={{ width: size * n.w }} />;
    case 'row':
      return (
        <View style={styles.row}>
          {n.items.map((it, k) => (isBinaryMinus(n.items, k) ? <Text key={k} style={{ fontSize: size, color }}> - </Text> : <Node key={k} n={it} size={size} color={color} />))}
        </View>
      );
    case 'frac': {
      const s = Math.max(12, size * 0.86);
      return (
        <View style={styles.frac}>
          <View style={styles.fracPart}><Node n={n.num} size={s} color={color} /></View>
          <View style={[styles.fracBar, { backgroundColor: color }]} />
          <View style={styles.fracPart}><Node n={n.den} size={s} color={color} /></View>
        </View>
      );
    }
    case 'sqrt':
      return (
        <View style={styles.row}>
          {n.index ? <View style={{ marginBottom: size * 0.5, marginRight: -size * 0.15 }}><Node n={n.index} size={size * 0.55} color={color} /></View> : null}
          <Text style={{ fontSize: size * (TALL(n.body) ? 1.6 : 1.1), color }}>√</Text>
          <View style={[styles.overline, { borderTopColor: color }]}><Node n={n.body} size={size} color={color} /></View>
        </View>
      );
    case 'script': {
      const s = Math.max(10, size * 0.68);
      if (n.sup && n.sub) {
        return (
          <View style={styles.row}>
            <Node n={n.base} size={size} color={color} />
            <View style={{ justifyContent: 'space-between' }}>
              <View style={{ marginBottom: size * 0.05 }}><Node n={n.sup} size={s} color={color} /></View>
              <View style={{ marginTop: size * 0.05 }}><Node n={n.sub} size={s} color={color} /></View>
            </View>
          </View>
        );
      }
      return (
        <View style={styles.row}>
          <Node n={n.base} size={size} color={color} />
          <View style={n.sup ? { marginBottom: size * 0.55 } : { marginTop: size * 0.45 }}>
            <Node n={(n.sup ?? n.sub)!} size={s} color={color} />
          </View>
        </View>
      );
    }
    case 'bigop': {
      const s = Math.max(10, size * 0.62);
      const isWord = /^[a-z]/.test(n.op);
      const sym = <Text style={{ fontSize: isWord ? size : n.op === '∫' ? size * 1.7 : size * 1.45, color, lineHeight: isWord ? size * 1.25 : size * 1.75 }}>{n.op}</Text>;
      if (n.op === '∫') {
        return (
          <View style={styles.row}>
            {sym}
            <View style={{ justifyContent: 'space-between', alignSelf: 'stretch', marginLeft: -2 }}>
              {n.upper ? <Node n={n.upper} size={s} color={color} /> : <View />}
              {n.lower ? <Node n={n.lower} size={s} color={color} /> : <View />}
            </View>
            <View style={{ width: 3 }} />
          </View>
        );
      }
      return (
        <View style={styles.bigop}>
          {n.upper ? <Node n={n.upper} size={s} color={color} /> : null}
          {sym}
          {n.lower ? <Node n={n.lower} size={s} color={color} /> : null}
        </View>
      );
    }
    case 'delim':
      return <Delim n={n} size={size} color={color} />;
    case 'overline':
      return <View style={[styles.overline, { borderTopColor: color }]}><Node n={n.body} size={size} color={color} /></View>;
    case 'table': {
      const gap = n.kind === 'cases' ? size * 1.2 : size * 0.8;
      return (
        <View style={{ paddingHorizontal: 4 }}>
          {n.rows.map((row, r) => (
            <View key={r} style={[styles.row, { marginVertical: 2, justifyContent: n.kind === 'matrix' ? 'center' : 'flex-start' }]}>
              {row.map((cell, c) => (
                <View key={c} style={{ marginRight: c < row.length - 1 ? gap : 0, minWidth: n.kind === 'matrix' ? size * 1.2 : undefined, alignItems: n.kind === 'matrix' ? 'center' : 'flex-start' }}>
                  <Node n={cell} size={size * 0.95} color={color} />
                </View>
              ))}
            </View>
          ))}
        </View>
      );
    }
  }
}

function Delim({ n, size, color }: { n: Extract<LNode, { t: 'delim' }>; size: number; color: string }) {
  const [h, setH] = useState(size * 1.25);
  const scale = Math.max(1, h / (size * 1.2));
  const d = (s: string) => (s ? <Text style={{ fontSize: size, color, transform: [{ scaleY: scale }], marginHorizontal: 1 }}>{s}</Text> : null);
  return (
    <View style={styles.row}>
      {d(n.left)}
      <View onLayout={(e) => setH(e.nativeEvent.layout.height)}>
        <Node n={n.body} size={size} color={color} />
      </View>
      {d(n.right)}
    </View>
  );
}

/** Display math: 2D layout, scrolls sideways if wider than the screen. */
export function MathView({ latex, size = font.math, color = colors.math, center = true }: { latex: string; size?: number; color?: string; center?: boolean }) {
  const tree = useMemo(() => {
    try {
      return parseLatex(latex);
    } catch {
      return { t: 'text', s: latex } as LNode;
    }
  }, [latex]);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: center ? 'center' : 'flex-start', paddingVertical: 4 }}>
      <Node n={tree} size={size} color={color} />
    </ScrollView>
  );
}

/** Prose with $inline$ math (as Unicode, so it wraps with the text) and $$display$$ math. */
export function RichText({ children, size = font.body, color = colors.text, style }: { children: string; size?: number; color?: string; style?: TextStyle }) {
  const blocks = useMemo(() => {
    const pieces = splitRich(children ?? '');
    const out: ({ kind: 'para'; parts: typeof pieces } | { kind: 'display'; value: string })[] = [];
    let cur: typeof pieces = [];
    const flush = () => { if (cur.length) { out.push({ kind: 'para', parts: cur }); cur = []; } };
    for (const p of pieces) {
      if (p.kind === 'display') { flush(); out.push({ kind: 'display', value: p.value }); }
      else if (p.kind === 'text' && p.value.includes('\n\n')) {
        const chunks = p.value.split(/\n\n+/);
        chunks.forEach((c, i) => { if (c) cur.push({ kind: 'text', value: c }); if (i < chunks.length - 1) flush(); });
      } else cur.push(p);
    }
    flush();
    return out;
  }, [children]);
  return (
    <View>
      {blocks.map((b, i) =>
        b.kind === 'display' ? (
          <View key={i} style={styles.display}><MathView latex={b.value} size={size + 2} /></View>
        ) : (
          <Text key={i} style={[{ fontSize: size, color, lineHeight: size * 1.5, marginBottom: 8 }, style]}>
            {b.parts.map((p, k) =>
              p.kind === 'inline' ? (
                <Text key={k} style={{ color: colors.math, fontStyle: 'italic', fontFamily: 'serif' }}>{latexToUnicode(p.value)}</Text>
              ) : p.kind === 'bold' ? (
                <Text key={k} style={{ fontWeight: '700', color: colors.text }}>{p.value}</Text>
              ) : (
                <Text key={k}>{p.kind === 'text' ? p.value : ''}</Text>
              ),
            )}
          </Text>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  frac: { alignItems: 'center', marginHorizontal: 3 },
  fracPart: { paddingHorizontal: 2 },
  fracBar: { height: 1.3, alignSelf: 'stretch', marginVertical: 1 },
  overline: { borderTopWidth: 1.3, paddingTop: 1, paddingHorizontal: 1 },
  bigop: { alignItems: 'center', marginHorizontal: 3 },
  display: { marginVertical: 6, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: '#0f1420', borderRadius: 10 },
});
