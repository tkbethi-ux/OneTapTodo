import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!Device.isDevice) return false; // simulators can be weird for push/local behavior

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleHourlyReminder(): Promise<string> {
  // Repeats every hour
  // Note: iOS may deliver slightly later than exact time.
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Todo reminder",
      body: "Knock out one of your tasks ✅",
    },
    trigger: {
      seconds: 60 * 60,
      repeats: true,
    } as Notifications.NotificationTriggerInput,
  });

  return id;
}

export async function cancelReminder(id?: string): Promise<void> {
  if (!id) return;
  await Notifications.cancelScheduledNotificationAsync(id);
}
