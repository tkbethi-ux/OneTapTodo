import { useCallback, useEffect, useMemo, useState } from "react";
import { AppData, Todo } from "../models/types";
import { DEFAULT_DATA, loadAppData, saveAppData } from "../storage/storage";
import * as Notifications from "expo-notifications";


type Status = "loading" | "ready" | "error";

function uid() {
    return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function useAppState() {
    const [status, setStatus] = useState<Status>("loading");
    const [data, setData] = useState<AppData>(DEFAULT_DATA);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const loaded = await loadAppData();
                if (!mounted) return;
                setData(loaded);
                setStatus("ready");
            } catch (e: any) {
                if (!mounted) return;
                setError(e?.message ?? "Failed to load");
                setStatus("error");
            }
        })();
        return () => {
            mounted = false;
        };
    }, []);

    const persist = useCallback(async (next: AppData) => {
        setData(next);
        try {
            await saveAppData(next);
        } catch (e: any) {
            setError(e?.message ?? "Failed to save");
        }
    }, []);

    const addTodo = useCallback(
        async (text: string) => {
            const t = text.trim();
            if (!t) return;
            const todo: Todo = { id: uid(), text: t, done: false, createdAt: Date.now() };
            await persist({ ...data, todos: [todo, ...data.todos] });
        },
        [data, persist]
    );

    const toggleTodo = useCallback(
        async (id: string) => {
            const next = data.todos.map((t) => {
                if (t.id !== id) return t;
                const goingDone = !t.done;
                return { ...t, done: goingDone, doneAt: goingDone ? Date.now() : undefined };
            });
            await persist({ ...data, todos: next });
        },
        [data, persist]
    );

    const updateTodoText = useCallback(
        async (id: string, text: string) => {
            const t = text.trim();
            if (!t) return;
            const next = data.todos.map((x) => (x.id === id ? { ...x, text: t } : x));
            await persist({ ...data, todos: next });
        },
        [data, persist]
    );

    const deleteTodo = useCallback(
        async (id: string) => {
            await persist({ ...data, todos: data.todos.filter((t) => t.id !== id) });
        },
        [data, persist]
    );

    const derived = useMemo(() => {
        const remaining = data.todos.filter((t) => !t.done).length;
        return { remaining };
    }, [data.todos]);

    const setHourlyReminderEnabled = useCallback(
        async (enabled: boolean) => {
            try {
                if (enabled) {
                    const { status } = await Notifications.requestPermissionsAsync();
                    console.log("Permission status:", status);

                    if (status !== "granted") {
                        await persist({
                            ...data,
                            settings: { ...data.settings, hourlyReminderEnabled: false, hourlyReminderId: undefined },
                        });
                        return;
                    }

                    // Cancel previous if any
                    if (data.settings.hourlyReminderId) {
                        console.log("Cancelling old id:", data.settings.hourlyReminderId);
                        await Notifications.cancelScheduledNotificationAsync(data.settings.hourlyReminderId);
                    }

                    console.log("Scheduling repeating reminder…");
                    const id = await Notifications.scheduleNotificationAsync({
                        content: {
                            title: "Todo reminder",
                            body: "You still have tasks left ✅",
                        },
                        trigger: {
                            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                            seconds: 3600, // use 60 for testing, 3600 for 1 hour
                            repeats: true,
                        },
                    });


                    console.log("Scheduled id:", id);

                    await persist({
                        ...data,
                        settings: { hourlyReminderEnabled: true, hourlyReminderId: id },
                    });

                    const after = await Notifications.getAllScheduledNotificationsAsync();
                    console.log("Scheduled AFTER:", after);

                    return;
                }

                // Disable
                if (data.settings.hourlyReminderId) {
                    console.log("Cancelling id:", data.settings.hourlyReminderId);
                    await Notifications.cancelScheduledNotificationAsync(data.settings.hourlyReminderId);
                }

                await persist({
                    ...data,
                    settings: { hourlyReminderEnabled: false, hourlyReminderId: undefined },
                });

                const after = await Notifications.getAllScheduledNotificationsAsync();
                console.log("Scheduled AFTER disable:", after);
            } catch (e) {
                console.log("setHourlyReminderEnabled error:", e);
                // revert toggle on error
                await persist({
                    ...data,
                    settings: { ...data.settings, hourlyReminderEnabled: false },
                });
            }
        },
        [data, persist]
    );

    return { status, data, error, addTodo, toggleTodo, updateTodoText, deleteTodo, derived, setHourlyReminderEnabled };
}
