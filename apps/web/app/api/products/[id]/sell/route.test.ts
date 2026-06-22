import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("/api/products/[id]/sell route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires auth", async () => {
    const response = await POST(new NextRequest("http://localhost/api/products/product-1/sell", { method: "POST" }), { params: Promise.resolve({ id: "product-1" }) });

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("proxies sell action", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "tx-1", status: "sold" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const body = JSON.stringify({ buyerId: "buyer-1" });
    const response = await POST(
      new NextRequest("http://localhost/api/products/product-1/sell", {
        method: "POST",
        headers: { cookie: "swapu_access_token=access-token", "content-type": "application/json" },
        body
      }),
      { params: Promise.resolve({ id: "product-1" }) }
    );

    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/products/product-1/sell",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ authorization: "Bearer access-token" }),
        body
      })
    );
  });
});
