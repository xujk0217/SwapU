import { apiClient } from "./client";

export type Reputation = { rating: number | null; reviewCount: number; tradeCount: number; completionRate: number | null };
export type PublicSeller = {
  id: string;
  nickname: string;
  avatarUrl?: string | null;
  school?: { id: string; name: string };
  createdAt?: string;
  reputation?: Reputation;
};

export type PublicProfileResponse = { user: PublicSeller };
export type Review = {
  id: string;
  score: number;
  comment?: string | null;
  createdAt: string;
  reviewer?: { id: string; nickname: string; avatarUrl?: string | null };
};
export type ReviewsResponse = { data: Review[]; reputation: Reputation };

export function getPublicProfile(userId: string): Promise<PublicProfileResponse> {
  return apiClient.request<PublicProfileResponse>(`/users/${userId}`, { auth: false });
}

export function listUserReviews(userId: string): Promise<ReviewsResponse> {
  return apiClient.request<ReviewsResponse>(`/users/${userId}/reviews`, { auth: false });
}
