import React, { useState } from 'react';
import { Text } from 'react-native';
import { Stack } from 'expo-router';
import { STATEMENTS, findCounterexample, SEQUENCES, FUNCTIONS } from '../../lib/counterexample';
import { Button, Card, Dim, H2, Row, Screen, Section, StuckButton, Verdict } from '../components/ui';
import { MathView } from '../components/Math';
import { colors, font } from '../theme';
import { useStore } from '../state/store';
import { feedback } from '../state/feedback';

export default function CounterexampleLab() {
  const { state } = useStore();
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Counterexample finder' }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Prove or disprove</H2>
        <StuckButton visual="Picture the typical bad guys: (-1)^n jumps, 1/x blows up at an open end, |x| has a kink, sgn has a jump, x^2 gets steeper and steeper." algebraic="To disprove: one concrete example where all hypotheses hold and the conclusion fails. Then compare with the real theorem: which hypothesis is missing?" />
      </Row>
      <Dim>Decide first. Then see a counterexample from the specimen library, with numbers, and the hypothesis the real theorem needs.</Dim>
      {STATEMENTS.map((s) => {
        const picked = answers[s.id];
        const res = picked !== undefined ? findCounterexample(s.id) : null;
        return (
          <Card key={s.id}>
            <Text style={{ color: colors.text, fontSize: font.body, fontWeight: '600' }}>{s.text}</Text>
            {picked === undefined ? (
              <Row style={{ marginTop: 8 }}>
                <Button small title="True" kind="secondary" onPress={() => { setAnswers({ ...answers, [s.id]: true }); feedback(s.isTrue ? 'right' : 'wrong', state.settings); }} />
                <Button small title="False" kind="secondary" onPress={() => { setAnswers({ ...answers, [s.id]: false }); feedback(!s.isTrue ? 'right' : 'wrong', state.settings); }} />
              </Row>
            ) : (
              <Verdict ok={picked === s.isTrue}>
                {`${s.isTrue ? 'True' : 'False'}. ${res?.explanation ?? ''}${res?.numericEvidence ? `\n\nNumbers: ${res.numericEvidence}` : ''}${s.theorem ? `\n\nReal theorem: ${s.theorem}.` : ''}`}
              </Verdict>
            )}
          </Card>
        );
      })}
      <Section title="Specimen library: sequences">
        {SEQUENCES.map((sp) => (
          <Card key={sp.id} style={{ paddingVertical: 8 }}>
            <MathView latex={sp.latex} />
            <Dim>{Object.entries(sp.props).map(([k, v]) => `${v ? '✓' : '✗'} ${k}`).join('  ')}</Dim>
          </Card>
        ))}
      </Section>
      <Section title="Specimen library: functions">
        {FUNCTIONS.map((sp) => (
          <Card key={sp.id} style={{ paddingVertical: 8 }}>
            <MathView latex={sp.latex} />
            <Dim>on {sp.domain}: {sp.note}</Dim>
            <Dim>{Object.entries(sp.props).map(([k, v]) => `${v ? '✓' : '✗'} ${k}`).join('  ')}</Dim>
          </Card>
        ))}
      </Section>
    </Screen>
  );
}
