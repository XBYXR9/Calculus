import React, { useEffect, useMemo, useState } from 'react';
import { Text } from 'react-native';
import { Stack, router } from 'expo-router';
import { Button, Card, Dim, H2, Progress, Screen, StuckButton } from '../components/ui';
import { ChallengeRunner } from '../components/ChallengeRunner';
import { colors, font } from '../theme';
import { useStore } from '../state/store';
import { findChallenge, moduleById } from '../../content';
import { dueItems, nextDue } from '../../lib/srs';
import { scheduleReviewReminder } from '../state/notifications';

/** Spaced repetition: old mistakes come back after 1, 3, 7 days. */
export default function Review() {
  const { state, reviewMistake } = useStore();
  const queue = useMemo(() => dueItems(state.notebook.map((e) => e.srs)).map((i) => i.id), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const entry = state.notebook.find((e) => e.id === queue[i]);
  const ch = entry ? findChallenge(entry.moduleId, entry.challengeId) : undefined;

  useEffect(() => {
    if (state.settings.reminders) scheduleReviewReminder(nextDue(state.notebook.map((e) => e.srs)), state.settings.reminderHour);
  }, [state.notebook, state.settings.reminders, state.settings.reminderHour]);

  if (queue.length === 0 || i >= queue.length) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Review' }} />
        <H2>{queue.length === 0 ? 'Nothing due right now.' : 'Review done!'}</H2>
        <Dim>Mistakes come back after 1, 3 and 7 days. {state.settings.reminders ? 'A reminder is scheduled.' : 'Turn on reminders in Settings if you like.'}</Dim>
        <Button title="Back home" onPress={() => router.back()} style={{ marginTop: 12 }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: `Review ${i + 1}/${queue.length}` }} />
      <Progress value={i / queue.length} color={colors.warn} />
      {entry && (
        <Card style={{ marginTop: 10 }} accent={colors.warn}>
          <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800' }}>{moduleById(entry.moduleId)?.title.toUpperCase()}</Text>
          <Dim>Last time you wrote: {entry.wrong}</Dim>
        </Card>
      )}
      {ch && entry ? (
        <>
          <StuckButton visual={moduleById(entry.moduleId)!.stuck.visual} algebraic={moduleById(entry.moduleId)!.stuck.algebraic} />
          <ChallengeRunner key={entry.id} moduleId={entry.moduleId} challenge={ch} onResult={(ok) => { if (answered === null) { setAnswered(ok); reviewMistake(entry.id, ok); } }} />
        </>
      ) : (
        <Dim>This challenge no longer exists.</Dim>
      )}
      <Button title="Next" style={{ marginTop: 12 }} onPress={() => { if (answered === null && entry) reviewMistake(entry.id, false); setAnswered(null); setI(i + 1); }} />
    </Screen>
  );
}
