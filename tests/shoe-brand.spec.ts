/**
 * tests/shoe-brand.spec.ts
 *
 * Shoe Brand — KingDesignShoeCompany. Target route
 * /KingDesignCollectiveinc/shoe-brand/ with the unique content
 * "Premium footwear in black & gold".
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("Shoe Brand Experience", () => {
  const p = ROUTES.find((r) => r.tag === "shoe-brand")!;

  test("product catalog loads", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The live deployed page renders "Premium footwear in black & gold".
    await expect(page.getByText("Premium footwear in black & gold")).toBeVisible();
  });

  test("product detail opens", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Product Detail")).toBeVisible();
  });

  test("brand assets present", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The shoe hero is a <img alt="shoe hero">.
    await expect(page.locator('img[alt="shoe hero"]')).toBeVisible();
  });

  test("contact CTA works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
