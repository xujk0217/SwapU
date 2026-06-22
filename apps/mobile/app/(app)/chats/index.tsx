import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { listChats, type ChatSummary } from "../../../src/api/chats";

export default function ChatsScreen() {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [status, setStatus] = useState("載入聊天室中...");

  useEffect(() => {
    void listChats()
      .then((items) => {
        setChats(items);
        setStatus(items.length === 0 ? "目前還沒有聊天室。你可以從商品頁聯絡賣家。" : "");
      })
      .catch((error) => {
        console.warn("Mobile chats failed", error);
        setStatus("無法載入聊天室，請確認已登入並完成信箱驗證。");
      });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>聊天</Text>
      <Text style={styles.title}>與同學確認交易細節</Text>
      <Text style={styles.note}>此版本使用 REST 載入與送出訊息，不啟用即時背景訊息。</Text>
      {status === "載入聊天室中..." ? <ActivityIndicator style={styles.loading} /> : null}
      {status && status !== "載入聊天室中..." ? <Text style={styles.status}>{status}</Text> : null}
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Link href={{ pathname: "/(app)/chats/[id]", params: { id: item.id } }} style={styles.card}>
            <Text style={styles.chatStatus}>{item.status}</Text>
            <Text style={styles.chatTitle}>{item.product?.title ?? "商品聊天室"}</Text>
            <Text style={styles.chatPreview}>{item.lastMessage?.content || "尚無訊息"}</Text>
          </Link>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fffaf1", borderColor: "#e2e8f0", borderRadius: 20, borderWidth: 1, marginTop: 14, padding: 16 },
  chatPreview: { color: "#64748b", marginTop: 8 },
  chatStatus: { color: "#b45309", fontSize: 12, fontWeight: "800" },
  chatTitle: { color: "#0f172a", fontSize: 20, fontWeight: "900", marginTop: 6 },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  loading: { marginTop: 24 },
  note: { color: "#64748b", lineHeight: 22, marginTop: 10 },
  status: { color: "#64748b", marginTop: 18 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
