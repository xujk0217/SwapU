import { favoriteProduct, favoriteSeller, listFavorites, unfavoriteProduct, unfavoriteSeller } from "./favorites";
import { clearAccessToken, setAccessToken } from "../auth/session";

describe("favorites API", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify({ data: [] })) }) as jest.Mock;
  });

  it("lists favorites with bearer auth", async () => {
    setAccessToken("access-token");

    await listFavorites();

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/favorites");
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
  });

  it.each([
    ["favorite product", () => favoriteProduct("product-1"), "POST", "http://localhost:3001/favorites/products/product-1"],
    ["unfavorite product", () => unfavoriteProduct("product-1"), "DELETE", "http://localhost:3001/favorites/products/product-1"],
    ["favorite seller", () => favoriteSeller("seller-1"), "POST", "http://localhost:3001/favorites/sellers/seller-1"],
    ["unfavorite seller", () => unfavoriteSeller("seller-1"), "DELETE", "http://localhost:3001/favorites/sellers/seller-1"]
  ])("calls %s route", async (_name, action, method, expectedUrl) => {
    await action();

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe(expectedUrl);
    expect(init.method).toBe(method);
  });
});
