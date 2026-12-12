import React, { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, font, radius } from '../theme';
import { tryParse } from '../../lib/expr/parser';
import { toLatex } from '../../lib/expr/print';
import { MathView } from './Math';
import { useStore } from '../state/store';
import { feedback } from '../state/feedback';

type Key = { label: string; insert: string; cursorBack?: number; wide?: number; kind?: 'op' | 'fn' | 'action' };

const k = (label: string, insert = label, cursorBack = 0, extra: Partial<Key> = {}): Key => ({ label, insert, cursorBack, ...extra });

const TABS: { name: string; rows: Key[][] }[] = [
  {
    name: '123',
    rows: [
      [k('7'), k('8'), k('9'), k('÷', '/', 0, { kind: 'op' }), k('(', '('), k(')', ')')],
      [k('4'), k('5'), k('6'), k('×', '*', 0, { kind: 'op' }), k('x'), k('n')],
      [k('1'), k('2'), k('3'), k('−', '-', 0, { kind: 'op' }), k('xⁿ', '^', 0, { kind: 'op' }), k('x²', '^2', 0, { kind: 'op' })],
      [k('0'), k('.'), k(','), k('+', '+', 0, { kind: 'op' }), k('a/b', '()/()', 4, { kind: 'op' }), k('√', 'sqrt()', 1, { kind: 'fn' })],
    ],
  },
  {
    name: 'f(x)',
    rows: [
      [k('sin', 'sin()', 1, { kind: 'fn' }), k('cos', 'cos()', 1, { kind: 'fn' }), k('tan', 'tan()', 1, { kind: 'fn' }), k('π', 'pi'), k('e', 'e')],
      [k('ln', 'ln()', 1, { kind: 'fn' }), k('exp', 'exp()', 1, { kind: 'fn' }), k('|x|', 'abs()', 1, { kind: 'fn' }), k('∞', 'inf'), k('!', '!')],
      [k('arcsin', 'arcsin()', 1, { kind: 'fn' }), k('arctan', 'arctan()', 1, { kind: 'fn' }), k('ⁿ√', 'root(,)', 2, { kind: 'fn' }), k('C', 'C'), k('k', 'k')],
      [k('sinh', 'sinh()', 1, { kind: 'fn' }), k('cosh', 'cosh()', 1, { kind: 'fn' }), k('(n k)', 'binom(,)', 2, { kind: 'fn' }), k('y'), k('t')],
    ],
  },
  {
    name: '∑∫',
    rows: [
      [k('∑', 'sum(, k, 1, n)', 11, { kind: 'fn' }), k('∏', 'prod(, k, 1, n)', 11, { kind: 'fn' }), k('∫', 'int(, x, 0, 1)', 10, { kind: 'fn' }), k('lim', 'lim', 0, { kind: 'fn' })],
      [k('<'), k('>'), k('≤', '<='), k('≥', '>='), k('=')],
      [k('['), k(']'), k('{'), k('}'), k('∪', ' u ')],
      [k('DNE', 'dne'), k('none'), k('ε', 'eps'), k('δ', 'delta')],
    ],
  },
];

export function MathInput({ value, onChange, onSubmit, placeholder = 'Type your answer', mode = 'expr', showPreview = true }: { value: string; onChange: (v: string) => void; onSubmit?: () => void; placeholder?: string; mode?: 'expr' | 'text' | 'set'; showPreview?: boolean }) {
  const [sel, setSel] = useState({ start: value.length, end: value.length });
  const [tab, setTab] = useState(0);
  const [kbOpen, setKbOpen] = useState(true);
  const [system, setSystem] = useState(false);
  const [note, setNote] = useState('');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const { state } = useStore();

  const insert = (key: Key) => {
    feedback('tap', state.settings);
    if (key.insert === 'lim' && mode === 'expr') {
      setNote('Just type the value of the limit (or inf, -inf, dne).');
      return;
    }
    setNote('');
    const before = value.slice(0, sel.start);
    const after = value.slice(sel.end);
    const next = before + key.insert + after;
    const pos = before.length + key.insert.length - (key.cursorBack ?? 0);
    onChange(next);
    setSel({ start: pos, end: pos });
  };
  const backspace = () => {
    feedback('tap', state.settings);
    if (sel.start !== sel.end) {
      onChange(value.slice(0, sel.start) + value.slice(sel.end));
      setSel({ start: sel.start, end: sel.start });
      return;
    }
    if (sel.start === 0) return;
    // delete whole function names like "sin(" at once
    const before = value.slice(0, sel.start);
    const m = /(sin|cos|tan|ln|exp|sqrt|abs|arcsin|arctan|sinh|cosh|root|binom|sum|prod|int)\($/.exec(before);
    const cut = m ? m[0].length : 1;
    onChange(value.slice(0, sel.start - cut) + value.slice(sel.end));
    setSel({ start: sel.start - cut, end: sel.start - cut });
  };
  const move = (d: number) => {
    const p = Math.max(0, Math.min(value.length, sel.start + d));
    setSel({ start: p, end: p });
  };

  const preview = useMemo(() => {
    if (!showPreview || mode !== 'expr' || !value.trim()) return null;
    const low = value.trim().toLowerCase();
    if (['dne', 'inf', '-inf', 'none'].includes(low)) return null;
    const p = tryParse(value);
    if (!p.ok) return { error: p.error };
    try {
      return { latex: toLatex(p.node) };
    } catch {
      return null;
    }
  }, [value, mode, showPreview]);

  return (
    <View>
      <Pressable onPress={() => { setKbOpen(true); inputRef.current?.focus(); }} style={styles.box}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={(t) => { onChange(t); }}
          selection={sel}
          onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
          showSoftInputOnFocus={system}
          placeholder={placeholder}
          placeholderTextColor={colors.textFaint}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          style={styles.input}
          onFocus={() => setKbOpen(true)}
          onSubmitEditing={onSubmit}
          multiline={mode === 'text'}
        />
      </Pressable>
      {preview ? (
        <View style={styles.preview}>
          {'latex' in preview && preview.latex ? <MathView latex={preview.latex} size={18} center={false} /> : <Text style={{ color: colors.warn, fontSize: font.small }}>{(preview as { error: string }).error}</Text>}
        </View>
      ) : null}
      {note ? <Text style={{ color: colors.warn, marginTop: 4 }}>{note}</Text> : null}
      <View style={styles.toolbar}>
        {TABS.map((t, i) => (
          <Pressable key={t.name} onPress={() => { setTab(i); setKbOpen(true); setSystem(false); }} style={[styles.tab, tab === i && kbOpen && !system && styles.tabOn]}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{t.name}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => { setSystem((s) => !s); setKbOpen(false); setTimeout(() => inputRef.current?.focus(), 50); }} style={[styles.tab, system && styles.tabOn]} accessibilityLabel="Use the system keyboard">
          <Text style={{ color: colors.text, fontWeight: '700' }}>abc</Text>
        </Pressable>
        <Pressable onPress={() => setKbOpen((o) => !o)} style={styles.tab} accessibilityLabel="Hide keyboard">
          <Text style={{ color: colors.textDim, fontWeight: '700' }}>{kbOpen ? 'hide' : 'keys'}</Text>
        </Pressable>
      </View>
      {kbOpen && !system ? (
        <View style={styles.kb}>
          {TABS[tab].rows.map((row, r) => (
            <View key={r} style={styles.kbRow}>
              {row.map((key) => (
                <Pressable key={key.label} onPress={() => insert(key)} style={({ pressed }) => [styles.key, key.kind === 'op' && styles.keyOp, key.kind === 'fn' && styles.keyFn, pressed && { opacity: 0.6 }]} accessibilityLabel={key.label}>
                  <Text style={styles.keyText}>{key.label}</Text>
                </Pressable>
              ))}
            </View>
          ))}
          <View style={styles.kbRow}>
            <Pressable onPress={() => move(-1)} style={[styles.key, styles.keyAct]} accessibilityLabel="Cursor left"><Text style={styles.keyText}>◀</Text></Pressable>
            <Pressable onPress={() => move(1)} style={[styles.key, styles.keyAct]} accessibilityLabel="Cursor right"><Text style={styles.keyText}>▶</Text></Pressable>
            <Pressable onPress={() => { onChange(''); setSel({ start: 0, end: 0 }); }} style={[styles.key, styles.keyAct]} accessibilityLabel="Clear"><Text style={styles.keyText}>clear</Text></Pressable>
            <Pressable onPress={backspace} style={[styles.key, styles.keyAct]} accessibilityLabel="Backspace"><Text style={styles.keyText}>⌫</Text></Pressable>
            {onSubmit ? <Pressable onPress={onSubmit} style={[styles.key, { backgroundColor: colors.accent, flex: 1.4 }]} accessibilityLabel="Check answer"><Text style={[styles.keyText, { color: '#0b0e14' }]}>Check</Text></Pressable> : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.bgElevated, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.accent, paddingHorizontal: 12, minHeight: 54, justifyContent: 'center' },
  input: { color: colors.math, fontSize: 20, paddingVertical: 10, fontFamily: 'monospace' },
  preview: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#0f1420', borderRadius: radius.sm, minHeight: 36, justifyContent: 'center' },
  toolbar: { flexDirection: 'row', gap: 6, marginTop: 10 },
  tab: { paddingHorizontal: 12, height: 36, borderRadius: 10, justifyContent: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  tabOn: { borderColor: colors.accent, backgroundColor: colors.cardHi },
  kb: { marginTop: 8, gap: 6, maxWidth: 620, width: '100%', alignSelf: 'center' },
  kbRow: { flexDirection: 'row', gap: 6 },
  key: { flex: 1, height: 48, borderRadius: 10, backgroundColor: colors.cardHi, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  keyOp: { backgroundColor: '#1f2a44' },
  keyFn: { backgroundColor: '#24203d' },
  keyAct: { backgroundColor: '#1a1f2b' },
  keyText: { color: colors.text, fontSize: 17, fontWeight: '600' },
});
