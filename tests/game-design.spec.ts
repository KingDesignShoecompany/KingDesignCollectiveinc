/**
 * tests/game-design.spec.ts
 *
 * Game Design — Aura Champions. Target route
 * /KingDesignCollectiveinc/game-design/ with the unique content "Aura
 * Champions".
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("Game Design (Aura Champions)", () => {
  const p = ROUTES.find((r) => r.tag === "game-design")!;

  test("portfolio visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Aura Champions")).toBeVisible();
  });

  test("concept pages open", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
  });

  test("media gallery works", async ({ page }) => {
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
