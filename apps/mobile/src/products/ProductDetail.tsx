import { Link } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Product } from "../api/products";

export function ProductDetail({ chatStatus, favoriteStatus, onFavorite, onStartChat, product }: { chatStatus?: string; favoriteStatus?: string; onFavorite?: () => void; onStartChat?: () => void; product: Product }) {
  const imageUrl = product.images[0]?.imageUrl;
  return (
    <View style={styles.container}>
      <View style={styles.imageBox}>{imageUrl ? <Image accessibilityLabel={product.title} source={{ uri: imageUrl }} style={styles.image} /> : <Text style={styles.imageText}>尚無圖片</Text>}</View>
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>NT$ {product.price.toLocaleString("zh-TW")}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>學校</Text><Text style={styles.infoValue}>{product.school?.name ?? "校園"}</Text></View>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>賣家</Text><Text style={styles.infoValue}>{product.seller?.nickname ?? "同學"}</Text></View>
      {onFavorite ? <Pressable accessibilityRole="button" onPress={onFavorite} style={styles.primaryButton}><Text style={styles.primaryButtonText}>{favoriteStatus ?? "收藏商品"}</Text></Pressable> : null}
      {onStartChat ? <Pressable accessibilityRole="button" onPress={onStartChat} style={styles.darkButton}><Text style={styles.darkButtonText}>{chatStatus ?? "聯絡賣家"}</Text></Pressable> : null}
      {product.seller?.id ? <Link href={{ pathname: "/(app)/users/[id]", params: { id: product.seller.id } }} style={styles.secondaryButton}>查看賣家資料</Link> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  category: { color: "#b45309", fontSize: 12, fontWeight: "700", marginTop: 18 },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  description: { color: "#334155", lineHeight: 22, marginTop: 16 },
  darkButton: { backgroundColor: "#0f172a", borderRadius: 14, marginTop: 12, padding: 14 },
  darkButtonText: { color: "#fff", fontWeight: "900", textAlign: "center" },
  image: { height: "100%", width: "100%" },
  imageBox: { alignItems: "center", backgroundColor: "#0f172a", borderRadius: 24, height: 260, justifyContent: "center", overflow: "hidden" },
  imageText: { color: "#fde68a", fontWeight: "700" },
  infoLabel: { color: "#64748b" },
  infoRow: { backgroundColor: "#ffffff", borderRadius: 14, flexDirection: "row", justifyContent: "space-between", marginTop: 12, padding: 14 },
  infoValue: { color: "#0f172a", fontWeight: "700" },
  price: { color: "#0f172a", fontSize: 26, fontWeight: "900", marginTop: 12 },
  primaryButton: { backgroundColor: "#f59e0b", borderRadius: 14, marginTop: 20, padding: 14 },
  primaryButtonText: { color: "#0f172a", fontWeight: "900", textAlign: "center" },
  secondaryButton: { borderColor: "#cbd5e1", borderRadius: 14, borderWidth: 1, color: "#334155", fontWeight: "800", marginTop: 12, padding: 14, textAlign: "center" },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
