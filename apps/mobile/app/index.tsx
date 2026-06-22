import { swapuPlaceholder } from "@swapu/shared";
import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../src/auth/AuthProvider";

export default function IndexScreen() {
  const { status, user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.locale}>{swapuPlaceholder.locale}</Text>
      <Text style={styles.title}>SwapU</Text>
      <Text style={styles.subtitle}>台灣大學生二手交易與校園資源交換平台。</Text>
      <Text style={styles.status}>{status === "authenticated" ? `${user?.nickname ?? "同學"}，歡迎回來` : "使用學校信箱加入校園交換。"}</Text>
      <View style={styles.actions}>
        {status === "authenticated" ? (
          <Pressable accessibilityRole="button" onPress={() => router.replace("/(app)")} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>進入我的首頁</Text>
          </Pressable>
        ) : (
          <>
            <Link href="/(auth)/login" style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>登入</Text>
            </Link>
            <Link href="/(auth)/register" style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>註冊帳號</Text>
            </Link>
            <Link href="/(auth)/verify" style={styles.textLink}>已收到驗證碼？完成驗證</Link>
          </>
        )}
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#020617",
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  locale: {
    color: "#7dd3fc",
    letterSpacing: 4,
    textTransform: "uppercase"
  },
  actions: {
    gap: 12,
    marginTop: 28,
    width: "100%"
  },
  primaryButton: {
    backgroundColor: "#38bdf8",
    borderRadius: 12,
    padding: 14,
    textAlign: "center"
  },
  primaryButtonText: {
    color: "#082f49",
    fontWeight: "700",
    textAlign: "center"
  },
  secondaryButton: {
    borderColor: "#38bdf8",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    textAlign: "center"
  },
  secondaryButtonText: {
    color: "#e0f2fe",
    fontWeight: "700",
    textAlign: "center"
  },
  status: {
    color: "#e2e8f0",
    marginTop: 18,
    textAlign: "center"
  },
  subtitle: {
    color: "#cbd5e1",
    marginTop: 16,
    textAlign: "center"
  },
  textLink: {
    color: "#bae6fd",
    marginTop: 4,
    textAlign: "center"
  },
  title: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "700",
    marginTop: 16
  }
});
