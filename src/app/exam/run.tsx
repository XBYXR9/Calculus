import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { MODULES, moduleById } from '../../../content';
import type { Challenge } from '../../../content/types';
import { Button, Card, Dim, H1, H2, Progress, Row, Screen, Section } from '../../components/ui';
import { ChallengeRunner } from '../../components/ChallengeRunner';
import { colors, font } from '../../theme';
import { useStore } from '../../state/store';

type Item = { moduleId: string; ch: Challenge };

const EXCLUDED = new Set(['proof', 'epsdelta']);

function pick(kind: 'timed' | 'mock', unlocked: Record<string, boolean>): Item[] {
  const pool: Item[] = [];
  for (const m of MODULES) {
    if (m.placeholder) continue;
    if (kind === 'timed' && !unlocked[m.id]) continue;
    for (const ch of m.challenges) if (ch.exam && !EXCLUDED.has(ch.type)) pool.push({ moduleId: m.id, ch });
  }
  const shuffled = pool.sort(() => Math.random() - 0.5);
  const n = kind === 'timed' ? 6 : 14;
  if (kind === 'timed') return shuffled.slice(0, n);
  // mock: spread over modules, at most 2 per module
  const per: Record<string, number> = {};
  const out: Item[] = [];
  for (const it of shuffled) {
    if ((per[it.moduleId] ?? 0) >= 1 && out.length < MODULES.length - 2) continue;
    if ((per[it.moduleId] ?? 0) >= 2) continue;
    per[it.moduleId] = (per[it.moduleId] ?? 0) + 1;
    out.push(it);
    if (out.length >= n) break;
  }
  return out;
}

export default function ExamRun() {
  const { kind: k } = useLocalSearchParams<{ kind: string }>();
  const kind = k === 'mock' ? 'mock' : 'timed';
  const { state, recordExam } = useStore();
  const items = useMemo(() => pick(kind, state.modulesUnlocked), []); // eslint-disable-line react-hooks/exhaustive-deps
  const total = items.reduce((s, it) => s + (it.ch.points ?? 2), 0);
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [handedIn, setHandedIn] = useState(false);
  const limit = (kind === 'mock' ? 90 : 20) * 60;
  const [left, setLeft] = useState(limit);
  const saved = useRef(false);

  const finished = handedIn || left === 0;
  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => setLeft((l) => (l <= 1 ? 0 : l - 1)), 1000);
    return () => clearInterval(t);
  }, [finished]);

  const score = Object.values(scores).reduce((a, b) => a + b, 0);
  const perTopic = useMemo(() => {
    const out: Record<string, { got: number; max: number }> = {};
    items.forEach((it, idx) => {
      const cur = out[it.moduleId] ?? { got: 0, max: 0 };
      out[it.moduleId] = { got: cur.got + (scores[idx] ?? 0), max: cur.max + (it.ch.points ?? 2) };
    });
    return out;
  }, [items, scores]);

  useEffect(() => {
    if (finished && !saved.current && items.length) {
      saved.current = true;
      recordExam({ kind, score, max: total, perTopic });
    }
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  if (items.length === 0) {
    return <Screen><H2>No exam problems available yet.</H2><Dim>Unlock more modules first.</Dim></Screen>;
  }

  if (finished) {
    const ranked = Object.entries(perTopic).sort((a, b) => a[1].got / a[1].max - b[1].got / b[1].max);
    const weakest = ranked.filter(([, v]) => v.got < v.max).slice(0, 3);
    const rec = weakest[0] ? moduleById(weakest[0][0]) : undefined;
    const pct = Math.round((100 * score) / Math.max(1, total));
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Results' }} />
        <H1>{score} / {total} points ({pct}%)</H1>
        <Dim>{pct >= 85 ? 'Excellent. You are exam ready on these topics.' : pct >= 50 ? 'Solid base. Fix the weak spots below.' : 'Good that you found this now and not in the exam. Work through the recommended module.'}</Dim>
        <Section title="Per topic">
          {ranked.map(([mid, v]) => (
            <View key={mid} style={{ marginBottom: 10 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ color: colors.text }}>{moduleById(mid)?.title}</Text>
                <Text style={{ color: colors.textDim }}>{v.got}/{v.max}</Text>
              </Row>
              <Progress value={v.got / v.max} color={v.got / v.max >= 0.75 ? colors.good : v.got / v.max >= 0.4 ? colors.warn : colors.bad} />
            </View>
          ))}
        </Section>
        {weakest.length > 0 && (
          <Section title="Weakest topics">
            {weakest.map(([mid]) => <Dim key={mid}>• {moduleById(mid)?.title}</Dim>)}
          </Section>
        )}
        {rec && (
          <Card accent={colors.accent} onPress={() => router.replace({ pathname: '/module/[id]', params: { id: rec.id } })}>
            <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800' }}>RECOMMENDED NEXT</Text>
            <Text style={{ color: colors.text, fontSize: font.h3, fontWeight: '700' }}>Module {rec.number}: {rec.title}</Text>
          </Card>
        )}
        <Dim style={{ marginTop: 8 }}>Every wrong answer is in your mistake notebook and comes back for review.</Dim>
        <Button title="Back to exam training" onPress={() => router.back()} style={{ marginTop: 12 }} />
      </Screen>
    );
  }

  const it = items[i];
  const mm = Math.floor(left / 60);
  const ss = left % 60;
  return (
    <Screen>
      <Stack.Screen options={{ title: kind === 'mock' ? 'Mock exam' : 'Timed set', headerRight: () => <Text style={{ color: left < 120 ? colors.bad : colors.text, fontWeight: '800', fontVariant: ['tabular-nums'], paddingHorizontal: 8 }}>{mm}:{String(ss).padStart(2, '0')}</Text> }} />
      <Progress value={(i + 1) / items.length} />
      <Row style={{ justifyContent: 'space-between', marginVertical: 8 }}>
        <Text style={{ color: colors.textDim }}>Problem {i + 1} of {items.length} · {it.ch.points ?? 2} pts · {moduleById(it.moduleId)?.short}</Text>
      </Row>
      <H2>{it.ch.title}</H2>
      <ChallengeRunner key={`${i}-${it.ch.id}`} moduleId={it.moduleId} challenge={it.ch} mode="exam" onResult={(_, pts) => setScores((s) => (i in s ? s : { ...s, [i]: pts }))} />
      <Row style={{ marginTop: 16 }}>
        {i + 1 < items.length ? <Button title={i in scores ? 'Next problem' : 'Skip'} onPress={() => setI(i + 1)} style={{ flex: 1 }} /> : <Button kind="good" title="Hand in" onPress={() => setHandedIn(true)} style={{ flex: 1 }} />}
      </Row>
    </Screen>
  );
}
