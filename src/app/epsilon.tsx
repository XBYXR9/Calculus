import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { Stack } from 'expo-router';
import { tryParse } from '../../lib/expr/parser';
import { toFn } from '../../lib/numeric';
import { checkKeyPhrases } from '../../lib/proofs';
import { proofWarnings } from '../../lib/mistakes';
import { EpsDeltaWidget, EpsNWidget } from '../components/Widgets';
import { MathInput } from '../components/MathInput';
import { Button, Card, Chip, Dim, H2, Row, Screen, Section, StuckButton, Verdict } from '../components/ui';
import { RichText } from '../components/Math';
import { colors, font, radius } from '../theme';
import { useStore } from '../state/store';
import { feedback } from '../state/feedback';

const r = String.raw;

const TEMPLATES = {
  N: r`**Template (Def 4.5).** Let $\varepsilon > 0$. Choose $n_0 \in \mathbb{N}$ with $n_0 > \dots$ (Archimedes). Then for all $n \ge n_0$: $|a_n - a| = \dots \le \dots < \varepsilon$. $\square$`,
  delta: r`**Template (Thm 9.3).** Let $\varepsilon > 0$. Choose $\delta = \min(1, \dots)$. Let $|x - x_0| < \delta$. Then $|f(x) - f(x_0)| = \dots \le \dots < \varepsilon$. $\square$`,
};

export default function EpsilonGame() {
  const { state } = useStore();
  const [kind, setKind] = useState<'N' | 'delta'>('N');
  const [seq, setSeq] = useState('(n+1)/n');
  const [L, setL] = useState('1');
  const [fx, setFx] = useState('x^2');
  const [a, setA] = useState('2');
  const [applied, setApplied] = useState({ seq: '(n+1)/n', L: 1, fx: 'x^2', a: 2 });
  const [proof, setProof] = useState('');
  const [res, setRes] = useState<{ ok: boolean; text: string } | null>(null);

  const apply = () => {
    const l = tryParse(L);
    const av = tryParse(a);
    setApplied({ seq, L: l.ok ? toFn(l.node)(0) : 0, fx, a: av.ok ? toFn(av.node)(0) : 0 });
  };

  const checkProof = () => {
    const groups = kind === 'N'
      ? [['let'], ['\\varepsilon > 0', 'eps > 0', 'ε > 0', 'epsilon > 0', 'ε>0', 'eps>0'], ['n_0', 'n0', 'N'], ['n \\ge', 'n >=', 'n ≥', 'for all n'], ['< \\varepsilon', '< eps', '< ε', '<ε', '<eps']]
      : [['let'], ['\\varepsilon > 0', 'eps > 0', 'ε > 0', 'epsilon > 0', 'ε>0', 'eps>0'], ['\\delta', 'delta', 'δ'], ['|x -', '|x-'], ['< \\varepsilon', '< eps', '< ε', '<ε', '<eps']];
    const k = checkKeyPhrases(proof, groups);
    const w = proofWarnings(proof);
    const ok = k.ok;
    feedback(ok ? 'right' : 'wrong', state.settings);
    setRes({ ok, text: ok ? `The structure is right: quantifiers in order and the final < epsilon.${w.length ? '\n\n' + w.join('\n') : ''}` : `Missing: ${k.missing.join(', ')}. Every proof of this type starts with "Let epsilon > 0", names its ${kind === 'N' ? 'n_0' : 'delta'}, and ends with "< epsilon".` });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Epsilon game' }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <Row>
          <Chip label="epsilon-N (sequences)" active={kind === 'N'} onPress={() => { setKind('N'); setRes(null); }} />
          <Chip label="epsilon-delta (functions)" active={kind === 'delta'} onPress={() => { setKind('delta'); setRes(null); }} />
        </Row>
        <StuckButton visual="The opponent draws a horizontal tube of half-width epsilon. You must find where (N) or how close (delta) everything stays inside. A red point is an escape: your choice was too generous." algebraic="Scratch work: start from |a_n - a| < epsilon (or |f(x) - L| < epsilon) and solve for n (or for |x - x0|). That tells you N or delta. Then write the proof forwards." />
      </Row>

      {kind === 'N' ? (
        <Card>
          <H2>Your sequence</H2>
          <Dim>a_n =</Dim>
          <MathInput value={seq} onChange={setSeq} showPreview />
          <Dim>claimed limit a =</Dim>
          <TextInput value={L} onChangeText={setL} style={inputStyle} />
          <Button small title="Play" onPress={apply} style={{ marginTop: 8 }} />
          <EpsNWidget key={`${applied.seq}|${applied.L}`} f={applied.seq} L={applied.L} />
        </Card>
      ) : (
        <Card>
          <H2>Your function</H2>
          <Dim>f(x) =</Dim>
          <MathInput value={fx} onChange={setFx} />
          <Dim>at x0 =</Dim>
          <TextInput value={a} onChangeText={setA} style={inputStyle} />
          <Button small title="Play" onPress={apply} style={{ marginTop: 8 }} />
          <EpsDeltaWidget key={`${applied.fx}|${applied.a}`} f={applied.fx} a={applied.a} />
        </Card>
      )}

      <Section title="Now write the proof">
        <Card><RichText size={font.small + 1}>{TEMPLATES[kind]}</RichText></Card>
        <TextInput value={proof} onChangeText={(t) => { setProof(t); setRes(null); }} multiline placeholder="Let eps > 0. ..." placeholderTextColor={colors.textFaint} autoCapitalize="none" style={[inputStyle, { minHeight: 150, textAlignVertical: 'top' }]} />
        <Button title="Check structure" onPress={checkProof} style={{ marginTop: 8 }} />
        {res && <Verdict ok={res.ok}>{res.text}</Verdict>}
      </Section>
    </Screen>
  );
}

const inputStyle = { minHeight: 44, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, color: colors.text, paddingHorizontal: 12, paddingVertical: 8, fontSize: font.body, backgroundColor: colors.bgElevated, marginTop: 4 } as const;
