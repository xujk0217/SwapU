import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { listNotifications, markNotificationRead, type Notification } from "../../src/api/notifications";

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [status, setStatus] = useState("載入通知中...");
  const [unreadCount, setUnreadCount] = useState(0);

  async function load() {
    setStatus("載入通知中...");
    try {
      const payload = await listNotifications(20);
      setNotifications(payload.data);
      setUnreadCount(payload.unreadCount);
      setStatus(payload.data.length === 0 ? "目前沒有通知。" : "");
    } catch (error) {
      console.warn("Mobile notifications failed", error);
      setStatus("無法載入通知，請重新登入。");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function markRead(id: string) {
    await markNotificationRead(id);
    await load();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>通知</Text>
      <Text style={styles.title}>掌握交易與聊天更新</Text>
      <Text style={styles.note}>未讀通知：{unreadCount} 則。</Text>
      {status === "載入通知中..." ? <ActivityIndicator style={styles.loading} /> : null}
      {status && status !== "載入通知中..." ? <Text style={styles.status}>{status}</Text> : null}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.type}>{item.type}</Text>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
            <Text style={styles.readState}>{item.isRead ? "已讀" : "未讀"}</Text>
            {!item.isRead ? <Pressable accessibilityRole="button" onPress={() => void markRead(item.id)} style={styles.button}><Text style={styles.buttonText}>標記已讀</Text></Pressable> : null}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { color: "#64748b", marginTop: 8 },
  button: { backgroundColor: "#0f172a", borderRadius: 12, marginTop: 12, padding: 12 },
  buttonText: { color: "#fff", fontWeight: "800", textAlign: "center" },
  card: { backgroundColor: "#fffaf1", borderColor: "#e2e8f0", borderRadius: 20, borderWidth: 1, marginTop: 14, padding: 16 },
  cardTitle: { color: "#0f172a", fontSize: 20, fontWeight: "900", marginTop: 6 },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  loading: { marginTop: 24 },
  note: { color: "#64748b", marginTop: 10 },
  readState: { color: "#334155", fontWeight: "800", marginTop: 10 },
  status: { color: "#64748b", marginTop: 18 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 },
  type: { color: "#b45309", fontSize: 12, fontWeight: "800" }
});
