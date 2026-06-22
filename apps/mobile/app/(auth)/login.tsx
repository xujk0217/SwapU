import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../../src/auth/AuthProvider";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    setIsSubmitting(true);
    setMessage(null);
    try {
      await login({ email, password });
    } catch {
      setMessage("登入失敗，請確認學校信箱與密碼。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>登入 SwapU</Text>
      <Text style={styles.label}>學校信箱</Text>
      <TextInput autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} placeholder="student@university.edu.tw" style={styles.input} value={email} />
      <Text style={styles.label}>密碼</Text>
      <TextInput onChangeText={setPassword} secureTextEntry style={styles.input} value={password} />
      {message ? <Text style={styles.error}>{message}</Text> : null}
      <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={submit} style={styles.button}>
        <Text style={styles.buttonText}>{isSubmitting ? "登入中..." : "登入"}</Text>
      </Pressable>
      <Link href="/(auth)/register" style={styles.link}>還沒有帳號？註冊</Link>
      <Link href="/(auth)/verify" style={styles.link}>輸入驗證碼</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: "#0284c7", borderRadius: 12, marginTop: 16, padding: 14 },
  buttonText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  container: { backgroundColor: "#f8fafc", flex: 1, justifyContent: "center", padding: 24 },
  error: { color: "#b91c1c", marginTop: 12 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 10, borderWidth: 1, marginTop: 8, padding: 12 },
  label: { color: "#334155", fontWeight: "600", marginTop: 16 },
  link: { color: "#0369a1", marginTop: 16, textAlign: "center" },
  title: { color: "#0f172a", fontSize: 28, fontWeight: "700", marginBottom: 12 }
});
