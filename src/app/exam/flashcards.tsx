import React, { useMemo, useState } from 'react';
import { Text, TextInput } from 'react-native';
import Animated, { FlipInEasyX } from 'react-native-reanimated';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ALL_FLASHCARDS, moduleById } from '../../../content';
import { checkKeyPhrases } from '../../../lib/proofs';
import { latexToUnicode } from '../../../lib/latex';
import { Button, Card, Chip, Dim, H2, Row, Screen, StuckButton, Verdict } from '../../components/ui';
import { RichText } from '../../components/Math';
import { colors, font, radius } from '../../theme';
import { useStore } from '../../state/store';
import { feedback } from '../../state/feedback';

/** Flashcard drill: say or type the statement, check the key words, see the hypotheses. */
export default function Flashcards() {
  const { module } = useLocalSearchParams<{ module?: string }>();
  const { state, recordFlashcard } = useStore();
  const [onlyUnlocked, setOnlyUnlocked] = useState(true);
  const deck = useMemo(() => {
    const cards = ALL_FLASHCARDS.filter((c) => (module ? c.moduleId === module : !onlyUnlocked || state.modulesUnlocked[c.moduleId]));
    // weakest first: more wrong than right, then never seen, then the rest
    return cards.sort((a, b) => score(state.flashcards[a.id]) - score(state.flashcards[b.id]));
  }, [module, onlyUnlocked]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [check, setCheck] = useState<{ ok: boolean; missing: string[] } | null>(null);
  const card = deck[i % Math.max(1, deck.length)];

  if (!card) return <Screen><H2>No cards yet</H2><Dim>Unlock a module first.</Dim></Screen>;

  const next = () => { setI(i + 1); setText(''); setRevealed(false); setCheck(null); };

  return (
    <Screen>
      <Stack.Screen options={{ title: `Drill ${(i % deck.length) + 1}/${deck.length}` }} />
      <Row style={{ justifyContent: 'space-between' }}>
        {!module ? <Chip label={onlyUnlocked ? 'unlocked modules' : 'all modules'} active onPress={() => { setOnlyUnlocked(!onlyUnlocked); setI(0); }} /> : <Dim>{moduleById(module)?.title}</Dim>}
        <StuckButton visual="Say it out loud first, like explaining it to a friend. Then type the key words." algebraic="Exam statements need: all quantifiers in the right order, all hypotheses, and the exact conclusion." />
      </Row>
      <Animated.View key={card.id} entering={FlipInEasyX.duration(350)}>
        <Card accent={card.kind === 'theorem' ? colors.accent2 : colors.accent} style={{ marginTop: 10 }}>
          <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800' }}>{card.kind.toUpperCase()} · {card.source}</Text>
          <Text style={{ color: colors.text, fontSize: font.h2, fontWeight: '800', marginTop: 4 }}>{card.name}</Text>
          <Dim>State it exactly.</Dim>
        </Card>
      </Animated.View>
      <TextInput value={text} onChangeText={(t) => { setText(t); setCheck(null); }} multiline placeholder="Type the statement (plain text is fine)" placeholderTextColor={colors.textFaint} autoCapitalize="none" autoCorrect={false} style={{ minHeight: 110, textAlignVertical: 'top', borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, color: colors.text, padding: 12, fontSize: font.body, backgroundColor: colors.bgElevated }} />
      <Row style={{ marginTop: 8 }}>
        <Button title="Check key words" disabled={!text.trim()} onPress={() => { const r = checkKeyPhrases(text, card.keyPhrases); setCheck(r); setRevealed(true); recordFlashcard(card.id, r.ok); feedback(r.ok ? 'right' : 'wrong', state.settings); }} />
        <Button kind="secondary" title="Just show me" onPress={() => setRevealed(true)} />
      </Row>
      {check && <Verdict ok={check.ok}>{check.ok ? 'All key words present.' : `Missing: ${check.missing.map((m) => latexToUnicode(m)).join(', ')}`}</Verdict>}
      {revealed && (
        <Card style={{ marginTop: 10 }}>
          <RichText>{card.statement}</RichText>
          {card.hypotheses?.length ? <Text style={{ color: colors.warn, marginTop: 6 }}>Hypotheses people forget: {card.hypotheses.join('; ')}</Text> : null}
          {!check && (
            <Row style={{ marginTop: 8 }}>
              <Button small kind="good" title="I knew it" onPress={() => { recordFlashcard(card.id, true); next(); }} />
              <Button small kind="bad" title="Not quite" onPress={() => { recordFlashcard(card.id, false); next(); }} />
            </Row>
          )}
        </Card>
      )}
      {check && <Button title="Next card" onPress={next} style={{ marginTop: 10 }} />}
    </Screen>
  );
}

function score(s?: { right: number; wrong: number }) {
  if (!s) return 0;
  return s.right - 2 * s.wrong;
}
