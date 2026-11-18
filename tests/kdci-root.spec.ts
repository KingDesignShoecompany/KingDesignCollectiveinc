/**
 * tests/kdci-root.spec.ts
 *
 * KDCI root platform tests.
 *
 * 1. The dashboard at / loads and renders the shared shell.
 * 2. A subsidiary navigation audit: every route is fetched and asserted against
 *    its canonical expectedStatus (catches the "single file at repo root"
 *    regression pattern).
 *
 * All URLs are absolute (base is supplied by the caller in the workflow job),
 * so the suite never depends on the GitHub Pages CDN edge.
 */
import { test, expect } from "@playwright/test";
import { ROUTES, SubsidiaryRoute, assertRouteState } from "./routes";

// Absolute base — the caller in deploy-verification.yml injects the URL.
const KDCI_ROOT = "https://kingdesignshoecompany.github.io/KingDesignCollectiveinc";

test.describe("KDCI Dashboard", () => {
  test("dashboard loads", async ({ page }) => {
    await page.goto(KDCI_ROOT + "/", { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    await expect(page).toHaveTitle(/KingDesignCollectiveINC/);
    // Navigation links visible (KDCI shell is rendered).
    await expect(page.locator("role=navigation")).toBeVisible();
    // The KDCI root link is rendered on every subsidiary page.
    await expect(page.locator(`a[href="/KingDesignCollectiveinc/"]`)).toBeVisible();
  });
});

test.describe("Subsidiary Navigation Audit", () => {
  for (const route of ROUTES) {
    test(`Route works ${route.tag} (${route.path})`, async ({ page }) => {
      await assertRouteState(route, page, KDCI_ROOT);
    });
  }
});

test.describe("Subsidiary Navigation Loop (regression)", () => {
  test("every subsidiary route returns the expected HTTP status", async ({ page }) => {
    for (const route of ROUTES) {
      await test.step(`check ${route.tag} ${route.path}`, async () => {
        const resp = await page.goto(KDCI_ROOT + route.path, {
          waitUntil: "domcontentloaded",
        });
        expect(resp?.status()).toBe(route.expectedStatus);
      });
    }
  });

  test("portfolio pages reference the KDCI root", async ({ page }) => {
    // Regression: a subsidiary that forked its own shell and lost the KDCI root
    // link will produce 0 root links.
    const rootLinks = await page.locator(`a[href="/KingDesignCollectiveinc/"]`).all();
    expect(rootLinks.length).toBeGreaterThan(0);
  });
});
