/**
 * tests/subsidiary-routes.spec.ts
 *
 * KDCI Subsidiary Bulk Route Audit. The canonical bulk-audit spec: it walks the
 * whole subsidiary catalog declared in tests/routes.ts and, per live route,
 * asserts the HTTP status + the unique content anchor the deployer shipped.
 *
 * URL generation is centralized in tests/routes.ts (resolveRouteUrl) — there is
 * no other place URLs are built, so the double-slash bug that hit the Quantum
 * Wearables build cannot recur here. Base prefixes (e.g. /KingDesignCollectiveinc)
 * are folded into BASE_URL at config load time, not by string-concatenating
 * BASE_URL + route.path anywhere.
 *
 * All subsidiary specs (quantum-wearables, vagary-index, shoe-brand,
 * kids-channel, innovation-hub, game-design, ewaste-recycling) use the same
 * catalog-driven loop in this file; they re-assert production content.
 *
 * This spec is the UI regression layer's "real" audit when run standalone:
 *   BASE_URL="http://127.0.0.1:59107" npx playwright test
 *     --config playwright.config.ts --project=chromium --workers=1 --reporter=list
 */

import { test, expect } from "@playwright/test";
import {
  SUBSIDIARY_ROUTES,
  resolveRouteUrl,
} from "./routes";

// Canonical subsidiary catalog — production content anchors only, no
// hardcoded URLs. Every subsidiary spec imports SUBSIDIARY_ROUTES here so the
// same ground truth drives every subsidiary spec, across the whole suite.
const LIVE_ROUTES = SUBSIDIARY_ROUTES.filter((r) => !r.isDeclaredGap).map(
  (route) => ({
    ...route,
    // targetUrl is computed once here; no route spec may concatenate
    // BASE_URL + route.path. resolveRouteUrl is the only URL builder.
    targetUrl: resolveRouteUrl(route.path),
  })
);

// Default timeout for every test in this suite (15s). The ecosystem pages -
// Quantum Wearables, Vagary Index, KDCI Gaming, Innovation Hub - carry visual
// rendering (canvas/WebGL) that can hang during synchronous layout; a hard
// default prevents route audits sitting forever on a non-response.
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(15000);
});

test.describe("KDCI Subsidiary Bulk Route Audit", () => {
  for (const route of LIVE_ROUTES) {
    test(
      `${route.tag} (${route.path}) renders live content`,
      async ({ page }) => {
        const response = await page.goto(
          route.targetUrl,
          { waitUntil: "domcontentloaded" }
        );

        expect(response?.status()).toBe(route.expectedStatus);

        await expect(
          page.getByText(route.uniqueText, { exact: false }).first()
        ).toBeVisible();
      }
    );
  }
});
