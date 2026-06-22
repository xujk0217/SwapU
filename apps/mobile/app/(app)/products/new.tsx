import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { createProduct, listCategories, uploadProductImage, type Category, type UploadImageInput } from "../../../src/api/products";

type PickedImage = UploadImageInput & { id: string };

export default function CreateProductScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<PickedImage[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("載入分類中...");
  const [title, setTitle] = useState("");

  useEffect(() => {
    void listCategories()
      .then((items) => {
        setCategories(items);
        setCategory(items[0]?.id ?? "");
        setStatus("");
      })
      .catch((error) => {
        console.warn("Mobile categories failed", error);
        setStatus("無法載入分類，請稍後再試。");
      });
  }, []);

  async function pickImages() {
    if (images.length >= 10) {
      setStatus("最多只能上傳 10 張商品圖片。");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      selectionLimit: 10 - images.length
    });
    if (result.canceled) return;

    const picked = result.assets.slice(0, 10 - images.length).map((asset, index) => ({
      id: `${asset.uri}-${index}`,
      name: asset.fileName ?? `product-${Date.now()}-${index}.jpg`,
      type: asset.mimeType ?? "image/jpeg",
      uri: asset.uri
    }));
    setImages((current) => [...current, ...picked]);
    setStatus("");
  }

  async function submit() {
    if (!title.trim() || !description.trim() || !price.trim() || !category) {
      setStatus("請填妥商品名稱、分類、價格與描述。");
      return;
    }

    setIsSubmitting(true);
    setStatus("刊登中...");
    try {
      const uploads = [];
      for (const image of images) uploads.push(await uploadProductImage(image));
      const product = await createProduct({
        category,
        description: description.trim(),
        imageKeys: uploads.map((upload) => upload.key),
        price: price.trim(),
        title: title.trim()
      });
      setStatus("刊登成功，正在前往商品頁。");
      router.push({ pathname: "/(app)/products/[id]", params: { id: product.id } });
    } catch (error) {
      console.warn("Mobile create product failed", error);
      setStatus("刊登失敗，請確認已完成信箱驗證並使用 5MB 以下的 JPG、PNG 或 WEBP 圖片。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>刊登商品</Text>
      <Text style={styles.title}>分享你的校園好物</Text>
      {status === "載入分類中..." ? <ActivityIndicator style={styles.loading} /> : null}
      <TextInput accessibilityLabel="商品名稱" onChangeText={setTitle} placeholder="商品名稱" style={styles.input} value={title} />
      <TextInput accessibilityLabel="價格" keyboardType="number-pad" onChangeText={setPrice} placeholder="價格（新台幣）" style={styles.input} value={price} />
      <TextInput accessibilityLabel="商品描述" multiline onChangeText={setDescription} placeholder="商品描述" style={[styles.input, styles.description]} value={description} />
      <Text style={styles.label}>分類</Text>
      <View style={styles.categoryGrid}>
        {categories.map((item) => (
          <Pressable accessibilityRole="button" key={item.id} onPress={() => setCategory(item.id)} style={[styles.categoryButton, category === item.id ? styles.categoryActive : null]}>
            <Text style={category === item.id ? styles.categoryActiveText : styles.categoryText}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={() => void pickImages()} style={styles.secondaryButton}><Text style={styles.secondaryText}>選擇商品圖片</Text></Pressable>
      <FlatList data={images} horizontal keyExtractor={(item) => item.id} renderItem={({ item }) => <Image accessibilityLabel="已選商品圖片" source={{ uri: item.uri }} style={styles.preview} />} />
      {status && status !== "載入分類中..." ? <Text style={styles.status}>{status}</Text> : null}
      <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={() => void submit()} style={styles.primaryButton}><Text style={styles.primaryText}>{isSubmitting ? "刊登中..." : "刊登商品"}</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  categoryActive: { backgroundColor: "#0f172a", borderColor: "#0f172a" },
  categoryActiveText: { color: "#fff", fontWeight: "800" },
  categoryButton: { borderColor: "#cbd5e1", borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  categoryText: { color: "#334155", fontWeight: "700" },
  container: { backgroundColor: "#f8fafc", flex: 1, padding: 20 },
  description: { minHeight: 96, textAlignVertical: "top" },
  eyebrow: { color: "#b45309", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderRadius: 14, borderWidth: 1, marginTop: 12, padding: 14 },
  label: { color: "#0f172a", fontWeight: "800", marginTop: 16 },
  loading: { marginTop: 16 },
  preview: { borderRadius: 12, height: 72, marginRight: 8, marginTop: 12, width: 72 },
  primaryButton: { backgroundColor: "#f59e0b", borderRadius: 14, marginTop: 18, padding: 14 },
  primaryText: { color: "#0f172a", fontWeight: "900", textAlign: "center" },
  secondaryButton: { borderColor: "#cbd5e1", borderRadius: 14, borderWidth: 1, marginTop: 18, padding: 14 },
  secondaryText: { color: "#334155", fontWeight: "800", textAlign: "center" },
  status: { color: "#64748b", marginTop: 12 },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "900", marginTop: 6 }
});
