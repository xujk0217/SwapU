import { getPublicProfile, listUserReviews } from "./users";
import { clearAccessToken, setAccessToken } from "../auth/session";

describe("public user API", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify({ user: { id: "seller-1" } })) }) as jest.Mock;
  });

  it("fetches public seller profile without bearer auth", async () => {
    setAccessToken("access-token");

    await getPublicProfile("seller-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/users/seller-1");
    expect(init.headers.get("authorization")).toBeNull();
  });

  it("fetches public seller reviews without bearer auth", async () => {
    setAccessToken("access-token");

    await listUserReviews("seller-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/users/seller-1/reviews");
    expect(init.headers.get("authorization")).toBeNull();
  });
});
