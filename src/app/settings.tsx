import React, { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, Dim, H2, Row, Screen, Section } from '../components/ui';
import { colors, font } from '../theme';
import { useStore } from '../state/store';
import { scheduleReviewReminder, cancelReminders } from '../state/notifications';
import { nextDue } from '../../lib/srs';

export default function Settings() {
  const { state, setSettings, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  const s = state.settings;
  const row = (label: string, value: boolean, onChange: (v: boolean) => void, hint?: string) => (
    <Card style={{ paddingVertical: 10 }}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: font.body, fontWeight: '600' }}>{label}</Text>
          {hint ? <Dim>{hint}</Dim> : null}
        </View>
        <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.accent, false: colors.border }} />
      </Row>
    </Card>
  );
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Settings' }} />
      <H2>Settings</H2>
      {row('Haptics', s.haptics, (v) => setSettings({ haptics: v }), 'Little vibrations on taps and answers')}
      {row('Sounds', s.sounds, (v) => setSettings({ sounds: v }), 'A ding for right, a bonk for wrong')}
      {row('Review reminders', s.reminders, async (v) => {
        setSettings({ reminders: v });
        if (v) await scheduleReviewReminder(nextDue(state.notebook.map((e) => e.srs)), s.reminderHour);
        else await cancelReminders();
      }, 'A local notification when mistakes are due. No account, no server.')}
      {s.reminders && (
        <Card style={{ paddingVertical: 10 }}>
          <Text style={{ color: colors.text }}>Not before {s.reminderHour}:00</Text>
          <Row style={{ marginTop: 6 }}>
            {[8, 12, 16, 18, 20].map((h) => <Button key={h} small kind={h === s.reminderHour ? 'primary' : 'secondary'} title={`${h}:00`} onPress={() => setSettings({ reminderHour: h })} />)}
          </Row>
        </Card>
      )}
      <Section title="Data">
        <Dim>Everything is stored only on this device.</Dim>
        {confirm ? (
          <Row style={{ marginTop: 8 }}>
            <Button kind="bad" title="Yes, delete all progress" onPress={() => { reset(); setConfirm(false); }} />
            <Button kind="secondary" title="Cancel" onPress={() => setConfirm(false)} />
          </Row>
        ) : (
          <Button kind="ghost" title="Reset all progress" onPress={() => setConfirm(true)} style={{ marginTop: 8 }} />
        )}
      </Section>
      <Section title="About">
        <Dim>Calculus Gym: practice for Analysis (TUM Heilbronn, Information Engineering, WS 2026). Theorem numbers follow the 2026 lecture notes for chapters 1 to 6 and the 2024/25 notes (marked 24/25) after that.</Dim>
      </Section>
    </Screen>
  );
}
