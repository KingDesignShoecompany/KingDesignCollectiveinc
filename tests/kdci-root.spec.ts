/**
 * tests/kdci-root.spec.ts
 *
 * KDCI root platform tests.
 *
 * 1. The dashboard at / loads and renders the shared shell.
 * 2. A subsidiary navigation audit: every route in tests/routes.ts is fetched
 *    and asserted against its canonical expectedStatus. This catches the
 *    "single file at repo root" regression pattern — a subsidiary
 *    overwritten instead of a real directory under /KingDesignCollectiveinc/
 *    — immediately.
 *
 * NOTE: the live site is a Next.js SPA. Most subsidiary pages render
 * <div class="app-main">, not <main>, so selectors target the live DOM
 * (role=navigation, getByText for page names).
 */
import { test, expect } from "@playwright/test";
import { ROUTES, SubsidiaryRoute, assertRouteState, screenshotPath } from "./routes";

const KDCI_ROOT = "/KingDesignCollectiveinc";

test.describe("KDCI Dashboard", () => {
  test("dashboard loads", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    // Shared nav shell is present on every subsidiary page.
    // The dashboard shell renders the KDCI name as the page <title>.
    await expect(page).toHaveTitle(/KingDesignCollectiveINC/);
    // Navigation links visible (KDCI shell is rendered).
    await expect(page.locator("role=navigation")).toBeVisible();
    // The KDCI root link is rendered on every subsidiary page.
    await expect(page.locator(`a[href="${KDCI_ROOT}"]`)).toBeVisible();
  });
});

test.describe("Subsidiary Navigation Audit", () => {
  // Loop each route; each fails independently so the output names the broken
  // route specifically. This matches the user's "pay not working" style:
  // a single failing URL surfaces the root cause instead of a single "500".
  for (const route of ROUTES) {
    test(`Route works ${route.tag} (${route.path})`, async ({ page }) => {
      await assertRouteState(route, page);
    });
  }
});

test.describe("Subsidiary Navigation Loop (regression)", () => {
  test("every subsidiary route returns the expected HTTP status", async ({ page }) => {
    for (const route of ROUTES) {
      await test.step(`check ${route.tag} ${route.path}`, async () => {
        const resp = await page.goto(route.path, { waitUntil: "domcontentloaded" });
        expect(resp?.status()).toBe(route.expectedStatus);
      });
    }
  });

  test("portfolio pages reference the KDCI root", async ({ page }) => {
    // Regression: a subsidiary that forked its own shell and lost the KDCI root
    // link will produce 0 root links.
    const rootLinks = await page.locator(`a[href="${KDCI_ROOT}"]`).all();
    expect(rootLinks.length).toBeGreaterThan(0);
  });
});
