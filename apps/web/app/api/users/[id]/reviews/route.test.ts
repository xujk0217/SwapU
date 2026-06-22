import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("/api/users/[id]/reviews route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("proxies seller reviews", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [], reputation: { rating: null, reviewCount: 0, tradeCount: 0 } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new NextRequest("http://localhost/api/users/seller-1/reviews"), { params: Promise.resolve({ id: "seller-1" }) });

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3001/users/seller-1/reviews", { method: "GET" });
  });
});
