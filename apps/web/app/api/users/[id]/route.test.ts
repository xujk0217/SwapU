import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("/api/users/[id] route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("proxies public seller profile", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ user: { id: "seller-1", nickname: "北大同學" } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new NextRequest("http://localhost/api/users/seller-1"), { params: Promise.resolve({ id: "seller-1" }) });

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3001/users/seller-1", { method: "GET" });
  });
});
