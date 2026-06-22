import { useEffect, useState } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { listProducts, type Product } from "../../../src/api/products";
import { ProductCard } from "../../../src/products/ProductCard";

export default function ProductFeedScreen() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState("載入商品中...");
  const [isLoading, setIsLoading] = useState(true);

  async function load(nextQuery = query) {
    setIsLoading(true);
    setStatus("載入商品中...");
    try {
      const response = await listProducts({ query: nextQuery, limit: 20 });
      setProducts(response.data);
      setStatus(response.data.length === 0 ? "目前沒有符合條件的商品。" : "");
    } catch (error) {
      console.warn("Mobile product feed failed", error);
      setStatus("暫時無法載入商品，請稍後再試。");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void load("");
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>商品瀏覽</Text>
      <Text style={styles.title}>找下一個校園好物</Text>
      <Link href="/(app)/products/new" style={styles.createLink}>刊登商品</Link>
      <View style={styles.searchRow}>
        <TextInput accessibilityLabel="搜尋商品" onChangeText={setQuery} placeholder="搜尋教材、宿舍用品" style={styles.input} value={query} />
        <Pressable accessibilityRole="button" onPress={() => void load(query)} style={styles.button}><Text style={styles.buttonText}>搜尋</Text></Pressable>
      </View>
      {isLoading ? <ActivityIndicator style={styles.loading} /> : null}
      {status && !isLoading ? <Text style={styles.status}>{status}</Text> : null}
      <FlatList data={products} keyExtractor={(item) => item.id} renderItem={({ item }) => <ProductCard product={item} />} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: "#0f172a", borderRadius: 12, paddingHorizontal: 16, justifyContent: "center" },
  buttonText: { color: "#fff", fontWeight: "700" },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  createLink: { backgroundColor: "#f59e0b", borderRadius: 14, color: "#0f172a", fontWeight: "900", marginTop: 16, padding: 14, textAlign: "center" },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 12, borderWidth: 1, flex: 1, padding: 12 },
  loading: { marginTop: 24 },
  searchRow: { flexDirection: "row", gap: 10, marginBottom: 18, marginTop: 18 },
  status: { color: "#64748b", marginBottom: 12 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
