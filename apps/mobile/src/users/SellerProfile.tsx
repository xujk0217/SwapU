import { StyleSheet, Text, View } from "react-native";
import type { PublicSeller, Review } from "../api/users";

export function SellerProfile({ reviews, seller }: { reviews: Review[]; seller: PublicSeller }) {
  const reputation = seller.reputation;
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>賣家資料</Text>
      <Text style={styles.title}>{seller.nickname}</Text>
      <Text style={styles.school}>{seller.school?.name ?? "校園"}</Text>
      <View style={styles.stats}>
        <Text style={styles.stat}>評分 {reputation?.rating ?? "尚無"}</Text>
        <Text style={styles.stat}>評價 {reputation?.reviewCount ?? 0}</Text>
        <Text style={styles.stat}>完成 {reputation?.tradeCount ?? 0}</Text>
      </View>
      <Text style={styles.sectionTitle}>收到的評價</Text>
      {reviews.length === 0 ? <Text style={styles.empty}>目前沒有評價。</Text> : null}
      {reviews.map((review) => (
        <View key={review.id} style={styles.review}>
          <Text style={styles.reviewScore}>{review.score} / 5 分</Text>
          <Text style={styles.reviewText}>{review.comment ?? "沒有留下文字評語。"}</Text>
          <Text style={styles.reviewer}>評價者：{review.reviewer?.nickname ?? "同學"}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  empty: { backgroundColor: "#fff", borderRadius: 14, color: "#64748b", marginTop: 12, padding: 14 },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  review: { backgroundColor: "#fffaf1", borderColor: "#e2e8f0", borderRadius: 18, borderWidth: 1, marginTop: 12, padding: 14 },
  reviewer: { color: "#64748b", fontSize: 12, marginTop: 8 },
  reviewScore: { color: "#b45309", fontWeight: "800" },
  reviewText: { color: "#334155", marginTop: 8 },
  school: { color: "#64748b", marginTop: 8 },
  sectionTitle: { color: "#0f172a", fontSize: 22, fontWeight: "900", marginTop: 24 },
  stat: { backgroundColor: "#ffffff", borderRadius: 12, color: "#0f172a", flex: 1, fontWeight: "800", padding: 12, textAlign: "center" },
  stats: { flexDirection: "row", gap: 8, marginTop: 18 },
  title: { color: "#0f172a", fontSize: 32, fontWeight: "900", marginTop: 8 }
});
