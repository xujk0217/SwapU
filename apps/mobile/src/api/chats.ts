import { apiClient } from "./client";

export type ChatProductSnapshot = { id: string; title: string; price: number; firstImageUrl?: string | null };
export type ChatMessage = {
  id: string;
  chatId: string;
  senderId: string;
  type: "text" | "image" | "quick_reply" | "product_card" | string;
  content: string;
  imageUrl?: string | null;
  productSnapshot?: ChatProductSnapshot | null;
  status: string;
  createdAt: string;
};
export type ChatSummary = {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  status: string;
  createdAt: string;
  product?: ChatProductSnapshot;
  lastMessage?: ChatMessage | null;
};
export type ChatMessagesResponse = { data: ChatMessage[]; nextCursor: string | null };

export function createChat(productId: string): Promise<ChatSummary> {
  return apiClient.request<ChatSummary>("/chats", { method: "POST", body: JSON.stringify({ productId }) });
}

export function listChats(): Promise<ChatSummary[]> {
  return apiClient.request<ChatSummary[]>("/chats");
}

export function listChatMessages(chatId: string, limit = 30): Promise<ChatMessagesResponse> {
  return apiClient.request<ChatMessagesResponse>(`/chats/${chatId}/messages?limit=${limit}`);
}

export function sendTextMessage(chatId: string, content: string): Promise<ChatMessage> {
  return apiClient.request<ChatMessage>(`/chats/${chatId}/messages`, { method: "POST", body: JSON.stringify({ type: "text", content }) });
}
