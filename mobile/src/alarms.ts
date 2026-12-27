import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { Reminder } from '../shared/src/types';

const CHANNEL = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/** Asks once for permission to show alarms; returns whether alarms can be shown. */
export async function ensureAlarmPermission(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Booking reminders',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 400, 200, 400],
  });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function scheduleAlarm(reminder: Reminder, body: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    identifier: reminder.id,
    content: { title: reminder.title, body, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(reminder.at),
      channelId: CHANNEL,
      delivery: 'alarmClock',
    },
  });
}

export async function cancelAlarm(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
