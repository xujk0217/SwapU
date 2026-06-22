import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/auth/AuthProvider";

export default function DashboardScreen() {
  const { logout, user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>SwapU 校園市集</Text>
      <Text style={styles.title}>你好，{user?.nickname ?? "同學"}</Text>
      <Text style={styles.card}>瀏覽校園商品，後續任務會加入收藏、聊天與交易功能。</Text>
      <Link href="/(app)/products" style={styles.primaryButton}><Text style={styles.primaryButtonText}>瀏覽商品</Text></Link>
      <Link href="/(app)/products/new" style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>刊登商品</Text></Link>
      <Link href="/(app)/favorites" style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>我的收藏</Text></Link>
      <Link href="/(app)/chats" style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>聊天</Text></Link>
      <Link href="/(app)/notifications" style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>通知</Text></Link>
      <Link href="/(app)/transactions" style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>交易</Text></Link>
      <Pressable accessibilityRole="button" onPress={logout} style={styles.button}>
        <Text style={styles.buttonText}>登出</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { borderColor: "#0f172a", borderRadius: 12, borderWidth: 1, marginTop: 24, padding: 14 },
  buttonText: { color: "#0f172a", fontWeight: "700", textAlign: "center" },
  card: { backgroundColor: "#e0f2fe", borderRadius: 16, color: "#0f172a", lineHeight: 22, marginTop: 24, padding: 18 },
  container: { backgroundColor: "#f8fafc", flex: 1, justifyContent: "center", padding: 24 },
  eyebrow: { color: "#0284c7", fontWeight: "700", letterSpacing: 1 },
  primaryButton: { backgroundColor: "#0284c7", borderRadius: 12, marginTop: 24, padding: 14 },
  primaryButtonText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  secondaryButton: { borderColor: "#cbd5e1", borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  secondaryButtonText: { color: "#334155", fontWeight: "700", textAlign: "center" },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "700", marginTop: 12 }
});
