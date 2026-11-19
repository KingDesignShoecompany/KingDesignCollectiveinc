/**
 * tests/kids-channel.spec.ts
 *
 * Kids Channel (Seven Minute Story Sessions). Target route
 * /KingDesignCollectiveinc/kids-channel/.
 *
 * Deployed content anchors (2026-11-13 live check):
 *   - main title "Library" with subtitle "Seven Minute Story Sessions"
 *   - "Safe Mode: ON"
 *   - featured video "The Moonbear's Lullaby"
 *   - "7 bedtime stories" listed
 *   - "Return to KDCI" link
 */
import { expect, test } from "@playwright/test";
import { ROUTES, resolveRouteUrl } from "./routes";

test.describe("Kids Channel", () => {
  const p = ROUTES.find((r) => r.tag === "kids-channel")!;

  test("homepage loads", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Seven Minute Story Sessions")).toBeVisible();
    // Safe Mode badge.
    await expect(page.getByText("Safe Mode")).toBeVisible();
  });

  test("video gallery loads", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Featured video present.
    await expect(page.locator('video')).toBeVisible();
  });

  test("playlist opens", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Story list (episodes).
    await expect(page.locator('a[href*="/story-play/"]')).toBeVisible();
  });

  test("episode cards render", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // One of the episode cards: "The Moonbear's Lullaby" / "The Starlight Adventure".
    await expect(page.getByText("The Moonbear's Lullaby")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
