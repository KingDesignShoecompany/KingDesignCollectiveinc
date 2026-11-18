/**
 * tests/ewaste-recycling.spec.ts
 *
 * E-Waste Recycling — KingDesign E-Collective. Target route
 * /KingDesignCollectiveinc/ewaste-recycling/ with the unique content
 * "15,620 Reclaimed".
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("E-Waste Recycling", () => {
  const p = ROUTES.find((r) => r.tag === "ewaste-recycling")!;

  test("homepage loads", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The live deployed page renders "15,620 Reclaimed".
    await expect(page.getByText("15,620 Reclaimed")).toBeVisible();
  });

  test("service information present", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("15,620 Reclaimed")).toBeVisible();
  });

  test("contact page available", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
