import React, { useState } from 'react';
import { Text } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { moduleById } from '../../../../content';
import { Button, Card, Dim, H2, Row, Screen, StuckButton, Progress } from '../../../components/ui';
import { RichText } from '../../../components/Math';
import { Widget } from '../../../components/Widgets';
import { ChallengeRunner } from '../../../components/ChallengeRunner';
import { colors, font } from '../../../theme';
import { useStore } from '../../../state/store';
import { nextToUnlock } from '../../../progress';

const KIND_LABEL = { analogy: 'Picture it', formal: 'The real definition', example: 'Worked example', yourTurn: 'Your turn' } as const;
const KIND_COLOR = { analogy: colors.warn, formal: colors.accent, example: colors.accent2, yourTurn: colors.good } as const;

export default function Lesson() {
  const { moduleId, topicId } = useLocalSearchParams<{ moduleId: string; topicId: string }>();
  const m = moduleById(String(moduleId));
  const topic = m?.topics.find((t) => t.id === topicId);
  const { state, markLesson, unlockModule } = useStore();
  const [page, setPage] = useState(0);
  const [solvedHere, setSolvedHere] = useState(false);
  if (!m || !topic) return <Screen><H2>Lesson not found</H2></Screen>;
  const pg = topic.pages[page];
  const last = page === topic.pages.length - 1;

  const finish = () => {
    markLesson(m.id, topic.id);
    const lessons = { ...state.lessonsDone, [`${m.id}/${topic.id}`]: true };
    const next = nextToUnlock(m.id, lessons);
    if (next) unlockModule(next);
    const idx = m.topics.findIndex((t) => t.id === topic.id);
    const nextTopic = m.topics[idx + 1];
    if (nextTopic) router.replace({ pathname: '/lesson/[moduleId]/[topicId]', params: { moduleId: m.id, topicId: nextTopic.id } });
    else router.back();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: topic.title }} />
      <Progress value={(page + 1) / topic.pages.length} color={KIND_COLOR[pg.kind]} />
      <Row style={{ justifyContent: 'space-between', marginVertical: 10 }}>
        <Text style={{ color: KIND_COLOR[pg.kind], fontWeight: '800', fontSize: font.small, letterSpacing: 1 }}>{KIND_LABEL[pg.kind].toUpperCase()} · {page + 1}/{topic.pages.length}</Text>
        <StuckButton visual={m.stuck.visual} algebraic={m.stuck.algebraic} />
      </Row>
      <Animated.View key={page} entering={FadeInRight.duration(280)}>
        <H2>{pg.title}</H2>
        <Card><RichText>{pg.body}</RichText></Card>
        {pg.widget && <Card><Widget name={pg.widget.name} params={pg.widget.params} /></Card>}
        {pg.challenge && (
          <Card accent={colors.good}>
            <ChallengeRunner key={pg.challenge.id} moduleId={m.id} challenge={pg.challenge} onResult={(ok) => ok && setSolvedHere(true)} />
          </Card>
        )}
      </Animated.View>
      <Row style={{ marginTop: 12 }}>
        {page > 0 && <Button kind="secondary" title="Back" onPress={() => setPage(page - 1)} style={{ flex: 1 }} />}
        {!last && <Button title="Next" onPress={() => setPage(page + 1)} style={{ flex: 2 }} />}
        {last && <Button kind={solvedHere || !pg.challenge ? 'good' : 'primary'} title={solvedHere || !pg.challenge ? 'Lesson done!' : 'Finish lesson'} onPress={finish} style={{ flex: 2 }} />}
      </Row>
      {last && pg.challenge && !solvedHere && <Dim style={{ marginTop: 6, textAlign: 'center' }}>You can finish now, but try the your-turn exercise first.</Dim>}
    </Screen>
  );
}
