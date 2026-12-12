import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle, TextStyle, Modal } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, font, radius, space, TAP } from '../theme';
import { RichText } from './Math';
import { useStore } from '../state/store';
import { feedback } from '../state/feedback';

export function Screen({ children, scroll = true, padded = true }: { children: React.ReactNode; scroll?: boolean; padded?: boolean }) {
  const inner = <View style={[{ flex: 1 }, padded && { padding: space(4) }, { width: '100%', maxWidth: 820, alignSelf: 'center' }]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['bottom', 'left', 'right']}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 80 }}>{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function H1({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[{ color: colors.text, fontSize: font.h1, fontWeight: '800', marginBottom: 8 }, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[{ color: colors.text, fontSize: font.h2, fontWeight: '700', marginBottom: 6, marginTop: 6 }, style]}>{children}</Text>;
}
export function H3({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[{ color: colors.text, fontSize: font.h3, fontWeight: '700', marginBottom: 4 }, style]}>{children}</Text>;
}
export function Dim({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[{ color: colors.textDim, fontSize: font.small, lineHeight: 20 }, style]}>{children}</Text>;
}

export function Card({ children, style, onPress, delay = 0, accent }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void; delay?: number; accent?: string }) {
  const body = (
    <Animated.View entering={FadeInDown.delay(delay).duration(350)} style={[styles.card, accent ? { borderLeftWidth: 4, borderLeftColor: accent } : null, style]}>
      {children}
    </Animated.View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }]} accessibilityRole="button">
      {body}
    </Pressable>
  );
}

export function Button({ title, onPress, kind = 'primary', disabled, style, small }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'good' | 'bad'; disabled?: boolean; style?: ViewStyle; small?: boolean }) {
  const { state } = useStore();
  const bg = kind === 'primary' ? colors.accent : kind === 'good' ? colors.good : kind === 'bad' ? colors.bad : kind === 'secondary' ? colors.cardHi : 'transparent';
  const fg = kind === 'primary' || kind === 'good' || kind === 'bad' ? '#0b0e14' : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => { feedback('tap', state.settings); onPress(); }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1, minHeight: small ? 40 : TAP, paddingHorizontal: small ? 12 : 18 },
        kind === 'ghost' && { borderWidth: 1, borderColor: colors.border },
        style,
      ]}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? font.small : font.body, textAlign: 'center' }}>{title}</Text>
    </Pressable>
  );
}

export function Row({ children, style, gap = 8 }: { children: React.ReactNode; style?: ViewStyle; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap }, style]}>{children}</View>;
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.chip, active && { backgroundColor: color ?? colors.accent, borderColor: color ?? colors.accent }]}>
      <Text style={{ color: active ? '#0b0e14' : colors.text, fontWeight: '600', fontSize: font.small }}>{label}</Text>
    </Pressable>
  );
}

export function Progress({ value, color = colors.accent, height = 8 }: { value: number; color?: string; height?: number }) {
  const w = useSharedValue(0);
  useEffect(() => { w.value = withTiming(Math.max(0, Math.min(1, value)), { duration: 600 }); }, [value, w]);
  const st = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={{ height, backgroundColor: colors.border, borderRadius: height, overflow: 'hidden' }}>
      <Animated.View style={[{ height, backgroundColor: color, borderRadius: height }, st]} />
    </View>
  );
}

/** Pops in when an answer is graded. */
export function Verdict({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  const s = useSharedValue(0.8);
  useEffect(() => { s.value = 0.8; s.value = withSpring(1, { damping: 10 }); }, [ok, children, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={[styles.verdict, { borderColor: ok ? colors.good : colors.bad, backgroundColor: ok ? '#10291f' : '#2a1218' }, st]}>
      <Text style={{ color: ok ? colors.good : colors.bad, fontWeight: '800', marginBottom: 4 }}>{ok ? 'Nice!' : 'Not yet'}</Text>
      {typeof children === 'string' ? <RichText size={font.small + 1}>{children}</RichText> : children}
    </Animated.View>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={{ color: colors.textFaint, fontSize: font.tiny, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 }}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

/** The "stuck?" button: the same idea a second way, visual first, then algebraic. */
export function StuckButton({ visual, algebraic }: { visual: string; algebraic: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={styles.stuck} accessibilityLabel="Stuck? Explain it another way">
        <Text style={{ color: colors.warn, fontWeight: '800' }}>Stuck?</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalBack}>
          <View style={styles.modal}>
            <ScrollView>
              <H2>Another way to see it</H2>
              <Section title="Picture it"><RichText>{visual}</RichText></Section>
              <Section title="Now with symbols"><RichText>{algebraic}</RichText></Section>
            </ScrollView>
            <Button title="Got it" onPress={() => setOpen(false)} style={{ marginTop: 12 }} />
          </View>
        </View>
      </Modal>
    </>
  );
}

export function Sheet({ visible, onClose, children, title }: { visible: boolean; onClose: () => void; children: React.ReactNode; title: string }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBack}>
        <View style={styles.modal}>
          <H2>{title}</H2>
          <ScrollView>{children}</ScrollView>
          <Button title="Close" kind="secondary" onPress={onClose} style={{ marginTop: 12 }} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space(4), borderWidth: 1, borderColor: colors.border, marginBottom: space(3) },
  button: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  chip: { paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  verdict: { borderWidth: 1.5, borderRadius: radius.md, padding: space(3), marginTop: space(3) },
  stuck: { paddingHorizontal: 14, height: 40, justifyContent: 'center', borderRadius: 999, borderWidth: 1.5, borderColor: colors.warn },
  modalBack: { flex: 1, backgroundColor: '#000a', justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.bgElevated, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '88%', width: '100%', maxWidth: 820, alignSelf: 'center' },
});
