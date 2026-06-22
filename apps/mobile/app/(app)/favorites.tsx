import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { listFavorites, unfavoriteProduct, unfavoriteSeller, type Favorite } from "../../src/api/favorites";
import { ProductCard } from "../../src/products/ProductCard";

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [status, setStatus] = useState("載入收藏中...");

  async function load() {
    setStatus("載入收藏中...");
    try {
      const payload = await listFavorites();
      setFavorites(payload.data);
      setStatus(payload.data.length === 0 ? "目前沒有收藏。" : "");
    } catch (error) {
      console.warn("Mobile favorites failed", error);
      setStatus("無法載入收藏，請稍後再試。");
    }
  }

  async function remove(favorite: Favorite) {
    if (favorite.product) await unfavoriteProduct(favorite.product.id);
    if (favorite.seller) await unfavoriteSeller(favorite.seller.id);
    await load();
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>我的收藏</Text>
      <Text style={styles.title}>追蹤喜歡的商品與賣家</Text>
      {status === "載入收藏中..." ? <ActivityIndicator style={styles.loading} /> : null}
      {status && status !== "載入收藏中..." ? <Text style={styles.status}>{status}</Text> : null}
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => item.product ? (
          <View><ProductCard product={item.product} /><Pressable accessibilityRole="button" onPress={() => void remove(item)} style={styles.secondaryButton}><Text style={styles.secondaryText}>取消收藏</Text></Pressable></View>
        ) : item.seller ? (
          <View style={styles.sellerCard}><Text style={styles.sellerName}>{item.seller.nickname}</Text><Text style={styles.sellerSchool}>{item.seller.school?.name ?? "校園"}</Text><Link href={{ pathname: "/(app)/users/[id]", params: { id: item.seller.id } }} style={styles.primaryButton}>查看賣家</Link><Pressable accessibilityRole="button" onPress={() => void remove(item)} style={styles.secondaryButton}><Text style={styles.secondaryText}>取消收藏</Text></Pressable></View>
        ) : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  loading: { marginTop: 24 },
  primaryButton: { backgroundColor: "#0f172a", borderRadius: 12, color: "#fff", fontWeight: "800", marginTop: 14, padding: 12, textAlign: "center" },
  secondaryButton: { borderColor: "#cbd5e1", borderRadius: 12, borderWidth: 1, marginBottom: 16, padding: 12 },
  secondaryText: { color: "#334155", fontWeight: "700", textAlign: "center" },
  sellerCard: { backgroundColor: "#fffaf1", borderColor: "#e2e8f0", borderRadius: 20, borderWidth: 1, marginBottom: 16, padding: 16 },
  sellerName: { color: "#0f172a", fontSize: 20, fontWeight: "900" },
  sellerSchool: { color: "#64748b", marginTop: 8 },
  status: { color: "#64748b", marginTop: 18 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
