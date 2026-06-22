import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { createChat } from "../../../src/api/chats";
import { favoriteProduct } from "../../../src/api/favorites";
import { getProduct, type Product } from "../../../src/api/products";
import { ProductDetail } from "../../../src/products/ProductDetail";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [chatStatus, setChatStatus] = useState("聯絡賣家");
  const [favoriteStatus, setFavoriteStatus] = useState("收藏商品");
  const [status, setStatus] = useState("載入商品中...");

  useEffect(() => {
    if (!id) {
      setStatus("缺少商品編號。");
      return;
    }
    void getProduct(id)
      .then((item) => {
        setProduct(item);
        setStatus("");
      })
      .catch((error) => {
        console.warn("Mobile product detail failed", error);
        setStatus("找不到這個商品，或商品已下架。");
      });
  }, [id]);

  if (status) {
    return <View style={{ alignItems: "center", flex: 1, justifyContent: "center", padding: 20 }}>{status === "載入商品中..." ? <ActivityIndicator /> : null}<Text>{status}</Text></View>;
  }

  async function saveFavorite() {
    if (!product) return;
    setFavoriteStatus("收藏中...");
    try {
      await favoriteProduct(product.id);
      setFavoriteStatus("已收藏");
    } catch (error) {
      console.warn("Mobile favorite product failed", error);
      setFavoriteStatus("收藏失敗，稍後再試");
    }
  }

  async function startChat() {
    if (!product) return;
    setChatStatus("建立聊天室中...");
    try {
      const chat = await createChat(product.id);
      router.push({ pathname: "/(app)/chats/[id]", params: { id: chat.id } });
    } catch (error) {
      console.warn("Mobile create chat failed", error);
      setChatStatus("建立聊天室失敗");
    }
  }

  return product ? <ProductDetail chatStatus={chatStatus} favoriteStatus={favoriteStatus} onFavorite={() => void saveFavorite()} onStartChat={() => void startChat()} product={product} /> : null;
}
