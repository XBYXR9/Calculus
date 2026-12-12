import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { moduleById, allChallenges } from '../../../content';
import { Button, Card, Chip, Dim, H1, Row, Screen, Section, StuckButton, Progress } from '../../components/ui';
import { RichText, MathView } from '../../components/Math';
import { colors, font } from '../../theme';
import { useStore } from '../../state/store';
import { moduleProgress } from '../../progress';

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = moduleById(String(id));
  const { state } = useStore();
  const [showRemember, setShowRemember] = useState(false);
  if (!m) return <Screen><H1>Module not found</H1></Screen>;
  const p = moduleProgress(m, state.solved, state.lessonsDone);
  const chs = allChallenges(m).filter((c) => m.challenges.includes(c));

  return (
    <Screen>
      <Stack.Screen options={{ title: `Module ${m.number}` }} />
      <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800' }}>{m.lecture.toUpperCase()}</Text>
      <H1>{m.title}</H1>
      <RichText>{m.summary}</RichText>
      <Progress value={p.frac} />
      <Row style={{ justifyContent: 'flex-end', marginTop: 8 }}><StuckButton visual={m.stuck.visual} algebraic={m.stuck.algebraic} /></Row>

      <Section title="Lessons">
        {m.topics.map((t, i) => {
          const done = !!state.lessonsDone[`${m.id}/${t.id}`];
          return (
            <Card key={t.id} delay={i * 50} accent={done ? colors.good : colors.accent} onPress={() => router.push({ pathname: '/lesson/[moduleId]/[topicId]', params: { moduleId: m.id, topicId: t.id } })}>
              <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: font.h3, fontWeight: '700' }}>{t.title}</Text>
                  <Dim>{t.pages.map((pg) => pg.kind === 'yourTurn' ? 'your turn' : pg.kind).join(' · ')}</Dim>
                </View>
                <Text style={{ fontSize: 20 }}>{done ? '✅' : '▶'}</Text>
              </Row>
            </Card>
          );
        })}
      </Section>

      <Section title="What do I need to remember?">
        <Card>
          <RichText>{m.remember.prompt}</RichText>
          {showRemember ? <View style={{ marginTop: 8, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 }}><RichText>{m.remember.answer}</RichText></View> : <Button small kind="ghost" title="Say it in your head, then reveal" onPress={() => setShowRemember(true)} />}
        </Card>
      </Section>

      <Section title={`Challenges (${p.done}/${p.total})`}>
        {chs.map((c, i) => {
          const s = state.solved[`${m.id}/${c.id}`];
          return (
            <Card key={c.id} delay={Math.min(i, 10) * 30} onPress={() => router.push({ pathname: '/challenge/[moduleId]/[challengeId]', params: { moduleId: m.id, challengeId: c.id } })} accent={s ? colors.good : undefined} style={{ paddingVertical: 12 }}>
              <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: font.body, fontWeight: '700' }}>{c.title}</Text>
                  <Dim>{labelFor(c.type)}{c.exam ? ' · exam style' : ''}</Dim>
                </View>
                <Text style={{ fontSize: 18 }}>{s ? (s.usedSolution ? '☑' : '✅') : '›'}</Text>
              </Row>
            </Card>
          );
        })}
      </Section>

      {m.proofs.length > 0 && (
        <Section title="Lecture proofs">
          {m.proofs.map((pr) => (
            <Card key={pr.id} onPress={() => router.push({ pathname: '/proof/[id]', params: { id: pr.id } })} accent={state.proofsDone[pr.id]?.modes.includes('free') ? colors.good : colors.accent2}>
              <Text style={{ color: colors.text, fontSize: font.body, fontWeight: '700' }}>{pr.title}</Text>
              <Dim>{pr.source} · {(state.proofsDone[pr.id]?.modes ?? []).length}/4 steps done</Dim>
            </Card>
          ))}
        </Section>
      )}

      <Section title="Definitions and theorems">
        <Row>{m.flashcards.map((f) => <Chip key={f.id} label={f.name} onPress={() => router.push({ pathname: '/exam/flashcards', params: { module: m.id } })} />)}</Row>
      </Section>

      <Section title="Formulas">
        {m.formulas.map((f) => (
          <Card key={f.title} style={{ paddingVertical: 10 }}>
            <Dim>{f.title}</Dim>
            <MathView latex={f.latex} />
          </Card>
        ))}
      </Section>
    </Screen>
  );
}

function labelFor(t: string) {
  return ({ expr: 'compute', number: 'compute', limit: 'limit', choice: 'quiz', multi: 'quiz', set: 'solve for a set', supinf: 'sup / inf', series: 'series test', radius: 'radius', epsdelta: 'epsilon game', proof: 'proof', truefalse: 'prove or disprove', sketch: 'sketch', ode: 'ODE', text: 'write it', technique: 'pick the tool' } as Record<string, string>)[t] ?? t;
}
