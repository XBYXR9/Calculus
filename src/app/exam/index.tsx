import React from 'react';
import { Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { ALL_PROOFS, moduleById } from '../../../content';
import { Button, Card, Dim, H2, Row, Screen, Section, StuckButton } from '../../components/ui';
import { colors, font } from '../../theme';
import { useStore } from '../../state/store';

export default function ExamHub() {
  const { state } = useStore();
  const last = state.exams.slice(-5).reverse();
  const randomProof = () => {
    const p = ALL_PROOFS[Math.floor(Math.random() * ALL_PROOFS.length)];
    router.push({ pathname: '/proof/[id]', params: { id: p.id, mode: 'free' } });
  };
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Exam training' }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Train like it is exam day</H2>
        <StuckButton visual="Start with a short timed set. When those feel easy, do the full mock exam." algebraic="After every mock exam you get a per-topic score and the module to do next." />
      </Row>
      <Card onPress={() => router.push({ pathname: '/exam/run', params: { kind: 'timed' } })} accent={colors.accent}>
        <Text style={styles.title}>Timed mixed set</Text>
        <Dim>6 exam-style problems from the modules you unlocked, 20 minutes. Bonus-test style.</Dim>
      </Card>
      <Card onPress={() => router.push({ pathname: '/exam/run', params: { kind: 'mock' } })} accent={colors.accent2}>
        <Text style={styles.title}>Final mock exam</Text>
        <Dim>14 problems across the whole course, 90 minutes, score and breakdown at the end.</Dim>
      </Card>
      <Card onPress={() => router.push('/exam/flashcards')} accent={colors.warn}>
        <Text style={styles.title}>Definitions and theorems drill</Text>
        <Dim>State it exactly. I check the key words and the hypotheses the exam loves to drop.</Dim>
      </Card>
      <Card onPress={randomProof} accent={colors.good}>
        <Text style={styles.title}>Prove it from scratch</Text>
        <Dim>A random lecture proof ({ALL_PROOFS.length} in the pool). Write it, then compare with the exam template.</Dim>
      </Card>

      <Section title="Recent results">
        {last.length === 0 && <Dim>No exams yet.</Dim>}
        {last.map((e) => {
          const weakest = Object.entries(e.perTopic).sort((a, b) => a[1].got / a[1].max - b[1].got / b[1].max)[0];
          return (
            <Card key={e.id} style={{ paddingVertical: 10 }}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{e.kind === 'mock' ? 'Mock exam' : 'Timed set'} · {e.score}/{e.max} ({Math.round((100 * e.score) / Math.max(1, e.max))}%)</Text>
              <Dim>{new Date(e.at).toLocaleString()}{weakest ? ` · weakest: ${moduleById(weakest[0])?.title ?? weakest[0]}` : ''}</Dim>
            </Card>
          );
        })}
      </Section>
      <Button kind="ghost" title="Mistake notebook" onPress={() => router.push('/notebook')} style={{ marginTop: 8 }} />
    </Screen>
  );
}

const styles = { title: { color: colors.text, fontSize: font.h3, fontWeight: '700' as const } };
