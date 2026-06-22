import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

describe("/api/chats route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires auth for chat list", async () => {
    const response = await GET(new NextRequest("http://localhost/api/chats"));

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("proxies chat list with bearer token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new NextRequest("http://localhost/api/chats", { headers: { cookie: "swapu_access_token=access-token" } }));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3001/chats", {
      method: "GET",
      headers: { authorization: "Bearer access-token" }
    });
  });

  it("proxies chat creation body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "chat-1" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new NextRequest("http://localhost/api/chats", {
        method: "POST",
        headers: { cookie: "swapu_access_token=access-token", "content-type": "application/json" },
        body: JSON.stringify({ productId: "product-1" })
      })
    );

    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/chats",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ authorization: "Bearer access-token" }),
        body: JSON.stringify({ productId: "product-1" })
      })
    );
  });
});
