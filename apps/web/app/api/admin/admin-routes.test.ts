import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as getReports } from "./reports/route";
import { PATCH as resolveReport } from "./reports/[id]/resolve/route";
import { POST as blockUser } from "./users/[id]/block/route";
import { POST as unblockUser } from "./users/[id]/unblock/route";
import { POST as takedownProduct } from "./products/[id]/takedown/route";
import { POST as restoreProduct } from "./products/[id]/restore/route";
import { POST as disableDomain } from "./domains/[id]/disable/route";
import { POST as enableDomain } from "./domains/[id]/enable/route";
import { GET as getAuditLogs } from "./audit-logs/route";

const context = (id: string) => ({ params: Promise.resolve({ id }) });

describe("/api/admin routes", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires an auth cookie", async () => {
    const response = await getReports(new NextRequest("http://localhost/api/admin/reports"));

    await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    expect(response.status).toBe(401);
  });

  it("proxies report and audit queries with bearer auth", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify([]), { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);

    await getReports(new NextRequest("http://localhost/api/admin/reports?status=pending", { headers: { cookie: "swapu_access_token=access-token" } }));
    await getAuditLogs(new NextRequest("http://localhost/api/admin/audit-logs?limit=20", { headers: { cookie: "swapu_access_token=access-token" } }));

    expect(fetchMock).toHaveBeenNthCalledWith(1, "http://localhost:3001/admin/reports?status=pending", { method: "GET", headers: { authorization: "Bearer access-token" } });
    expect(fetchMock).toHaveBeenNthCalledWith(2, "http://localhost:3001/admin/audit-logs?limit=20", { method: "GET", headers: { authorization: "Bearer access-token" } });
  });

  it.each([
    ["resolve report", resolveReport, "PATCH", "reports/report-1/resolve"],
    ["block user", blockUser, "POST", "users/user-1/block"],
    ["unblock user", unblockUser, "POST", "users/user-1/unblock"],
    ["takedown product", takedownProduct, "POST", "products/product-1/takedown"],
    ["restore product", restoreProduct, "POST", "products/product-1/restore"],
    ["disable domain", disableDomain, "POST", "domains/domain-1/disable"],
    ["enable domain", enableDomain, "POST", "domains/domain-1/enable"]
  ])("proxies %s action", async (_name, handler, method, path) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const id = path.split("/")[1] ?? "missing-id";
    const body = JSON.stringify({ reason: "違規內容" });

    const response = await handler(
      new NextRequest(`http://localhost/api/admin/${path}`, {
        method,
        headers: { cookie: "swapu_access_token=access-token", "content-type": "application/json" },
        body
      }),
      context(id)
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://localhost:3001/admin/${path}`,
      expect.objectContaining({
        method,
        headers: { authorization: "Bearer access-token", "content-type": "application/json" },
        body
      })
    );
  });
});
