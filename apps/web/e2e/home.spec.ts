import { expect, test } from "@playwright/test";

const forbiddenCopy = /付款|退款|押金|GPS|地址|Google|Apple|Meilisearch|Elasticsearch/u;
const product = {
  id: "product-1",
  title: "資料結構課本",
  description: "保存良好的校園二手教材，適合本學期修課同學。",
  price: 420,
  category: "textbooks",
  status: "active",
  school: { id: "school-1", name: "國立臺北大學" },
  seller: { id: "seller-1", nickname: "北大賣家" },
  images: [{ id: "image-1", imageUrl: "https://example.test/product.jpg", order: 0 }]
};

test("renders public and auth entry points", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SwapU" })).toBeVisible();
  await expect(page.getByRole("link", { name: "建立帳號" })).toBeVisible();
  await expect(page.getByRole("link", { name: "登入" })).toBeVisible();

  await page.goto("/auth/sign-in");
  await expect(page.getByRole("heading", { name: "回到你的校園交換圈" })).toBeVisible();
  await expect(page.getByLabel("學校信箱")).toBeVisible();

  await page.goto("/auth/sign-up");
  await expect(page.getByRole("heading", { name: "建立你的校園交易身份" })).toBeVisible();
  await expect(page.getByLabel("顯示名稱")).toBeVisible();
  await expect(page.getByText(forbiddenCopy)).toHaveCount(0);
});

test("protected marketplace pages stay in scope", async ({ page }) => {
  await page.context().addCookies([
    { name: "swapu_access_token", value: "e2e-token", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" }
  ]);

  const routes = ["/app", "/app/products", "/app/products/new", "/app/favorites", "/app/chats", "/app/transactions", "/app/notifications", "/app/profile"];
  for (const route of routes) {
    await page.goto(route);
    await expect(page.getByText(forbiddenCopy)).toHaveCount(0);
  }

  await page.goto("/app/products/new");
  await expect(page.getByLabel(/商品圖片/u)).toBeVisible();
  await expect(page.getByText("可上傳最多 10 張 JPG、PNG 或 WEBP 圖片，每張 5MB 以下。")).toBeVisible();
});

test("mocked marketplace happy path covers auth search product chat listing and review", async ({ page }) => {
  const categories = [{ id: "textbooks", label: "教材" }];
  const searchResponse = { data: [product], pagination: { page: 1, limit: 12, total: 1, totalPages: 1 } };
  let registerRequested = false;
  let verifyRequested = false;
  let loginRequested = false;
  let favoriteRequested = false;
  let chatRequested = false;
  let createRequested = false;
  let reserveRequested = false;
  let completeRequested = false;
  let reviewRequested = false;

  await page.route("**/api/auth/register", async (route) => {
    registerRequested = true;
    await route.fulfill({ contentType: "application/json", status: 201, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/auth/verify-email", async (route) => {
    verifyRequested = true;
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/auth/login", async (route) => {
    loginRequested = true;
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/categories", async (route) => {
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify(categories) });
  });
  await page.route("**/api/products/product-created", async (route) => {
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify({ ...product, id: "product-created", title: "宿舍收納箱", price: 180 }) });
  });
  await page.route("**/api/products/product-1", async (route) => {
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify(product) });
  });
  await page.route(/\/api\/products(?:\?.*)?$/u, async (route) => {
    if (route.request().method() === "POST") {
      createRequested = true;
      await route.fulfill({ contentType: "application/json", status: 201, body: JSON.stringify({ ...product, id: "product-created", title: "宿舍收納箱", price: 180 }) });
      return;
    }
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify(searchResponse) });
  });
  await page.route("**/api/favorites/products/product-1", async (route) => {
    favoriteRequested = true;
    await route.fulfill({ contentType: "application/json", status: 201, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/chats", async (route) => {
    chatRequested = route.request().method() === "POST";
    await route.fulfill({ contentType: "application/json", status: 201, body: JSON.stringify({ id: "chat-1" }) });
  });
  await page.route("**/api/chats/chat-1/messages", async (route) => {
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify([]) });
  });
  await page.route("**/api/products/product-1/reserve", async (route) => {
    reserveRequested = true;
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/transactions/transaction-1/complete", async (route) => {
    completeRequested = true;
    await route.fulfill({ contentType: "application/json", status: 200, body: JSON.stringify({ ok: true }) });
  });
  await page.route("**/api/transactions/transaction-1/reviews", async (route) => {
    reviewRequested = true;
    await route.fulfill({ contentType: "application/json", status: 201, body: JSON.stringify({ ok: true }) });
  });

  await page.goto("/auth/sign-up");
  await page.getByLabel("顯示名稱").fill("北大同學");
  await page.getByLabel("學校信箱").fill("student@ntpu.edu.tw");
  await page.getByLabel("密碼").fill("password123");
  await page.getByRole("button", { name: "建立帳號" }).click();
  await expect(page).toHaveURL(/\/auth\/verify\?email=student%40ntpu\.edu\.tw/u);
  expect(registerRequested).toBe(true);

  await page.getByLabel("驗證碼").fill("123456");
  await page.getByRole("button", { name: "完成驗證" }).click();
  await expect(page.getByText("信箱驗證完成，現在可以登入 SwapU。"), "email verification success").toBeVisible();
  expect(verifyRequested).toBe(true);

  await page.goto("/auth/sign-in");
  await page.getByLabel("學校信箱").fill("student@ntpu.edu.tw");
  await page.getByLabel("密碼").fill("password123");
  await page.getByRole("button", { name: "登入" }).click();
  await expect.poll(() => loginRequested, { message: "login request sent" }).toBe(true);

  await page.context().addCookies([{ name: "swapu_access_token", value: "e2e-token", domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" }]);

  await page.goto("/app/products");
  await page.getByPlaceholder("搜尋教材、宿舍用品、電子產品").fill("資料結構");
  await page.getByRole("combobox").selectOption("textbooks");
  await page.getByRole("button", { name: "搜尋" }).click();
  await expect(page.getByRole("heading", { name: "資料結構課本" })).toBeVisible();
  await expect(page.getByText(forbiddenCopy)).toHaveCount(0);

  await page.getByRole("link", { name: "查看詳情" }).click();
  await expect(page.getByRole("heading", { name: "資料結構課本" })).toBeVisible();
  await page.getByRole("button", { name: "收藏商品" }).click();
  await expect(page.getByText("已加入收藏。")).toBeVisible();
  expect(favoriteRequested).toBe(true);
  await page.getByRole("button", { name: "聯絡賣家" }).click();
  await expect(page).toHaveURL(/\/app\/chats\/chat-1/u);
  expect(chatRequested).toBe(true);

  await page.goto("/app/products/new");
  await page.getByLabel("商品名稱").fill("宿舍收納箱");
  await page.getByLabel("分類").selectOption("textbooks");
  await page.getByLabel("價格（新台幣）").fill("180");
  await page.getByLabel("商品描述").fill("搬宿舍用不到的收納箱，校內面交。所有交易細節由同學自行確認。");
  await page.getByRole("button", { name: "刊登商品" }).click();
  await expect(page).toHaveURL(/\/app\/products\/product-created/u);
  await expect(page.getByRole("heading", { name: "宿舍收納箱" })).toBeVisible();
  expect(createRequested).toBe(true);

  await page.goto("/app/transactions");
  await page.getByLabel("商品 ID").fill("product-1");
  await page.getByLabel("買家 ID（保留或售出時使用）").fill("buyer-1");
  await page.getByLabel("動作").selectOption("reserve");
  await page.getByRole("button", { name: "送出商品動作" }).click();
  await expect(page.getByText("操作已送出。")).toBeVisible();
  expect(reserveRequested).toBe(true);

  await page.getByLabel("交易 ID").first().fill("transaction-1");
  await page.getByRole("button", { name: "確認完成" }).click();
  await expect(page.getByText("操作已送出。")).toBeVisible();
  expect(completeRequested).toBe(true);

  await page.getByLabel("交易 ID").nth(1).fill("transaction-1");
  await page.getByLabel("評分").selectOption("5");
  await page.getByLabel("評語").fill("面交順利，商品狀況符合描述。 ");
  await page.getByRole("button", { name: "送出評價" }).click();
  await expect(page.getByText("操作已送出。")).toBeVisible();
  expect(reviewRequested).toBe(true);
  await expect(page.getByText(forbiddenCopy)).toHaveCount(0);
});

for (const width of [390, 768, 1280]) {
  test(`landing page is responsive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "SwapU" })).toBeVisible();
    await expect(page.getByText(forbiddenCopy)).toHaveCount(0);
  });
}
