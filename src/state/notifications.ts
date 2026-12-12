import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/** Optional local reminder when mistakes are due again. No push server, no account. */
export async function scheduleReviewReminder(dueAt: number | null, hour: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (dueAt === null) return true;
    const perm = await Notifications.getPermissionsAsync();
    let granted = perm.granted;
    if (!granted) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return false;
    if (Platform.OS === 'android') {
      // eslint-disable-next-line import/namespace
      await Notifications.setNotificationChannelAsync('reviews', { name: 'Review reminders', importance: Notifications.AndroidImportance.DEFAULT });
    }
    const when = new Date(Math.max(dueAt, Date.now() + 60_000));
    if (when.getHours() < hour) when.setHours(hour, 0, 0, 0);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Calculus Gym', body: 'Some old mistakes want a rematch. 3 minutes?' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'reviews' },
    });
    return true;
  } catch (e) {
    console.warn('reminder failed', e);
    return false;
  }
}

export async function cancelReminders() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch { /* ignore */ }
}
