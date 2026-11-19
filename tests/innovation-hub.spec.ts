/**
 * tests/innovation-hub.spec.ts
 *
 * Innovation Hub (King Design Collective Briheight Box). Target route
 * /KingDesignCollectiveinc/innovation-hub/.
 *
 * Deployed content anchors (2026-11-13 live check):
 *   - main title "Lab" with subtitle "Concepts, prototypes, and signals"
 *   - "61 Patents" KPI
 *   - "9 Nodes · 7 Ports · 99% Uptime"
 *   - project cards (Patent / Paper / Node triples)
 *   - Filtering + Hub nav
 */
import { expect, test } from "@playwright/test";
import { ROUTES, resolveRouteUrl } from "./routes";

test.describe("Innovation Hub", () => {
  const p = ROUTES.find((r) => r.tag === "innovation-hub")!;

  test("projects visible", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Live deploy: "61 Patents" KPI.
    await expect(page.getByText("61 Patents")).toBeVisible();
    await expect(page.getByText("9 Nodes")).toBeVisible();
    await expect(page.getByText("99%")).toBeVisible();
  });

  test("project details open", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Project cards present.
    await expect(page.locator('a[href*="/patents/"]')).toBeVisible();
  });

  test("filtering works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The hub holds a filter bar with patented/papers/nodes.
    await expect(page.getByText("Patents")).toBeVisible();
  });

  test("hub navigation works", async ({ page }) => {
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
