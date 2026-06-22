import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("/api/notifications route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires auth", async () => {
    const response = await GET(new NextRequest("http://localhost/api/notifications"));

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("proxies notification list query", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [], nextCursor: null, unreadCount: 0 }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new NextRequest("http://localhost/api/notifications?limit=20", { headers: { cookie: "swapu_access_token=access-token" } }));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3001/notifications?limit=20", {
      method: "GET",
      headers: { authorization: "Bearer access-token" }
    });
  });
});
