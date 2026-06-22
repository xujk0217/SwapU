import type { PropsWithChildren } from "react";
import renderer, { act } from "react-test-renderer";
import ChatsScreen from "./(app)/chats";
import ChatRoomScreen from "./(app)/chats/[id]";
import NotificationsScreen from "./(app)/notifications";

jest.mock("expo-router", () => {
  const MockText = jest.requireActual("react-native").Text;

  return {
    Link: ({ children }: PropsWithChildren) => <MockText>{children}</MockText>,
    router: { push: jest.fn() },
    useLocalSearchParams: () => ({ id: "chat-1" })
  };
});

jest.mock("../src/api/chats", () => ({
  listChats: jest.fn(() => Promise.resolve([{ id: "chat-1", productId: "product-1", buyerId: "buyer-1", sellerId: "seller-1", status: "active", createdAt: "2026-01-01", product: { id: "product-1", title: "二手書", price: 300 }, lastMessage: { content: "還在嗎？" } }])),
  listChatMessages: jest.fn(() => Promise.resolve({ data: [{ id: "message-1", chatId: "chat-1", senderId: "buyer-1", type: "text", content: "你好", status: "sent", createdAt: "2026-01-01" }], nextCursor: null })),
  sendTextMessage: jest.fn()
}));

jest.mock("../src/api/notifications", () => ({
  listNotifications: jest.fn(() => Promise.resolve({ data: [{ id: "notification-1", userId: "user-1", type: "chat_message", title: "新訊息", body: "有人傳訊息給你", data: null, isRead: false, createdAt: "2026-01-01" }], nextCursor: null, unreadCount: 1 })),
  markNotificationRead: jest.fn()
}));

describe("chat and notifications screens", () => {
  it.each([
    ["chats", <ChatsScreen />],
    ["chat room", <ChatRoomScreen />],
    ["notifications", <NotificationsScreen />]
  ])("renders %s without restricted flows", async (_name, element) => {
    let tree: renderer.ReactTestRenderer;

    await act(async () => {
      tree = renderer.create(element);
    });

    const output = JSON.stringify(tree!.toJSON());
    expect(output).toBeTruthy();
    expect(output).not.toMatch(/付款|金流|GPS|地址|背景 websocket/);
  });
});
