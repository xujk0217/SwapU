import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("/api/upload/image route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires auth", async () => {
    const response = await POST(new NextRequest("http://localhost/api/upload/image", { method: "POST", body: new FormData() }));

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("proxies multipart upload with bearer token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ key: "products/image.webp", url: "https://cdn.example/image.webp" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const form = new FormData();
    form.append("file", new File(["image"], "image.webp", { type: "image/webp" }));

    const request = {
      cookies: { get: () => ({ value: "access-token" }) },
      nextUrl: new URL("http://localhost/api/upload/image?purpose=products"),
      formData: () => Promise.resolve(form)
    } as unknown as NextRequest;

    const response = await POST(request);

    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/upload/image?purpose=products",
      expect.objectContaining({
        method: "POST",
        headers: { authorization: "Bearer access-token" },
        body: expect.any(FormData)
      })
    );
  });
});
