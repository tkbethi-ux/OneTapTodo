import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppData } from "../models/types";

const KEY = "todo.appData.v1";

export const DEFAULT_DATA: AppData = {
  todos: [],
  settings: {
    hourlyReminderEnabled: false,
    hourlyReminderId: undefined,
  },
};

export async function loadAppData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_DATA;

    const parsed = JSON.parse(raw);

    return {
      todos: Array.isArray(parsed?.todos) ? parsed.todos : [],
      settings: {
        hourlyReminderEnabled: !!parsed?.settings?.hourlyReminderEnabled,
        hourlyReminderId: parsed?.settings?.hourlyReminderId,
      },
    };
  } catch {
    return DEFAULT_DATA;
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

// OPTIONAL: for debugging resets
export async function resetAppData(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
