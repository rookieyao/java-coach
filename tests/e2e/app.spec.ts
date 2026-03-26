import { expect, test } from "@playwright/test";

if (process.env.VITEST) {
  describe("Playwright coverage", () => {
    it("runs separately under Playwright", () => {
      // Vitest collects this file, but the real assertions run via Playwright.
    });
  });
} else {
  test("home route renders roadmap content", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /java learning path/i }),
    ).toBeVisible();
    await expect(page.getByText(/current progress/i)).toBeVisible();
    await expect(page.getByText(/concurrency \/ juc/i)).toBeVisible();
  });

  test("review route renders the review queue", async ({ page }) => {
    await page.goto("/review");

    await expect(
      page.getByRole("heading", { name: /review queue/i }),
    ).toBeVisible();
    await expect(page.getByText(/reopen lesson/i)).toBeVisible();
  });
}
