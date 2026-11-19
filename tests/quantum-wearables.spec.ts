/**
 * tests/quantum-wearables.spec.ts
 *
 * Quantum Wearables (KDCI Flagship Division). Target route
 * /KingDesignCollectiveinc/quantum-wearables/.
 *
 * Deployed content anchors (2026-11-13 live check):
 *   - homepages main title "Quantum Wearables"
 *   - hero subtitle  "Human Intelligence Amplified"
 *   - KPI "Cold-fission powered · 30-day battery · 512Hz ECG"
 *   - flagship device name "Quantum Band X1"
 *   - ecosystem cards "Quantum Band X1", "Neural Patch", "Nexus Gateway"
 *   - quality badges "99.99% Uptime", "Anomaly-free · 72h"
 *   - canvas node-layer on the page (the streaming render)
 *
 * URL is absolute; BASE_URL injected by the caller (deploy-verification
 * workflow). The browser exercises real DOM/content, never a stale CDN edge.
 */
import { expect, test } from "@playwright/test";
import { ROUTES, resolveRouteUrl } from "./routes";

test.describe("Quantum Wearables Experience", () => {
  const p = ROUTES.find((r) => r.tag === "quantum-wearables")!;

  test("homepage loads with large cinematic hero", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Live deploy: the hero banner title + subtitle.
    // Strict mode: "Quantum Wearables" appears in both a div and an h1.
    await expect(page.locator("h1.page-title").first()).toBeVisible();
    await expect(
      page.locator("div.hero-banner-text >> text=Quantum Wearables")
    ).toBeVisible();
    await expect(page.getByText("Human Intelligence Amplified")).toBeVisible();
  });

  test("cold-fission flagship device present", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // The flagship device card: Quantum Band X1.
    await expect(page.locator("h3")).toHaveText("Quantum Band X1", { timeout: 10000 });
    await expect(
      page.locator("p").filter({ hasText: /Cold-fission powered/ }).first()
    ).toBeVisible();
  });

  test("ecosystem / constellation visual present", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Ecosystem cards the render: Quantum Band X1, Neural Patch, Nexus Gateway.
    // Each ecosystem card has a heading; use .first() to respect strict mode.
    await expect(page.locator("div.card-grid h3").first()).toBeVisible();
    await expect(page.locator("h3").filter({ hasText: "Neural Patch" })).toBeVisible();
    await expect(page.locator("h3").filter({ hasText: "Nexus Gateway" })).toBeVisible();
    // A 99.99% uptime badge.
    await expect(page.locator("text=99.99% Uptime").first()).toBeVisible();
  });

  test("sensor mesh section visible", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Sensor network visualization section with the canvas node-layer.
    await expect(page.locator("canvas").first()).toBeVisible();
    // Live signal cards rendered (ECG / PPG / Thermistor / IMU buttons).
    await expect(page.locator("text=ECG").first()).toBeVisible();
    await expect(page.locator("text=PPG").first()).toBeVisible();
  });

  test("quality and status cards render", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Quality rows on the page.
    await expect(page.locator("text=99.99%").first()).toBeVisible();
    await expect(page.locator("text=Anomaly-free").first()).toBeVisible();
    // The flagship device badge.
    await expect(page.locator("text=Flagship Device").first()).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').first().click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
