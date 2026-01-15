export type Todo = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
  doneAt?: number;
};

export type AppSettings = {
  hourlyReminderEnabled: boolean;
  hourlyReminderId?: string;
};

export type AppData = {
  todos: Todo[];
  settings: AppSettings;
};
