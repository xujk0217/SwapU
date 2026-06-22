import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/auth/login", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets HttpOnly auth cookies and returns only the user payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          accessToken: "access-token",
          refreshToken: "refresh-token",
          user: { id: "user-1", email: "student@ntpu.edu.tw" }
        }),
        { status: 201, headers: { "content-type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new NextRequest("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "student@ntpu.edu.tw", password: "password" })
      })
    );

    await expect(response.json()).resolves.toEqual({ id: "user-1", email: "student@ntpu.edu.tw" });
    expect(response.status).toBe(201);
    expect(response.headers.getSetCookie()).toEqual(
      expect.arrayContaining([
        expect.stringContaining("swapu_access_token=access-token"),
        expect.stringContaining("swapu_refresh_token=refresh-token")
      ])
    );
    for (const cookie of response.headers.getSetCookie()) {
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=lax");
    }
  });
});
