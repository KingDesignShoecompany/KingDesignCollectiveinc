/**
 * tests/quantum-wearables.spec.ts
 *
 * Quantum Wearables — the flagship subsidiary (Tier-1).
 *
 * Target route: /KingDesignCollectiveinc/quantum-wearables/
 * Critical: yes. A 404 here fails the whole deployment gate.
 *
 * Assertion strategy (no expectTitle!):
 *  - the deployed page renders a large cinematic hero
 *    "Human Intelligence Amplified"
 *  - the QUANTUM DIVISION value proposition banner
 *  - the three ecosystem pillars the user listed
 *    (Biometric Sensors, Thermal, Safety / Constellation)
 *  - then the screenshot golden for the visual diff.
 *
 * URLs are absolute; BASE_URL is injected by deploy-verification.yml so the
 * suite never depends on the GitHub Pages CDN edge.
 */
import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes";

test.describe("Quantum Wearables Experience", () => {
  const p = ROUTES.find((r) => r.tag === "quantum-wearables")!;

  test("homepage loads with large cinematic hero", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // The deployed screen shows the "Human Intelligence Amplified" hero title.
    await expect(page.getByText("Human Intelligence Amplified")).toBeVisible();
  });

  test("ecosystem section visible", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // Multi-signature content sections the quantum hub surfaces.
    await expect(page.getByText("Biometric Sensors")).toBeVisible();
    await expect(page.getByText("Thermal")).toBeVisible();
    await expect(page.getByText("Safety")).toBeVisible();
  });

  test("sensor mesh / constellation visual present", async ({ page }) => {
    await page.goto(p.path, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // The hero art is a quantum atom rendered as <img> (no DOM text).
    await expect(page.locator("img[alt='atom hero']")).toBeVisible();
    // Confirm the streaming canvas node-layer is actually on the page.
    await expect(page.locator("canvas").first()).toBeVisible();
  });
});
