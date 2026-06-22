import { Link, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../../src/auth/AuthProvider";

export default function VerifyScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const { verifyEmail } = useAuth();
  const [email, setEmail] = useState(params.email ?? "");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    setIsSubmitting(true);
    setMessage(null);
    try {
      await verifyEmail({ email, code });
      setMessage("驗證成功，請登入開始使用。");
      router.replace("/(auth)/login");
    } catch {
      setMessage("驗證失敗，請確認 6 位數驗證碼是否正確或已過期。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>驗證學校信箱</Text>
      <Text style={styles.help}>請輸入開發郵件中顯示的 6 位數驗證碼。</Text>
      <Text style={styles.label}>學校信箱</Text>
      <TextInput autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} style={styles.input} value={email} />
      <Text style={styles.label}>驗證碼</Text>
      <TextInput keyboardType="number-pad" maxLength={6} onChangeText={setCode} style={styles.input} value={code} />
      {message ? <Text style={message.startsWith("驗證成功") ? styles.success : styles.error}>{message}</Text> : null}
      <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={submit} style={styles.button}>
        <Text style={styles.buttonText}>{isSubmitting ? "驗證中..." : "完成驗證"}</Text>
      </Pressable>
      <Link href="/(auth)/login" style={styles.link}>返回登入</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: "#0284c7", borderRadius: 12, marginTop: 16, padding: 14 },
  buttonText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  container: { backgroundColor: "#f8fafc", flex: 1, justifyContent: "center", padding: 24 },
  error: { color: "#b91c1c", marginTop: 12 },
  help: { color: "#475569", lineHeight: 22 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 10, borderWidth: 1, marginTop: 8, padding: 12 },
  label: { color: "#334155", fontWeight: "600", marginTop: 16 },
  link: { color: "#0369a1", marginTop: 16, textAlign: "center" },
  success: { color: "#047857", marginTop: 12 },
  title: { color: "#0f172a", fontSize: 28, fontWeight: "700", marginBottom: 12 }
});
