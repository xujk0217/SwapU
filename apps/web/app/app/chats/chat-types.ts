export type ChatProduct = {
  id: string;
  title: string;
  price: number;
  firstImageUrl?: string | null;
};

export type ChatSummary = {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  status: string;
  createdAt: string;
  product?: ChatProduct;
  lastMessage?: ChatMessage | null;
};

export type ChatMessage = {
  id: string;
  chatId: string;
  senderId: string;
  type: "text" | "image" | "quick_reply" | "product_card" | "system";
  content: string;
  imageUrl?: string | null;
  status: string;
  createdAt: string;
};

export type ChatMessagesResponse = {
  data: ChatMessage[];
  nextCursor: string | null;
};
