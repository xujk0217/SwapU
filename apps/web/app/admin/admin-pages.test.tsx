import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminPage from "./page";
import AdminReportsPage from "./reports/page";
import AdminSchoolsPage from "./schools/page";
import AdminAuditPage from "./audit/page";

const adminMe = { user: { id: "admin-1", email: "admin@ntpu.edu.tw", nickname: "管理員", isAdmin: true } };
const userMe = { user: { id: "user-1", email: "student@ntpu.edu.tw", nickname: "同學", isAdmin: false } };

describe("admin pages", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders admin landing for admins", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(adminMe), { status: 200 })));
    render(<AdminPage />);

    await waitFor(() => expect(screen.getByRole("heading", { name: "最低可用審核工具" })).toBeInTheDocument());
    expect(screen.queryByText(/DAU|MAU|匯出|付款|退款|GPS|地址/u)).not.toBeInTheDocument();
  });

  it.each([
    ["reports", <AdminReportsPage />],
    ["schools", <AdminSchoolsPage />],
    ["audit", <AdminAuditPage />]
  ])("denies normal users on %s", async (_name, element) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(userMe), { status: 200 })));
    render(element);

    await waitFor(() => expect(screen.getByRole("heading", { name: "需要管理員權限" })).toBeInTheDocument());
    expect(screen.queryByText(/檢舉者：|管理員：admin-1|下架商品/u)).not.toBeInTheDocument();
  });

  it("loads reports for admins", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(adminMe), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "report-1", reporterId: "user-1", targetType: "product", targetId: "product-1", reason: "scam", description: "疑似詐騙", status: "pending", createdAt: "2026-01-01" }]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<AdminReportsPage />);

    await waitFor(() => expect(screen.getByText("目標 ID：product-1")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "下架商品" })).toBeInTheDocument();
  });

  it("loads audit logs for admins", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(adminMe), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "audit-1", adminId: "admin-1", action: "product_takedown", targetType: "product", targetId: "product-1", reason: "違規", createdAt: "2026-01-01" }]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<AdminAuditPage />);

    await waitFor(() => expect(screen.getByText("product：product-1")).toBeInTheDocument());
    expect(screen.queryByText(/DAU|MAU|匯出/u)).not.toBeInTheDocument();
  });
});
