import * as Haptics from 'expo-haptics';
import { createAudioPlayer, AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

let correctPlayer: AudioPlayer | null = null;
let wrongPlayer: AudioPlayer | null = null;

function players() {
  try {
    if (!correctPlayer) correctPlayer = createAudioPlayer(require('../../assets/sounds/correct.wav'));
    if (!wrongPlayer) wrongPlayer = createAudioPlayer(require('../../assets/sounds/wrong.wav'));
  } catch (e) {
    console.warn('audio unavailable', e);
  }
  return { correctPlayer, wrongPlayer };
}

/** Haptics + a tiny sound for right / wrong answers. Every call is safe to fail. */
export function feedback(kind: 'right' | 'wrong' | 'tap', opts: { haptics: boolean; sounds: boolean }) {
  if (opts.haptics && Platform.OS !== 'web') {
    try {
      if (kind === 'right') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (kind === 'wrong') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      else Haptics.selectionAsync();
    } catch { /* ignore */ }
  }
  if (opts.sounds && kind !== 'tap') {
    try {
      const p = players();
      const pl = kind === 'right' ? p.correctPlayer : p.wrongPlayer;
      if (pl) {
        pl.seekTo(0);
        pl.play();
      }
    } catch { /* ignore */ }
  }
}
