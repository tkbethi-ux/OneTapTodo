import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  Keyboard,
  Alert,
  Platform,
} from "react-native";
import { Switch } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";

import { useApp } from "../state/AppStateProvider";
import { Todo } from "../models/types";

import { Swipeable } from "react-native-gesture-handler";
import { Animated } from "react-native";

export default function HomeScreen() {
  const { status, data, addTodo, toggleTodo, updateTodoText, deleteTodo, derived, setHourlyReminderEnabled } = useApp();

  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  const todos = data.todos ?? [];

  const onAdd = async () => {
    const t = input.trim();
    if (!t) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addTodo(t);
    setInput("");
    Keyboard.dismiss();
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
    Haptics.selectionAsync();
  };

  const finishEdit = async () => {
    if (!editingId) return;
    await updateTodoText(editingId, editingText);
    setEditingId(null);
    setEditingText("");
    Keyboard.dismiss();
  };

  const confirmDelete = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("Delete task?", "This can’t be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteTodo(id) },
    ]);
  };

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>, id: string) => {
  const scale = dragX.interpolate({
    inputRange: [-120, -60, 0],
    outputRange: [1, 0.9, 0.7],
    extrapolate: "clamp",
  });

  return (
    <Pressable
      onPress={() => confirmDelete(id)}
      style={styles.swipeDelete}
    >
      <Animated.Text style={[styles.swipeDeleteText, { transform: [{ scale }] }]}>
        Delete
      </Animated.Text>
    </Pressable>
  );
};


  const headerTitle = useMemo(() => "OneTap", []);

  if (status === "loading") {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* iOS-style colorful header */}
      <LinearGradient
        colors={["#6D28D9", "#2563EB", "#22C55E"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <Text style={styles.appName}>{headerTitle}</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{derived.remaining} left</Text>
          </View>
        </View>

        <Text style={styles.bigTitle}>Your Todos</Text>
        <Text style={styles.subtitle}>Simple, fast, and friendly.</Text>
      </LinearGradient>

      {/* Reminder row (card) */}
      <View style={styles.section}>
        <View style={styles.cardRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Hourly reminder</Text>
            <Text style={styles.rowSubtitle}>Nudge me until my list is done</Text>
          </View>
          <Switch
            value={data.settings?.hourlyReminderEnabled ?? false}
            onValueChange={(v) => {
              Haptics.selectionAsync();
              setHourlyReminderEnabled(v);
            }}
          />
        </View>
      </View>

      {/* Input (floating card) */}
      <View style={styles.section}>
        <View style={styles.inputCard}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Add a new task…"
            placeholderTextColor="rgba(0,0,0,0.35)"
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={onAdd}
          />
          <Pressable
            style={({ pressed }) => [styles.addBtn, pressed && { transform: [{ scale: 0.98 }] }]}
            onPress={onAdd}
          >
            <Text style={styles.addBtnText}>＋</Text>
          </Pressable>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListHeaderComponent={<View style={{ height: 4 }} />}
        renderItem={({ item }) => {
          const isEditing = editingId === item.id;

           return (
            <Swipeable
              overshootRight={false}
              renderRightActions={(progress, dragX) => renderRightActions(progress, dragX, item.id)}
              onSwipeableOpen={() => confirmDelete(item.id)} // full swipe = delete (Mail style)
            >
              <View style={[styles.todoCard, item.done && styles.todoCardDone]}>
                <Pressable
                  style={({ pressed }) => [
                    styles.checkbox,
                    item.done && styles.checkboxDone,
                    pressed && { opacity: 0.85 },
                  ]}
                  onPress={async () => {
                    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    await toggleTodo(item.id);
                  }}
                >
                  {item.done ? <Text style={styles.checkmark}>✓</Text> : null}
                </Pressable>

                <View style={{ flex: 1 }}>
                  {isEditing ? (
                    <TextInput
                      value={editingText}
                      onChangeText={setEditingText}
                      style={styles.editInput}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={finishEdit}
                      onBlur={finishEdit}
                    />
                  ) : (
                    <Pressable onLongPress={() => startEdit(item)} delayLongPress={220}>
                      <Text style={[styles.todoText, item.done && styles.todoTextDone]}>
                        {item.text}
                      </Text>
                    </Pressable>
                  )}
                </View>

                <Pressable
                  onPress={() => confirmDelete(item.id)}
                  hitSlop={10}
                  style={({ pressed }) => [styles.trashBtn, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.trash}>⌫</Text>
                </Pressable>
              </View>
            </Swipeable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F2F3F7", // iOS-ish light gray
  },
  center: { alignItems: "center", justifyContent: "center" },
  loadingText: { fontSize: 14, opacity: 0.7 },

  header: {
    paddingTop: Platform.OS === "ios" ? 62 : 46,
    paddingBottom: 18,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  appName: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  pill: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 12,
    fontWeight: "700",
  },
  bigTitle: {
    marginTop: 10,
    color: "#fff",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  subtitle: {
    marginTop: 4,
    color: "rgba(255,255,255,0.88)",
    fontSize: 13,
    fontWeight: "600",
  },

  section: {
    paddingHorizontal: 16,
    marginTop: 12,
  },

  cardRow: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  rowTitle: { fontSize: 15, fontWeight: "800" },
  rowSubtitle: { marginTop: 2, fontSize: 12, opacity: 0.6, fontWeight: "600" },

  ghostBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  ghostBtnText: {
    fontSize: 12,
    fontWeight: "800",
    opacity: 0.6,
  },

  inputCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 16,
    paddingHorizontal: 10,
    fontWeight: "600",
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111827",
  },
  addBtnText: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "900",
    marginTop: -2,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  todoCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  todoCardDone: {
    opacity: 0.85,
  },

  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: {
    backgroundColor: "#22C55E",
    borderColor: "#22C55E",
  },
  checkmark: { color: "#fff", fontSize: 16, fontWeight: "900" },

  todoText: { fontSize: 16, fontWeight: "800", color: "#111827" },
  todoTextDone: { textDecorationLine: "line-through", opacity: 0.45 },

  editInput: {
    fontSize: 16,
    fontWeight: "800",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },

  trashBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
  },
  trash: { fontSize: 16, opacity: 0.55, fontWeight: "900" },

    // ✅ Swipe-to-delete styles (this fixes your missing style error)
  swipeDelete: {
    justifyContent: "center",
    alignItems: "flex-end",
    backgroundColor: "#EF4444",
    borderRadius: 18,
    paddingHorizontal: 18,
    marginLeft: 12,
  },
  swipeDeleteText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
});
