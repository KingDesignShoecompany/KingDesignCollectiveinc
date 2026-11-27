import { test, expect } from "@playwright/test";

// Canonical KDCI subsidiary routes — absolute paths (no baseURL prefix).
const LIVE_ROUTES = [
  { path: "/",                 label: "Dashboard" },
  { path: "/still-alive-arcade/", label: "STILL ALIVE ARCADE" },
  { path: "/travel-index/",    label: "VAGARY INDEX" },
  { path: "/quantum-wearables/", label: "QUANTUM MODE" },
  { path: "/shoe-brand/",      label: "KINGDESIGNSHOECOMPANY" },
  { path: "/gaming/",          label: "KDCI GAMING" },
  { path: "/kids-channel/",    label: "SEVEN MINUTE STORY SESSIONS" },
  { path: "/innovation-hub/",  label: "KING DESIGN COLLECTIVE BRIHEIGHT BOX" },
  { path: "/ewaste-recycling/", label: "KINGDESIGN E-COLLECTIVE" },
];

// /still-alive-arcade/ is a live prerendered module: every route must return 200
// with the shared shell present and no console errors.
for (const route of LIVE_ROUTES) {
  test(`${route.path} -> ${route.label} renders cleanly (200 + shell, no console errors)`, async ({ page }) => {
    const response = await page.goto(route.path);
    expect(response?.status()).toBe(200);
    // Shell must be present and rendered (single SPA shell across all routes).
    await expect(page.locator("main")).toBeVisible();
    // No uncaught console errors on page load.
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    await page.waitForTimeout(1200);
    expect(consoleErrors).toEqual([]);
  });
}
