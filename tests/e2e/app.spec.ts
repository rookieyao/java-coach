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
    const reopenLink = page.getByRole("link", { name: /reopen lesson/i });

    await expect(reopenLink).toHaveAttribute(
      "href",
      "/learn/concurrency-juc/thread-pool-principles",
    );
    await reopenLink.click();
    await expect(page).toHaveURL(/\/learn\/concurrency-juc\/thread-pool-principles$/);
    await expect(
      page.getByRole("heading", { name: /thread pool principles/i }),
    ).toBeVisible();
  });
}
