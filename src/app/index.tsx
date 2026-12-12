import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { MODULES } from '../../content';
import { moduleProgress } from '../progress';
import { dueItems, streak } from '../../lib/srs';
import { Button, Card, Dim, H1, Progress, Row, Screen, Section, StuckButton } from '../components/ui';
import { colors, font } from '../theme';
import { useStore } from '../state/store';

export default function Home() {
  const { state, ready, unlockModule } = useStore();
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const due = dueItems(state.notebook.map((e) => ({ ...e.srs, entry: e })));
  const days = streak(state.practiceDays);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ title: 'Calculus Gym', headerRight: () => <Text onPress={() => router.push('/settings')} style={{ color: colors.textDim, fontSize: 22, paddingHorizontal: 8 }} accessibilityLabel="Settings">⚙</Text> }} />
      <ScrollScreen>
        <H1>Hey! Ready to lift some limits?</H1>
        <Row gap={10} style={{ marginBottom: 12 }}>
          <Stat label="day streak" value={`${days}`} icon="🔥" />
          <Stat label="stars" value={`${state.stars}`} icon="⭐" />
          <Stat label="solved" value={`${Object.keys(state.solved).length}`} icon="✅" />
        </Row>

        {due.length > 0 && (
          <Card onPress={() => router.push('/review')} accent={colors.warn}>
            <Text style={{ color: colors.warn, fontWeight: '800', fontSize: font.h3 }}>{due.length} old mistake{due.length > 1 ? 's' : ''} want a rematch</Text>
            <Dim>Spaced repetition: each comes back after 1, 3 and 7 days.</Dim>
          </Card>
        )}

        <Section title="Labs and training">
          <Row>
            <Button small kind="secondary" title="Exam training" onPress={() => router.push('/exam')} />
            <Button small kind="secondary" title="Graph lab" onPress={() => router.push('/graph')} />
            <Button small kind="secondary" title="Epsilon game" onPress={() => router.push('/epsilon')} />
            <Button small kind="secondary" title="Counterexamples" onPress={() => router.push('/counterexample')} />
            <Button small kind="secondary" title="Notebook" onPress={() => router.push('/notebook')} />
            <Button small kind="secondary" title="Cheat sheet" onPress={() => router.push('/cheatsheet')} />
          </Row>
        </Section>

        <Section title="Modules">
          {MODULES.map((m, i) => {
            const unlocked = !!state.modulesUnlocked[m.id];
            const p = moduleProgress(m, state.solved, state.lessonsDone);
            return (
              <Card key={m.id} delay={Math.min(i, 8) * 40} onPress={() => (unlocked ? router.push({ pathname: '/module/[id]', params: { id: m.id } }) : unlockModule(m.id))} style={{ opacity: unlocked ? 1 : 0.6 }} accent={p.frac >= 0.999 ? colors.good : unlocked ? colors.accent : undefined}>
                <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800' }}>MODULE {m.number}{m.placeholder ? '  ·  PREVIEW' : ''}</Text>
                    <Text style={{ color: colors.text, fontSize: font.h3, fontWeight: '700' }}>{m.title}</Text>
                    <Dim>{m.lecture}</Dim>
                  </View>
                  <Text style={{ fontSize: 22 }}>{unlocked ? (p.frac >= 0.999 ? '🏆' : '›') : '🔒'}</Text>
                </Row>
                {unlocked ? (
                  <View style={{ marginTop: 8 }}>
                    <Progress value={p.frac} />
                    <Dim style={{ marginTop: 4 }}>{p.lessons}/{p.lessonTotal} lessons · {p.done}/{p.total} challenges</Dim>
                  </View>
                ) : (
                  <Dim style={{ marginTop: 6 }}>Finish the previous lessons to unlock, or tap to unlock it anyway.</Dim>
                )}
              </Card>
            );
          })}
        </Section>
        <Row style={{ justifyContent: 'flex-end', marginTop: 8 }}>
          <StuckButton visual="Start with Module 1 and do the lessons in order: every lesson goes picture, then definition, then example, then your turn." algebraic="Stuck on a specific exercise? Open it: every challenge has three hints and a Stuck? button with a second explanation." />
        </Row>
      </ScrollScreen>
    </View>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={{ flex: 1, minWidth: 90, backgroundColor: colors.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.border }}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <Text style={{ color: colors.text, fontSize: font.h2, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: colors.textDim, fontSize: font.tiny }}>{label}</Text>
    </View>
  );
}

function ScrollScreen({ children }: { children: React.ReactNode }) {
  return <Screen>{children}</Screen>;
}
