/**
 * tests/shoe-brand.spec.ts
 *
 * Shoe Brand (KingDesignShoeCompany). Target route
 * /KingDesignCollectiveinc/shoe-brand/.
 *
 * Deployed content anchors (2026-11-13 live check):
 *   - main title "Catalog" with subtitle "Premium footwear in black & gold"
 *   - "6 premium silhouettes" KPI
 *   - "605 In Stock" inventory
 *   - product cards (KING-001 through KING-006) with detail links
 *   - "Shop All" / catalog nav
 *   - "Return to KDCI" / dashboard link
 */
import { expect, test } from "@playwright/test";
import { ROUTES, resolveRouteUrl } from "./routes";

test.describe("Shoe Brand Experience", () => {
  const p = ROUTES.find((r) => r.tag === "shoe-brand")!;

  test("product catalog loads", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Live deploy: the catalog hero subtitle.
    await expect(page.getByText("Premium footwear in black & gold")).toBeVisible();
    // KPI grid: 6 premium silhouettes and 605 in stock.
    await expect(page.getByText("6 premium")).toBeVisible();
    await expect(page.getByText("605 In Stock")).toBeVisible();
  });

  test("product detail opens", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Product cards are detail links.
    await expect(page.locator('a[href*="/product-detail/"]')).toBeVisible();
  });

  test("brand assets present", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The shoe hero image.
    await expect(page.locator('img[alt="shoe hero"]')).toBeVisible();
  });

  test("contact CTA works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Contact link present in the shell/brand row.
    await expect(page.getByText("Contact")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
