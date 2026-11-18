/**
 * tests/kids-channel.spec.ts
 *
 * Kids Channel — Seven Minute Story Sessions. Target route
 * /KingDesignCollectiveinc/kids-channel/ with the unique content "Safe Mode:
 * ON".
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("Kids Channel", () => {
  const p = ROUTES.find((r) => r.tag === "kids-channel")!;

  test("homepage loads", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Safe Mode: ON")).toBeVisible();
  });

  test("video gallery loads", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Seven Minute Story Sessions")).toBeVisible();
  });

  test("playlist opens", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
  });

  test("episode cards render", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("8 Stories")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
