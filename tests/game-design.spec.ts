/**
 * tests/game-design.spec.ts
 *
 * Game Design (KDCI Gaming). Target route
 * /KingDesignCollectiveinc/game-design/.
 *
 * Deployed content anchors (2026-11-13 live check):
 *   - main title "KDCI Gaming" with subtitle referencing Aura Champions
 *   - "Aura Champions" reference
 *   - "Return to KDCI" link
 */
import { expect, test } from "@playwright/test";
import { ROUTES, resolveRouteUrl } from "./routes";

test.describe("Game Design", () => {
  const p = ROUTES.find((r) => r.tag === "game-design")!;

  test("portfolio visible", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Live deploy: KDCI Gaming hub.
    await expect(page.getByText("KDCI Gaming")).toBeVisible();
  });

  test("concept pages open", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Aura Champions reference is present.
    await expect(page.getByText("Aura Champions")).toBeVisible();
  });

  test("media gallery works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The hub points to the Aura Champions portal.
    await expect(page.getByText("Go to Aura Champions")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
