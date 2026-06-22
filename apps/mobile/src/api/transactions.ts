import { apiClient } from "./client";

export type Transaction = {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type Review = {
  id: string;
  transactionId: string;
  reviewerId: string;
  revieweeId: string;
  score: number;
  comment?: string | null;
  createdAt: string;
};

export function reserveProduct(productId: string, buyerId: string): Promise<Transaction> {
  return apiClient.request<Transaction>(`/products/${productId}/reserve`, { method: "POST", body: JSON.stringify({ buyerId }) });
}

export function unreserveProduct(productId: string): Promise<Transaction> {
  return apiClient.request<Transaction>(`/products/${productId}/unreserve`, { method: "POST" });
}

export function sellProduct(productId: string, buyerId?: string): Promise<Transaction> {
  const body = buyerId ? JSON.stringify({ buyerId }) : undefined;
  return apiClient.request<Transaction>(`/products/${productId}/sell`, { method: "POST", body });
}

export function completeTransaction(transactionId: string): Promise<Transaction> {
  return apiClient.request<Transaction>(`/transactions/${transactionId}/complete`, { method: "POST" });
}

export function createReview(transactionId: string, score: number, comment: string): Promise<Review> {
  return apiClient.request<Review>(`/transactions/${transactionId}/reviews`, { method: "POST", body: JSON.stringify({ score, comment: comment.trim() || null }) });
}
