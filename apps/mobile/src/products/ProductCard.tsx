import { Link } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import type { Product } from "../api/products";

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images[0]?.imageUrl;
  return (
    <Link href={{ pathname: "/(app)/products/[id]", params: { id: product.id } }} style={styles.card}>
      <View style={styles.imageBox}>{imageUrl ? <Image accessibilityLabel={product.title} source={{ uri: imageUrl }} style={styles.image} /> : <Text style={styles.imageText}>尚無圖片</Text>}</View>
      <Text style={styles.category}>{product.category}</Text>
      <Text numberOfLines={2} style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>NT$ {product.price.toLocaleString("zh-TW")}</Text>
      <Text style={styles.meta}>{product.school?.name ?? "校園"}</Text>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fffaf1", borderColor: "#e2e8f0", borderRadius: 20, borderWidth: 1, marginBottom: 16, padding: 14 },
  category: { color: "#b45309", fontSize: 12, fontWeight: "700", marginTop: 12 },
  image: { height: "100%", width: "100%" },
  imageBox: { alignItems: "center", backgroundColor: "#0f172a", borderRadius: 16, height: 150, justifyContent: "center", overflow: "hidden" },
  imageText: { color: "#fde68a", fontWeight: "700" },
  meta: { color: "#64748b", marginTop: 8 },
  price: { color: "#0f172a", fontSize: 20, fontWeight: "800", marginTop: 8 },
  title: { color: "#0f172a", fontSize: 18, fontWeight: "800", marginTop: 6 }
});
