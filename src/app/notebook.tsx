import React, { useState } from 'react';
import { Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, Card, Chip, Dim, H2, Row, Screen, StuckButton } from '../components/ui';
import { RichText } from '../components/Math';
import { colors, font } from '../theme';
import { useStore } from '../state/store';
import { moduleById } from '../../content';
import { dueItems } from '../../lib/srs';

export default function Notebook() {
  const { state, removeMistake } = useStore();
  const [filter, setFilter] = useState<string | null>(null);
  const due = new Set(dueItems(state.notebook.map((e) => e.srs)).map((i) => i.id));
  const modules = [...new Set(state.notebook.map((e) => e.moduleId))];
  const list = state.notebook.filter((e) => !filter || e.moduleId === filter);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Mistake notebook' }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>{state.notebook.length} mistakes, {due.size} due</H2>
        <StuckButton visual="Each card: what you wrote (red), what is right (green), and the one-line reason." algebraic="Mistakes come back after 1, 3 and 7 days in Review. Right three times in a row and they retire." />
      </Row>
      {due.size > 0 && <Button title={`Review ${due.size} now`} onPress={() => router.push('/review')} style={{ marginBottom: 10 }} />}
      <Row style={{ marginBottom: 8 }}>
        <Chip label="all" active={!filter} onPress={() => setFilter(null)} />
        {modules.map((m) => <Chip key={m} label={moduleById(m)?.short ?? m} active={filter === m} onPress={() => setFilter(m)} />)}
      </Row>
      {list.length === 0 && <Dim>No mistakes here. Either you are a genius or you have not started yet.</Dim>}
      {list.map((e) => (
        <Card key={e.id} accent={due.has(e.id) ? colors.warn : e.srs.retired ? colors.good : colors.border}>
          <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800' }}>{(moduleById(e.moduleId)?.title ?? e.moduleId).toUpperCase()} · {new Date(e.createdAt).toLocaleDateString()}</Text>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: font.body }}>{e.topic}</Text>
          <Text style={{ color: colors.bad, marginTop: 4 }}>You: {e.wrong}</Text>
          <Text style={{ color: colors.good, marginTop: 2 }}>Right: {e.correct}</Text>
          {e.why ? <RichText size={font.small} color={colors.textDim}>{`Why: ${e.why}`}</RichText> : null}
          <Row style={{ marginTop: 6 }}>
            <Button small kind="secondary" title="Try again" onPress={() => router.push({ pathname: '/challenge/[moduleId]/[challengeId]', params: { moduleId: e.moduleId, challengeId: e.challengeId } })} />
            <Button small kind="ghost" title="Remove" onPress={() => removeMistake(e.id)} />
            <Dim>{e.srs.retired ? 'retired' : `stage ${e.srs.stage + 1}/3`}</Dim>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
