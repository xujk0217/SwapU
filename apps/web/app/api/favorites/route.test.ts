import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("/api/favorites route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires an auth cookie", async () => {
    const response = await GET(new NextRequest("http://localhost/api/favorites"));

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("proxies favorites with bearer auth", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new NextRequest("http://localhost/api/favorites", { headers: { cookie: "swapu_access_token=access-token" } }));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/favorites",
      expect.objectContaining({
        method: "GET",
        headers: { authorization: "Bearer access-token" }
      })
    );
  });
});
