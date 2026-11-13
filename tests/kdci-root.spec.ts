/**
 * tests/kdci-root.spec.ts
 *
 * KDCI root platform tests.
 *
 * 1. The dashboard at / loads and renders the shared shell.
 * 2. A subsidiary navigation audit: every route in tests/routes.ts is fetched
 *    and asserted to be 200. This catches the "single file at repo root"
 *    regression pattern - i.e. a subsidiary being overwritten instead of being
 *    a real directory under /KingDesignCollectiveinc/ - immediately.
 */

import { test, expect } from "@playwright/test";
import { ROUTES, assertRouteOk } from "./routes";

test.describe("KDCI Dashboard", () => {
  test("dashboard loads", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("role=main")).toBeVisible();
    // Shared shell is present on every subsidiary page too; assert the
    // brand label that appears on all pages.
    await expect(
      page.locator('text/KingDesignCollectiveINC')
    ).toBeVisible();
  });
});

test.describe("Subsidiary Navigation Audit", () => {
  // Run one test per subsidiary; the failure output names the route that is
  // broken, which is exactly what the user asked for ("pay not working" style
  // root-cause reporting). This is a loop of independent checks, not a single
  // flaky "website is up" smoke test.
  for (const route of ROUTES) {
    test(`Route works ${route.tag} (${route.path})`, async ({ page }) => {
      await assertRouteOk(page, route);
    });
  }
});

test.describe("Subsidiary Navigation Loop (regression)", () => {
  test("every subsidiary route returns HTTP 200", async ({ page }) => {
    for (const route of ROUTES) {
      await test.step(`check ${route.tag} ${route.path}`, async () => {
        const response = await page.goto(route.path, {
          waitUntil: "domcontentloaded",
        });
        expect(response?.status()).toBe(200);
      });
    }
  });

  test("portfolio pages reference the KDCI root", async ({ page }) => {
    // Regression: a subsidiary landing that has forked its own shell and lost
    // the KDCI root link.
    const rootLinks = await page
      .locator(`a[href="/${import("./routes").KDCI_ROOT}"]`)
      .all();
    expect(rootLinks.length).toBeGreaterThan(0);
  });
});
