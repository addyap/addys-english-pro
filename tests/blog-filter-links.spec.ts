import { test, expect } from "@playwright/test";

const BASE = process.env.PW_BASE_URL || "http://localhost:4173";

test("blog article links work after applying a category filter", async ({ page }) => {
  await page.goto(`${BASE}/blog`, { waitUntil: "networkidle" });

  // Apply a category filter (should exist thanks to the communication posts).
  // Only the first few categories are shown; the rest sit behind "Plus de filtres".
  // Under load, networkidle can come before hydration and a click is then lost: retry
  // until the filter reports itself pressed, which only React can do.
  const filter = page.getByRole("button", { name: "Communication" });
  await expect(async () => {
    if (!(await filter.isVisible())) await page.getByRole("button", { name: "Plus de filtres" }).click();
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
  }).toPass({ timeout: 15000 });

  // The grid now lists Communication articles only (the first one is featured above the grid).
  // Polled as one list: the re-render can land after the click, so per-card locators
  // taken from the unfiltered list would point at cards that are about to go.
  const gridCards = page.locator("main ul").getByRole("link");
  await expect
    .poll(async () => {
      const texts = await gridCards.allTextContents();
      return texts.length > 0 && texts.every((t) => t.includes("Communication"));
    })
    .toBe(true);

  // Open a non-featured article from the filtered grid.
  const href = await gridCards.first().getAttribute("href");
  await gridCards.first().click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
  // Should render an article page, not the "not found" fallback
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Article non trouvé")).toHaveCount(0);
});
