import { expect, type Page, test } from "@playwright/test";

const forbiddenCopy = /DAU|MAU|匯出|付款|退款|GPS|地址|Google|Apple/u;

async function mockAdminApis(page: Page, isAdmin: boolean) {
  await page.route("**/api/admin/**", async (route) => {
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      status: 200,
      body: JSON.stringify({ user: { id: isAdmin ? "admin-1" : "user-1", email: "admin@ntpu.edu.tw", nickname: isAdmin ? "管理員" : "同學", isAdmin } })
    });
  });
  await page.route("**/api/admin/reports", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      status: 200,
      body: JSON.stringify([{ id: "report-1", reporterId: "user-1", targetType: "product", targetId: "product-1", reason: "scam", description: "疑似詐騙", status: "pending", createdAt: "2026-01-01" }])
    });
  });
  await page.route("**/api/admin/audit-logs", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      status: 200,
      body: JSON.stringify([{ id: "audit-1", adminId: "admin-1", action: "product_takedown", targetType: "product", targetId: "product-1", reason: "檢舉成立", createdAt: "2026-01-01" }])
    });
  });
}

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "swapu_access_token", value: "e2e-token", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" }]);
});

test("admin can use moderation console", async ({ page }) => {
  await mockAdminApis(page, true);

  await page.goto("/admin/reports");
  await expect(page.getByRole("heading", { name: /待處理檢舉/u })).toBeVisible();
  await expect(page.getByText("目標 ID：product-1")).toBeVisible();
  await page.getByRole("button", { name: "確認違規並結案" }).click();
  await expect(page.getByText("操作已送出。")).toBeVisible();
  await page.getByRole("button", { name: "下架商品" }).click();

  await page.goto("/admin/schools");
  await expect(page.getByRole("heading", { name: "網域啟用狀態管理" })).toBeVisible();
  await page.getByLabel("網域 ID").fill("domain-1");
  await page.getByLabel("原因").fill("網域停用測試");
  await page.getByRole("button", { name: "停用網域" }).click();
  await expect(page.getByText("網域狀態已更新。")).toBeVisible();

  await page.goto("/admin/audit");
  await expect(page.getByRole("heading", { name: "管理操作歷程" })).toBeVisible();
  await expect(page.getByText("product：product-1")).toBeVisible();
  await expect(page.getByText(forbiddenCopy)).toHaveCount(0);
});

test("normal user is denied from admin routes", async ({ page }) => {
  await mockAdminApis(page, false);

  for (const route of ["/admin/reports", "/admin/schools", "/admin/audit"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: "需要管理員權限" })).toBeVisible();
    await expect(page.getByText(/檢舉者：|管理員：admin-1|下架商品/u)).toHaveCount(0);
  }
});
