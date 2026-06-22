import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { completeTransaction, createReview, reserveProduct, sellProduct, unreserveProduct } from "../../src/api/transactions";

type ProductAction = "reserve" | "unreserve" | "sell";

export default function TransactionsScreen() {
  const [action, setAction] = useState<ProductAction>("reserve");
  const [buyerId, setBuyerId] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productId, setProductId] = useState("");
  const [reviewTransactionId, setReviewTransactionId] = useState("");
  const [score, setScore] = useState("5");
  const [status, setStatus] = useState("");
  const [transactionId, setTransactionId] = useState("");

  async function run(operation: () => Promise<unknown>) {
    setIsSubmitting(true);
    setStatus("");
    try {
      await operation();
      setStatus("操作已送出。");
    } catch (error) {
      console.warn("Mobile transaction action failed", error);
      setStatus("操作失敗，請確認你有權限且狀態正確。");
    } finally {
      setIsSubmitting(false);
    }
  }

  function submitProductAction() {
    const nextProductId = productId.trim();
    if (!nextProductId) return setStatus("請輸入商品 ID。");
    if (action === "reserve" && !buyerId.trim()) return setStatus("保留商品需要買家 ID。");
    void run(() => {
      if (action === "reserve") return reserveProduct(nextProductId, buyerId.trim());
      if (action === "sell") return sellProduct(nextProductId, buyerId.trim() || undefined);
      return unreserveProduct(nextProductId);
    });
  }

  function submitComplete() {
    const nextTransactionId = transactionId.trim();
    if (!nextTransactionId) return setStatus("請輸入交易 ID。");
    void run(() => completeTransaction(nextTransactionId));
  }

  function submitReview() {
    const nextTransactionId = reviewTransactionId.trim();
    if (!nextTransactionId) return setStatus("請輸入評價的交易 ID。");
    void run(() => createReview(nextTransactionId, Number(score), comment));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>交易</Text>
      <Text style={styles.title}>管理面交進度</Text>
      <Text style={styles.note}>MVP 只處理保留、售出、完成與評價，聚焦同學之間的面交紀錄。</Text>
      {status ? <Text style={styles.status}>{status}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>商品狀態</Text>
        <TextInput accessibilityLabel="商品 ID" onChangeText={setProductId} placeholder="商品 ID" style={styles.input} value={productId} />
        <TextInput accessibilityLabel="買家 ID" onChangeText={setBuyerId} placeholder="買家 ID（保留或售出時使用）" style={styles.input} value={buyerId} />
        <View style={styles.actionRow}>
          {(["reserve", "unreserve", "sell"] as ProductAction[]).map((item) => (
            <Pressable accessibilityRole="button" key={item} onPress={() => setAction(item)} style={[styles.choice, action === item ? styles.choiceActive : null]}>
              <Text style={action === item ? styles.choiceActiveText : styles.choiceText}>{item === "reserve" ? "保留" : item === "sell" ? "售出" : "取消保留"}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={submitProductAction} style={styles.button}><Text style={styles.buttonText}>送出商品動作</Text></Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>買家確認完成</Text>
        <TextInput accessibilityLabel="交易 ID" onChangeText={setTransactionId} placeholder="交易 ID" style={styles.input} value={transactionId} />
        <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={submitComplete} style={styles.button}><Text style={styles.buttonText}>確認完成</Text></Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>留下評價</Text>
        <TextInput accessibilityLabel="評價交易 ID" onChangeText={setReviewTransactionId} placeholder="交易 ID" style={styles.input} value={reviewTransactionId} />
        <TextInput accessibilityLabel="評分" keyboardType="number-pad" onChangeText={setScore} placeholder="1 到 5 分" style={styles.input} value={score} />
        <TextInput accessibilityLabel="評語" multiline onChangeText={setComment} placeholder="評語" style={[styles.input, styles.comment]} value={comment} />
        <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={submitReview} style={styles.button}><Text style={styles.buttonText}>{isSubmitting ? "送出中..." : "送出評價"}</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  button: { backgroundColor: "#0f172a", borderRadius: 14, marginTop: 14, padding: 14 },
  buttonText: { color: "#fff", fontWeight: "800", textAlign: "center" },
  card: { backgroundColor: "#fffaf1", borderColor: "#e2e8f0", borderRadius: 20, borderWidth: 1, marginTop: 16, padding: 16 },
  choice: { borderColor: "#cbd5e1", borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  choiceActive: { backgroundColor: "#0f172a", borderColor: "#0f172a" },
  choiceActiveText: { color: "#fff", fontWeight: "800" },
  choiceText: { color: "#334155", fontWeight: "700" },
  comment: { minHeight: 80, textAlignVertical: "top" },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 14, borderWidth: 1, marginTop: 12, padding: 14 },
  note: { color: "#64748b", lineHeight: 22, marginTop: 10 },
  sectionTitle: { color: "#0f172a", fontSize: 20, fontWeight: "900" },
  status: { color: "#334155", marginTop: 14 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
