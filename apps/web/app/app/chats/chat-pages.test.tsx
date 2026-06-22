import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ChatsPage from "./page";
import ChatRoomPage from "./[id]/page";

const chatsPayload = [
  {
    id: "chat-1",
    productId: "product-1",
    buyerId: "buyer-1",
    sellerId: "seller-1",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    product: { id: "product-1", title: "二手微積分課本", price: 350 },
    lastMessage: { id: "message-1", chatId: "chat-1", senderId: "buyer-1", type: "text", content: "還在嗎？", status: "sent", createdAt: "2026-01-01T00:00:00.000Z" }
  }
];

const messagesPayload = {
  data: [
    { id: "message-1", chatId: "chat-1", senderId: "buyer-1", type: "text", content: "還在嗎？", status: "sent", createdAt: "2026-01-01T00:00:00.000Z" }
  ],
  nextCursor: null
};

describe("chat pages", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: string | URL | Request) => {
        const url = String(input);
        if (url.startsWith("/api/chats/chat-1/messages")) {
          return Promise.resolve(new Response(JSON.stringify(messagesPayload), { status: 200 }));
        }
        return Promise.resolve(new Response(JSON.stringify(chatsPayload), { status: 200 }));
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders chat list", async () => {
    render(<ChatsPage />);

    expect(screen.getByRole("heading", { name: "與同學確認交易細節" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "二手微積分課本" })).toBeInTheDocument());
    expect(screen.getByText("還在嗎？")).toBeInTheDocument();
  });

  it("renders chat room messages", async () => {
    render(await ChatRoomPage({ params: Promise.resolve({ id: "chat-1" }) }));

    expect(screen.getByRole("heading", { name: "確認商品與面交細節" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("還在嗎？")).toBeInTheDocument());
    expect(screen.getByLabelText("訊息內容")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "送出" })).toBeInTheDocument();
  });
});
