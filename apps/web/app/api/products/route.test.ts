import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

describe("/api/products route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("proxies product search query parameters", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 0 } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new NextRequest("http://localhost/api/products?query=book&category=textbooks"));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3001/products?query=book&category=textbooks", { method: "GET" });
  });

  it("requires auth cookie for product creation", async () => {
    const response = await POST(
      new NextRequest("http://localhost/api/products", {
        method: "POST",
        body: JSON.stringify({ title: "書", description: "描述", price: 100, category: "textbooks", imageKeys: [] })
      })
    );

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("sends bearer token when creating products", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "product-1" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new NextRequest("http://localhost/api/products", {
        method: "POST",
        headers: {
          cookie: "swapu_access_token=access-token",
          "content-type": "application/json"
        },
        body: JSON.stringify({ title: "書", description: "描述", price: 100, category: "textbooks", imageKeys: [] })
      })
    );

    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/products",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ authorization: "Bearer access-token" })
      })
    );
  });
});
