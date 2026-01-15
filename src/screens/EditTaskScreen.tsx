import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";

// If you have Provider: import { useApp } from "../state/AppStateProvider";
import { useApp } from "../state/AppStateProvider";

type Props = NativeStackScreenProps<RootStackParamList, "EditTask">;

export default function EditTaskScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { data, updateTodoText, deleteTodo } = useApp();

  const todo = useMemo(() => (data.todos ?? []).find((t) => t.id === id), [data.todos, id]);
  const [text, setText] = useState(todo?.text ?? "");

  const onSave = async () => {
    await updateTodoText(id, text);
    navigation.goBack();
  };

  const onDelete = async () => {
    await deleteTodo(id);
    navigation.goBack();
  };

  if (!todo) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text>Task not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={styles.label}>Edit task</Text>

      <TextInput
        value={text}
        onChangeText={setText}
        style={styles.input}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={onSave}
      />

      <Pressable style={styles.saveBtn} onPress={onSave}>
        <Text style={styles.saveText}>Save</Text>
      </Pressable>

      <Pressable style={styles.deleteBtn} onPress={onDelete}>
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#dff6d9" },
  center: { alignItems: "center", justifyContent: "center" },
  label: { fontSize: 14, opacity: 0.7, marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    backgroundColor: "#fff",
    marginBottom: 14,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  saveText: { fontSize: 16, fontWeight: "800" },
  deleteBtn: { alignItems: "center", paddingVertical: 10 },
  deleteText: { fontSize: 14, textDecorationLine: "underline", opacity: 0.8 },
});
