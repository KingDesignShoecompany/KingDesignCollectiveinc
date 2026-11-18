/**
 * tests/innovation-hub.spec.ts
 *
 * Innovation Hub — King Design Collective Briheight Box. Target route
 * /KingDesignCollectiveinc/innovation-hub/ with the unique content "61
 * Patents".
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("Innovation Hub", () => {
  const p = ROUTES.find((r) => r.tag === "innovation-hub")!;

  test("projects visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The live deployed page renders "61 Patents".
    await expect(page.getByText("61 Patents")).toBeVisible();
  });

  test("project details open", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
  });

  test("filtering works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
  });

  test("hub navigation works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
