import { expect, test } from "@playwright/test";

test("renders index page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SwapU" })).toBeVisible();
});
