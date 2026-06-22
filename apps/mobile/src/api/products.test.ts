import { createProduct, getProduct, listCategories, listProducts, uploadProductImage } from "./products";
import { setAccessToken, clearAccessToken } from "../auth/session";

describe("product API", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve(JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }))
    }) as jest.Mock;
  });

  it("builds public product feed queries", async () => {
    setAccessToken("access-token");

    await listProducts({ query: "  腳踏車  ", category: "transport", page: 2, limit: 10 });

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/products?query=%E8%85%B3%E8%B8%8F%E8%BB%8A&category=transport&page=2&limit=10");
    expect(init.headers.get("authorization")).toBeNull();
  });

  it("fetches public product detail by id", async () => {
    await getProduct("product-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/products/product-1");
    expect(init.headers.get("authorization")).toBeNull();
  });

  it("fetches public categories", async () => {
    setAccessToken("access-token");

    await listCategories();

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/categories");
    expect(init.headers.get("authorization")).toBeNull();
  });

  it("creates products with bearer auth", async () => {
    setAccessToken("access-token");

    await createProduct({ title: "二手書", description: "九成新", price: "300", category: "textbooks", imageKeys: ["products/image.jpg"] });

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/products");
    expect(init.method).toBe("POST");
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
    expect(init.headers.get("content-type")).toBe("application/json");
    expect(JSON.parse(init.body)).toEqual({ title: "二手書", description: "九成新", price: "300", category: "textbooks", imageKeys: ["products/image.jpg"] });
  });

  it("uploads product images with multipart form data", async () => {
    setAccessToken("access-token");

    await uploadProductImage({ uri: "file:///image.jpg", name: "image.jpg", type: "image/jpeg" });

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/upload/image?purpose=products");
    expect(init.method).toBe("POST");
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
    expect(init.headers.get("content-type")).toBeNull();
    expect(init.body).toBeInstanceOf(FormData);
  });
});
