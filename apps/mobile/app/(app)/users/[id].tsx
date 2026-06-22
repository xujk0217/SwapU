import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { getPublicProfile, listUserReviews, type PublicSeller, type Review } from "../../../src/api/users";
import { SellerProfile } from "../../../src/users/SellerProfile";

export default function SellerProfileScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [seller, setSeller] = useState<PublicSeller | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [status, setStatus] = useState("載入賣家資料中...");

  useEffect(() => {
    if (!id) {
      setStatus("缺少賣家編號。");
      return;
    }
    void Promise.all([getPublicProfile(id), listUserReviews(id)])
      .then(([profile, reviewPayload]) => {
        setSeller({ ...profile.user, reputation: profile.user.reputation ?? reviewPayload.reputation });
        setReviews(reviewPayload.data);
        setStatus("");
      })
      .catch((error) => {
        console.warn("Mobile seller profile failed", error);
        setStatus("無法載入賣家資料，請稍後再試。");
      });
  }, [id]);

  if (status) {
    return <View style={{ alignItems: "center", flex: 1, justifyContent: "center", padding: 20 }}>{status === "載入賣家資料中..." ? <ActivityIndicator /> : null}<Text>{status}</Text></View>;
  }

  return seller ? <SellerProfile reviews={reviews} seller={seller} /> : null;
}
