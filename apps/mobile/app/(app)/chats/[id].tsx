import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { listChatMessages, sendTextMessage, type ChatMessage } from "../../../src/api/chats";

export default function ChatRoomScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState("載入訊息中...");

  async function load() {
    if (!id) {
      setStatus("缺少聊天室編號。");
      return;
    }
    try {
      const payload = await listChatMessages(id, 30);
      setMessages([...payload.data].reverse());
      setStatus(payload.data.length === 0 ? "還沒有訊息，先打聲招呼吧。" : "");
    } catch (error) {
      console.warn("Mobile chat messages failed", error);
      setStatus("無法載入訊息，請確認你是聊天室成員。");
    }
  }

  useEffect(() => {
    void load();
  }, [id]);

  async function send() {
    const nextContent = content.trim();
    if (!id || !nextContent) return;
    setIsSubmitting(true);
    try {
      await sendTextMessage(id, nextContent);
      setContent("");
      await load();
    } catch (error) {
      console.warn("Mobile send message failed", error);
      setStatus("訊息送出失敗，請稍後再試。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>聊天室</Text>
      <Text style={styles.title}>確認商品與面交細節</Text>
      {status === "載入訊息中..." ? <ActivityIndicator style={styles.loading} /> : null}
      {status && status !== "載入訊息中..." ? <Text style={styles.status}>{status}</Text> : null}
      <FlatList data={messages} keyExtractor={(item) => item.id} renderItem={({ item }) => <View style={styles.message}><Text style={styles.messageType}>{item.type}</Text><Text style={styles.messageText}>{item.content}</Text></View>} />
      <View style={styles.composer}>
        <TextInput accessibilityLabel="訊息內容" onChangeText={setContent} placeholder="輸入訊息" style={styles.input} value={content} />
        <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={() => void send()} style={styles.button}><Text style={styles.buttonText}>{isSubmitting ? "送出中..." : "送出"}</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: "#0f172a", borderRadius: 12, justifyContent: "center", paddingHorizontal: 16 },
  buttonText: { color: "#fff", fontWeight: "800" },
  composer: { flexDirection: "row", gap: 10, marginTop: 12 },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 12, borderWidth: 1, flex: 1, padding: 12 },
  loading: { marginTop: 24 },
  message: { backgroundColor: "#fffaf1", borderRadius: 16, marginTop: 10, padding: 12 },
  messageText: { color: "#334155", marginTop: 6 },
  messageType: { color: "#b45309", fontSize: 12, fontWeight: "800" },
  status: { color: "#64748b", marginTop: 18 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
