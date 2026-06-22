import { apiClient } from "./client";
import type { Product } from "./products";
import type { PublicSeller } from "./users";

export type Favorite = {
  id: string;
  type: "product" | "seller";
  createdAt: string;
  product?: Product;
  seller?: PublicSeller;
};

export type FavoritesResponse = { data: Favorite[] };

export function listFavorites(): Promise<FavoritesResponse> {
  return apiClient.request<FavoritesResponse>("/favorites");
}

export function favoriteProduct(productId: string): Promise<Favorite> {
  return apiClient.request<Favorite>(`/favorites/products/${productId}`, { method: "POST" });
}

export function unfavoriteProduct(productId: string): Promise<{ ok: boolean }> {
  return apiClient.request<{ ok: boolean }>(`/favorites/products/${productId}`, { method: "DELETE" });
}

export function favoriteSeller(sellerId: string): Promise<Favorite> {
  return apiClient.request<Favorite>(`/favorites/sellers/${sellerId}`, { method: "POST" });
}

export function unfavoriteSeller(sellerId: string): Promise<{ ok: boolean }> {
  return apiClient.request<{ ok: boolean }>(`/favorites/sellers/${sellerId}`, { method: "DELETE" });
}
