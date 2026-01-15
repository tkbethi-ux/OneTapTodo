import React, { useMemo } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { useApp } from "../state/AppStateProvider";
import { Todo } from "../models/types";

export default function HistoryScreen() {
  const { data } = useApp();

  const doneItems = useMemo(() => {
    return data.todos
      .filter((t) => t.done)
      .slice()
      .sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));
  }, [data.todos]);

  return (
    <View style={styles.container}>
      {doneItems.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No completed tasks yet</Text>
          <Text style={styles.emptySubtitle}>Finish something and it’ll show up here.</Text>
        </View>
      ) : (
        <FlatList
          data={doneItems}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }: { item: Todo }) => (
            <View style={styles.card}>
              <Text style={styles.text}>{item.text}</Text>
              <Text style={styles.meta}>{item.doneAt ? new Date(item.doneAt).toLocaleString() : ""}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#dff6d9" },
  card: { backgroundColor: "#fff", borderRadius: 10, padding: 14, borderWidth: 1, borderColor: "rgba(0,0,0,0.08)" },
  text: { fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 12, opacity: 0.6, marginTop: 6 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginBottom: 6 },
  emptySubtitle: { fontSize: 14, opacity: 0.7, textAlign: "center" },
});
