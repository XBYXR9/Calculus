import React, { useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, Text, TextInput, View, LayoutChangeEvent } from 'react-native';
import type { Proof } from '../../lib/proofs';
import { gradeOrder, gradeBlank, gradeJustifications, checkKeyPhrases } from '../../lib/proofs';
import { proofWarnings } from '../../lib/mistakes';
import { RichText } from './Math';
import { Button, Card, Chip, Dim, H3, Row, Section, Verdict, Sheet } from './ui';
import { colors, font, radius } from '../theme';
import { useStore } from '../state/store';
import { feedback } from '../state/feedback';
import { DrawPad } from './DrawPad';

export type ProofMode = 'order' | 'blanks' | 'justify' | 'free';

/** Render a step with its blanks shown as boxes (inside math) or lines (in prose), or filled with values. */
export function stepText(text: string, fill: Record<string, string> = {}): string {
  let out = '';
  let inMath = false;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '$') { inMath = !inMath; out += '$'; continue; }
    if (text.startsWith('[[', i)) {
      const end = text.indexOf(']]', i);
      const id = text.slice(i + 2, end);
      const v = fill[id];
      out += v ? (inMath ? `\\boldsymbol{${v}}` : `**${v}**`) : inMath ? '\\square' : '____';
      i = end + 1;
      continue;
    }
    out += text[i];
  }
  return out;
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // never start in the solved order
  if (a.every((x, i) => x === arr[i]) && a.length > 1) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

/** Drag the handle to reorder; arrow buttons do the same for precise moves. */
function DragList({ items, render, onChange, marks }: { items: string[]; render: (id: string) => React.ReactNode; onChange: (ids: string[]) => void; marks?: Record<string, 'good' | 'bad'> }) {
  const heights = useRef<Record<string, number>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const dy = useRef(new Animated.Value(0)).current;
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const makeResponder = (id: string) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { setDragging(id); dy.setValue(0); },
      onPanResponderMove: (_, g) => dy.setValue(g.dy),
      onPanResponderRelease: (_, g) => {
        const list = itemsRef.current;
        const from = list.indexOf(id);
        let offset = g.dy;
        let to = from;
        if (offset > 0) {
          for (let i = from + 1; i < list.length; i++) {
            const h = heights.current[list[i]] ?? 60;
            if (offset > h / 2) { to = i; offset -= h; } else break;
          }
        } else {
          for (let i = from - 1; i >= 0; i--) {
            const h = heights.current[list[i]] ?? 60;
            if (-offset > h / 2) { to = i; offset += h; } else break;
          }
        }
        if (to !== from) {
          const next = list.slice();
          next.splice(from, 1);
          next.splice(to, 0, id);
          onChange(next);
        }
        setDragging(null);
        dy.setValue(0);
      },
      onPanResponderTerminate: () => { setDragging(null); dy.setValue(0); },
    });

  const itemsKey = items.join('|');
  const responders = useMemo(() => Object.fromEntries(itemsKey.split('|').map((id) => [id, makeResponder(id)])), [itemsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (id: string, dir: -1 | 1) => {
    const i = items.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <View>
      {items.map((id, idx) => {
        const mark = marks?.[id];
        return (
          <Animated.View
            key={id}
            onLayout={(e: LayoutChangeEvent) => { heights.current[id] = e.nativeEvent.layout.height + 8; }}
            style={[
              { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1.5, borderColor: mark === 'good' ? colors.good : mark === 'bad' ? colors.bad : colors.border, marginBottom: 8, paddingVertical: 6 },
              dragging === id && { transform: [{ translateY: dy }], zIndex: 10, elevation: 6, borderColor: colors.accent, backgroundColor: colors.cardHi },
            ]}
          >
            <View {...responders[id]?.panHandlers} style={{ width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Drag to reorder">
              <Text style={{ color: colors.textFaint, fontSize: 22 }}>≡</Text>
              <Text style={{ color: colors.textFaint, fontSize: 11 }}>{idx + 1}</Text>
            </View>
            <View style={{ flex: 1, paddingRight: 4 }}>{render(id)}</View>
            <View>
              <Pressable onPress={() => move(id, -1)} style={{ padding: 8 }} accessibilityLabel="Move up"><Text style={{ color: colors.textDim, fontSize: 16 }}>▲</Text></Pressable>
              <Pressable onPress={() => move(id, 1)} style={{ padding: 8 }} accessibilityLabel="Move down"><Text style={{ color: colors.textDim, fontSize: 16 }}>▼</Text></Pressable>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

export function ProofBuilder({ proof, initialMode = 'order', onFinished }: { proof: Proof; initialMode?: ProofMode; onFinished?: (mode: ProofMode, ok: boolean) => void }) {
  const { state, markProof } = useStore();
  const [mode, setMode] = useState<ProofMode>(initialMode);
  const [order, setOrder] = useState(() => shuffle(proof.steps.map((s) => s.id), proof.id.length * 7 + proof.steps.length));
  const [orderResult, setOrderResult] = useState<ReturnType<typeof gradeOrder> | null>(null);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [blankResult, setBlankResult] = useState<Record<string, boolean> | null>(null);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [pickFor, setPickFor] = useState<string | null>(null);
  const [justResult, setJustResult] = useState<{ correct: string[]; wrong: string[] } | null>(null);
  const [free, setFree] = useState('');
  const [freeResult, setFreeResult] = useState<{ ok: boolean; missing: string[]; warnings: string[] } | null>(null);
  const [showTemplate, setShowTemplate] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const stepById = (id: string) => proof.steps.find((s) => s.id === id)!;
  const done = state.proofsDone[proof.id]?.modes ?? [];

  const finish = (m: ProofMode, ok: boolean) => {
    feedback(ok ? 'right' : 'wrong', state.settings);
    if (ok) markProof(proof.id, m);
    onFinished?.(m, ok);
  };

  const modes: { id: ProofMode; label: string }[] = [
    { id: 'order', label: '1 Order' },
    { id: 'blanks', label: '2 Fill blanks' },
    { id: 'justify', label: '3 Justify' },
    { id: 'free', label: '4 Write it' },
  ];

  return (
    <View>
      <Card>
        <H3>Claim</H3>
        <RichText>{proof.statement}</RichText>
        <Dim>{proof.source}</Dim>
      </Card>
      <Row style={{ marginBottom: 8 }}>
        {modes.map((m) => (
          <Chip key={m.id} label={`${m.label}${done.includes(m.id) ? ' ✓' : ''}`} active={mode === m.id} onPress={() => setMode(m.id)} />
        ))}
      </Row>

      {mode === 'order' && (
        <View>
          <Dim style={{ marginBottom: 8 }}>Drag the lines (hold ≡) or use the arrows until the proof reads correctly from top to bottom.</Dim>
          <DragList
            items={order}
            onChange={(o) => { setOrder(o); setOrderResult(null); }}
            marks={orderResult ? Object.fromEntries(order.map((id, i) => [id, proof.steps[i]?.id === id ? 'good' : 'bad'])) : undefined}
            render={(id) => <RichText size={font.small + 1}>{stepText(stepById(id).text)}</RichText>}
          />
          <Button title="Check order" onPress={() => { const g = gradeOrder(proof, order); setOrderResult(g); finish('order', g.correct); }} />
          {orderResult && <Verdict ok={orderResult.correct}>{orderResult.correct ? `Perfect order! The idea: ${proof.idea}` : `${orderResult.message} Hint: ${proof.idea}`}</Verdict>}
        </View>
      )}

      {mode === 'blanks' && (
        <View>
          <Dim style={{ marginBottom: 8 }}>Fill in the missing pieces. Plain typing works: eps, delta, a+b, |x-y|.</Dim>
          {proof.steps.map((s, i) => (
            <Card key={s.id}>
              <Text style={{ color: colors.textFaint, fontSize: font.tiny, marginBottom: 4 }}>Line {i + 1}</Text>
              <RichText size={font.small + 1}>{stepText(s.text, blankResult ? fills : {})}</RichText>
              {proof.blanks.filter((b) => s.text.includes(`[[${b.id}]]`)).map((b) => (
                <View key={b.id} style={{ marginTop: 6 }}>
                  {b.options ? (
                    <Row>{b.options.map((o) => <Chip key={o} label={o} active={fills[b.id] === o} onPress={() => setFills({ ...fills, [b.id]: o })} />)}</Row>
                  ) : (
                    <TextInput
                      value={fills[b.id] ?? ''}
                      onChangeText={(t) => { setFills({ ...fills, [b.id]: t }); setBlankResult(null); }}
                      placeholder={b.placeholder ?? 'fill in'}
                      placeholderTextColor={colors.textFaint}
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={{ minHeight: 44, borderRadius: radius.sm, borderWidth: 1.5, borderColor: blankResult ? (blankResult[b.id] ? colors.good : colors.bad) : colors.border, color: colors.text, paddingHorizontal: 12, fontSize: font.body, backgroundColor: colors.bgElevated }}
                    />
                  )}
                  {blankResult && !blankResult[b.id] && <Dim style={{ color: colors.bad }}>Expected something like: {b.accepted[0]}</Dim>}
                </View>
              ))}
            </Card>
          ))}
          <Button title="Check blanks" onPress={() => { const r = Object.fromEntries(proof.blanks.map((b) => [b.id, gradeBlank(b, fills[b.id] ?? '')])); setBlankResult(r); finish('blanks', Object.values(r).every(Boolean)); }} />
          {blankResult && <Verdict ok={Object.values(blankResult).every(Boolean)}>{Object.values(blankResult).every(Boolean) ? 'All blanks right.' : 'Some blanks are not right yet (marked red).'}</Verdict>}
        </View>
      )}

      {mode === 'justify' && (
        <View>
          <Dim style={{ marginBottom: 8 }}>For each line, tap and pick the reason that makes it legal.</Dim>
          {proof.steps.filter((s) => s.justification).map((s) => {
            const status = justResult ? (justResult.correct.includes(s.id) ? 'good' : 'bad') : null;
            return (
              <Card key={s.id} onPress={() => setPickFor(s.id)} accent={status === 'good' ? colors.good : status === 'bad' ? colors.bad : undefined}>
                <RichText size={font.small + 1}>{stepText(s.text, Object.fromEntries(proof.blanks.map((b) => [b.id, b.accepted[0]])))}</RichText>
                <Text style={{ color: picks[s.id] ? colors.accent : colors.textFaint, fontWeight: '700', marginTop: 4 }}>
                  because: {picks[s.id] ? proof.justifications.find((j) => j.id === picks[s.id])?.label : 'tap to choose'}
                </Text>
              </Card>
            );
          })}
          <Button title="Check reasons" onPress={() => { const r = gradeJustifications(proof, picks); setJustResult(r); finish('justify', r.wrong.length === 0); }} />
          {justResult && <Verdict ok={justResult.wrong.length === 0}>{justResult.wrong.length === 0 ? 'Every step is justified. That is exactly what graders look for.' : `${justResult.wrong.length} reason(s) do not fit (red). Ask: which rule makes this line follow from the previous ones?`}</Verdict>}
          <Sheet visible={pickFor !== null} onClose={() => setPickFor(null)} title="Why is this line true?">
            {proof.justifications.map((j) => (
              <Card key={j.id} onPress={() => { if (pickFor) setPicks({ ...picks, [pickFor]: j.id }); setPickFor(null); setJustResult(null); }}>
                <Text style={{ color: colors.text, fontSize: font.body }}>{j.label}</Text>
              </Card>
            ))}
          </Sheet>
        </View>
      )}

      {mode === 'free' && (
        <View>
          <Dim style={{ marginBottom: 8 }}>Write the whole proof from memory, like in the exam. Plain text is fine. I check for the key ingredients.</Dim>
          <TextInput
            value={free}
            onChangeText={(t) => { setFree(t); setFreeResult(null); }}
            multiline
            placeholder="Let ... Then ... Hence ..."
            placeholderTextColor={colors.textFaint}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ minHeight: 180, textAlignVertical: 'top', borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, color: colors.text, padding: 12, fontSize: font.body, backgroundColor: colors.bgElevated }}
          />
          <Row style={{ marginVertical: 8 }}>
            <Button small kind="secondary" title={showPad ? 'Hide scratch pad' : 'Scratch pad'} onPress={() => setShowPad(!showPad)} />
          </Row>
          {showPad && <DrawPad />}
          <Button title="Check my proof" onPress={() => { const r = checkKeyPhrases(free, proof.keyPhrases ?? []); const warnings = proofWarnings(free); setFreeResult({ ...r, warnings }); finish('free', r.ok); }} />
          {freeResult && (
            <Verdict ok={freeResult.ok}>
              {(freeResult.ok ? 'All key ingredients are there.' : `Missing: ${freeResult.missing.join(', ')}.`) + (freeResult.warnings.length ? `\n\n${freeResult.warnings.join('\n')}` : '')}
            </Verdict>
          )}
        </View>
      )}

      <Section title="What to write in the exam">
        {showTemplate ? (
          <Card><RichText size={font.small + 1}>{proof.examTemplate}</RichText></Card>
        ) : (
          <Button kind="ghost" title="Show the exam template" onPress={() => setShowTemplate(true)} />
        )}
      </Section>
    </View>
  );
}
