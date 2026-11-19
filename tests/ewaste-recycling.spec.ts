/**
 * tests/ewaste-recycling.spec.ts
 *
 * E-Waste Recycling (KingDesign E-Collective). Target route
 * /KingDesignCollectiveinc/ewaste-recycling/.
 *
 * Deployed content anchors (2026-11-13 live check):
 *   - main title "Operations" with subtitle "Streams, recovery rates, and metrics"
 *   - "15,620 Reclaimed" KPI
 *   - "95% Gold", "92% Copper" recovery-rate cards
 *   - "Palladium" recovery stat
 *   - "2.4M" / "Tons Recycled" value
 *   - "Return to KDCI" link
 */
import { expect, test } from "@playwright/test";
import { ROUTES, resolveRouteUrl } from "./routes";

test.describe("E-Waste Recycling", () => {
  const p = ROUTES.find((r) => r.tag === "ewaste-recycling")!;

  test("homepage loads", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Operations")).toBeVisible();
  });

  test("service information present", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Recovery stats live on the page. Render structure may split each stat
    // across <b>+text> nodes, so assert each token separately, using .first()
    // to respect strict mode when a phrase appears multiple times.
    await expect(
      page.getByText("15,620 Reclaimed").first()
    ).toBeVisible();
    await expect(page.getByText("95%").first()).toBeVisible();
    await expect(page.getByText("Gold").first()).toBeVisible();
    await expect(page.getByText("92%").first()).toBeVisible();
    await expect(page.getByText("Copper").first()).toBeVisible();
    await expect(page.getByText("Palladium").first()).toBeVisible();
    await expect(page.getByText("2.4M").first()).toBeVisible();
    await expect(
      page.getByText("Tons Recycled").first()
    ).toBeVisible();
  });

  test("impact summary", async ({ page }) => {
    await page.goto(resolveRouteUrl(p.path), { waitUntil: "networkidle" });
    await page.waitForSelector("main", { timeout: 15000 });
    await expect(page.locator("main")).toBeVisible();
    // Service CTA (the only interactive anchor on the e-waste page).
    await expect(
      page.locator('a:has-text("Start Recycling")').first()
    ).toBeVisible();
  });
});
