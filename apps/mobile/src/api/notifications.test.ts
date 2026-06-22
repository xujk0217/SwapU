import { listNotifications, markNotificationRead } from "./notifications";
import { clearAccessToken, setAccessToken } from "../auth/session";

describe("notifications API", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify({ data: [], nextCursor: null, unreadCount: 0 })) }) as jest.Mock;
  });

  it("lists notifications with bearer auth", async () => {
    setAccessToken("access-token");

    await listNotifications(20);

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/notifications?limit=20");
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
  });

  it("marks notifications read", async () => {
    await markNotificationRead("notification-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/notifications/notification-1/read");
    expect(init.method).toBe("PATCH");
  });
});
