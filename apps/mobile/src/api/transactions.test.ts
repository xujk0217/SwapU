import { completeTransaction, createReview, reserveProduct, sellProduct, unreserveProduct } from "./transactions";
import { clearAccessToken, setAccessToken } from "../auth/session";

describe("transactions API", () => {
  beforeEach(() => {
    clearAccessToken();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(JSON.stringify({ id: "tx-1" })) }) as jest.Mock;
  });

  it("reserves products with buyer id", async () => {
    setAccessToken("access-token");

    await reserveProduct("product-1", "buyer-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/products/product-1/reserve");
    expect(init.method).toBe("POST");
    expect(init.headers.get("authorization")).toBe("Bearer access-token");
    expect(JSON.parse(init.body)).toEqual({ buyerId: "buyer-1" });
  });

  it("unreserves products", async () => {
    await unreserveProduct("product-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/products/product-1/unreserve");
    expect(init.method).toBe("POST");
  });

  it("marks products sold", async () => {
    await sellProduct("product-1", "buyer-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/products/product-1/sell");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ buyerId: "buyer-1" });
  });

  it("completes transactions", async () => {
    await completeTransaction("tx-1");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/transactions/tx-1/complete");
    expect(init.method).toBe("POST");
  });

  it("creates transaction reviews", async () => {
    await createReview("tx-1", 5, " 很順利 ");

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:3001/transactions/tx-1/reviews");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ score: 5, comment: "很順利" });
  });
});
