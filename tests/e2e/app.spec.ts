import { expect, test } from "@playwright/test";

test("home route renders roadmap content", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /java learning path/i }),
  ).toBeVisible();
  await expect(page.getByText(/current progress/i)).toBeVisible();
  await expect(page.getByText(/concurrency \/ juc/i)).toBeVisible();
});
