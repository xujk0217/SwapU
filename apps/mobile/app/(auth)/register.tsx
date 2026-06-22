import { Link, router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../../src/auth/AuthProvider";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [department, setDepartment] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    setIsSubmitting(true);
    setMessage(null);
    try {
      await register({ email, password, nickname, department: department || undefined });
      router.push({ pathname: "/(auth)/verify", params: { email } });
    } catch {
      setMessage("註冊失敗，請確認學校信箱、密碼至少 8 碼，且此信箱尚未註冊。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>註冊 SwapU</Text>
      <Text style={styles.label}>暱稱</Text>
      <TextInput onChangeText={setNickname} style={styles.input} value={nickname} />
      <Text style={styles.label}>學校信箱</Text>
      <TextInput autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} style={styles.input} value={email} />
      <Text style={styles.label}>科系（選填）</Text>
      <TextInput onChangeText={setDepartment} style={styles.input} value={department} />
      <Text style={styles.label}>密碼</Text>
      <TextInput onChangeText={setPassword} secureTextEntry style={styles.input} value={password} />
      {message ? <Text style={styles.error}>{message}</Text> : null}
      <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={submit} style={styles.button}>
        <Text style={styles.buttonText}>{isSubmitting ? "註冊中..." : "註冊並寄出驗證碼"}</Text>
      </Pressable>
      <Link href="/(auth)/login" style={styles.link}>已有帳號？登入</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: "#0284c7", borderRadius: 12, marginTop: 16, padding: 14 },
  buttonText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  container: { backgroundColor: "#f8fafc", flex: 1, justifyContent: "center", padding: 24 },
  error: { color: "#b91c1c", marginTop: 12 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 10, borderWidth: 1, marginTop: 8, padding: 12 },
  label: { color: "#334155", fontWeight: "600", marginTop: 12 },
  link: { color: "#0369a1", marginTop: 16, textAlign: "center" },
  title: { color: "#0f172a", fontSize: 28, fontWeight: "700", marginBottom: 12 }
});
