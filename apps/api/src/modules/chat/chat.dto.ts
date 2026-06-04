import { MessageType } from "@prisma/client";

export type CreateChatBody = { productId: string; buyerId?: string };
export type SendMessageBody = {
  type: MessageType | "text" | "image" | "quick_reply" | "product_card" | "system";
  content?: string;
  imageKeys?: string[];
};

export type MessagePageQuery = { cursor?: string; limit?: string | number };

export const QUICK_REPLIES = ["還在嗎？", "方便面交嗎？", "可議價嗎？"] as const;
