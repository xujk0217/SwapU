import { createChat, listChatMessages, listChats, sendTextMessage } from "./chats";
import { clearAccessToken, setAccessToken } from "../auth/session";

describe("chat API", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify([])) }) as jest.Mock;
  });

  it("lists chats with bearer auth", async () => {
    setAccessToken("access-token");

    await listChats();

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/chats");
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
  });

  it("creates chats for products", async () => {
    await createChat("product-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/chats");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ productId: "product-1" });
  });

  it("lists chat messages with a limit", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify({ data: [], nextCursor: null })) }) as jest.Mock;

    await listChatMessages("chat-1", 30);

    const [url] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/chats/chat-1/messages?limit=30");
  });

  it("sends text messages", async () => {
    await sendTextMessage("chat-1", "你好，請問還在嗎？");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/chats/chat-1/messages");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ type: "text", content: "你好，請問還在嗎？" });
  });
});
