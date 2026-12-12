import React from 'react';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { findChallenge, moduleById, allChallenges } from '../../../../content';
import { Button, H1, H2, Row, Screen, StuckButton, Dim } from '../../../components/ui';
import { ChallengeRunner } from '../../../components/ChallengeRunner';
import { DrawPad } from '../../../components/DrawPad';

export default function ChallengeScreen() {
  const { moduleId, challengeId } = useLocalSearchParams<{ moduleId: string; challengeId: string }>();
  const m = moduleById(String(moduleId));
  const ch = findChallenge(String(moduleId), String(challengeId));
  const [pad, setPad] = React.useState(false);
  if (!m || !ch) return <Screen><H1>Challenge not found</H1></Screen>;
  const list = allChallenges(m).filter((c) => m.challenges.includes(c));
  const idx = list.findIndex((c) => c.id === ch.id);
  const next = list[idx + 1];

  return (
    <Screen>
      <Stack.Screen options={{ title: m.short }} />
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <H2 style={{ flex: 1 }}>{ch.title}</H2>
        <StuckButton visual={m.stuck.visual} algebraic={m.stuck.algebraic} />
      </Row>
      {ch.exam && <Dim style={{ marginBottom: 6 }}>Exam style · {ch.points ?? 2} points</Dim>}
      <ChallengeRunner key={ch.id} moduleId={m.id} challenge={ch} />
      <Row style={{ marginTop: 16 }}>
        <Button small kind="secondary" title={pad ? 'Hide scratch paper' : 'Scratch paper'} onPress={() => setPad(!pad)} />
        {next && <Button small title="Next challenge ›" onPress={() => router.replace({ pathname: '/challenge/[moduleId]/[challengeId]', params: { moduleId: m.id, challengeId: next.id } })} />}
      </Row>
      {pad && <DrawPad />}
    </Screen>
  );
}
