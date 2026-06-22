import { apiClient } from "./client";
import { clearAccessToken, setAccessToken } from "../auth/session";

describe("apiClient", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify({ id: "user-1" })) }) as jest.Mock;
  });

  it("attaches the memory-only access token to authenticated requests", async () => {
    setAccessToken("access-token");

    await apiClient.me();

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
  });

  it("does not attach access tokens to public auth endpoints", async () => {
    setAccessToken("access-token");

    await apiClient.login({ email: "student@university.edu.tw", password: "password123" });

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(init.headers.get("authorization")).toBeNull();
  });
});
