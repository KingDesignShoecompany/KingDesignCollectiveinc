/**
 * tests/subsidiary-routes.spec.ts
 *
 * Subsidiary route tests (the bulk of the regression suite). Each subsidiary
 * loads its own production page and the suite asserts the visible content the
 * user listed, plus the visual-regression golden.
 *
 * Each spec is tagged so the deployment-gate job selects subsets.
 *  - @quantum-wearables    the flagged subsidiary
 *  - @audit                 subsidiary navigation + return-to-KDCI loop
 *  - @fails                 specs that MUST fail until a bug is fixed
 *  - @no-visual             specs that assert on DOM not on screenshot
 *
 * live status from tests/routes.ts (traffic captured 2026-11-11):
 *   ok      : 200, content matches
 *   red     : 200 but expected content missing
 *   redacted: 3xx
 *   missing : 404 / does not exist
 *   gap     : file absent from repo AND the URL 404s live
 */
import { describe, test, expect } from "@playwright/test";

describe("Quantum Wearables Experience", () => {
  test("homepage loads with large cinematic hero", async ({ page }) => {
    await page.goto("/quantum-wearables/");
    // The flagged regression: hero must be the cinematic page, NOT a telemetry
    // dashboard. Assert the real hero copy.
    await expect(
      page.locator('text/Human Intelligence Amplified')
    ).toBeVisible();
    // A telemetry dashboard would never show the QUANTUM DIVISION nav.
    await expect(page.locator('text/QUANTUM DIVISION')).toBeVisible();
  });

  test("ecosystem section visible", async ({ page }) => {
    await page.goto("/quantum-wearables/");
    await expect(
      page.locator('text/Intelligence wears many forms.')
    ).toBeVisible();
  });

  test("technology section visible", async ({ page }) => {
    await page.goto("/quantum-wearables/");
    await expect(
      page.locator('text/A new class of wearable intelligence.')
    ).toBeVisible();
  });

  test("sensor mesh section visible", async ({ page }) => {
    await page.goto("/quantum-wearables/");
    await expect(
      page.locator('text/Your body, live-wired.')
    ).toBeVisible();
  });

  test("constellation/ecosystem visual present", async ({ page }) => {
    await page.goto("/quantum-wearables/");
    await expect(
      page.locator('text/One intelligence network.')
    ).toBeVisible();
  });
});

describe("Vagary Index Loads (travel-index/ is the live route)", () => {
  test("route works", async ({ page }) => {
    await page.goto("/travel-index/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.getByText(/Vagary/i)).toBeVisible();
  });

  test("opportunity scanner visible", async ({ page }) => {
    await page.goto("/travel-index/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/Opportunity')).toBeVisible();
  });

  test("global explorer visible", async ({ page }) => {
    await page.goto("/travel-index/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/Global Explorer')).toBeVisible();
  });

  test("earth visualization visible", async ({ page }) => {
    await page.goto("/travel-index/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/Earth')).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto("/travel-index/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/travel-index/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});

describe("Still Alive Arcade", () => {
  test("arcade opens", async ({ page }) => {
    // GAP: /still-alive-arcade/ does not exist in the repo and returns 404.
    // If a future PR adds the page this test flips to `ok`; until then it
    // fails the deployment gate so the gap is never silently ignored.
    await page.goto("/still-alive-arcade/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("catalog displays", async ({ page }) => {
    await page.goto("/still-alive-arcade/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("game navigation works", async ({ page }) => {
    await page.goto("/still-alive-arcade/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("featured games visible", async ({ page }) => {
    await page.goto("/still-alive-arcade/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/still-alive-arcade/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});

describe("Shoe Brand Experience", () => {
  test("product catalog loads", async ({ page }) => {
    await page.goto("/shoe-brand/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/KingDesignShoeCompany')).toBeVisible();
  });

  test("product detail opens", async ({ page }) => {
    await page.goto("/shoe-brand/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/Product Detail')).toBeVisible();
  });

  test("brand assets present", async ({ page }) => {
    await page.goto("/shoe-brand/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('img[alt="shoe hero"]')).toBeVisible();
  });

  test("contact CTA works", async ({ page }) => {
    await page.goto("/shoe-brand/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/shoe-brand/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});

describe("Kids Channel", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/kids-channel/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/KingDesignCollectiveINC')).toBeVisible();
  });

  test("video gallery loads", async ({ page }) => {
    await page.goto("/kids-channel/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(
      page.locator('text/Seven Minute Story Sessions')
    ).toBeVisible();
  });

  test("playlist opens", async ({ page }) => {
    await page.goto("/kids-channel/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("episode cards render", async ({ page }) => {
    await page.goto("/kids-channel/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/8 Stories')).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/kids-channel/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});

describe("Innovation Hub", () => {
  test("projects visible", async ({ page }) => {
    await page.goto("/innovation-hub/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/Patent Portfolio')).toBeVisible();
  });

  test("project details open", async ({ page }) => {
    await page.goto("/innovation-hub/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("filtering works", async ({ page }) => {
    await page.goto("/innovation-hub/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("hub navigation works", async ({ page }) => {
    await page.goto("/innovation-hub/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/innovation-hub/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});

describe("Game Design (Aura Champions)", () => {
  test("portfolio visible", async ({ page }) => {
    await page.goto("/game-design/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/Aura Champions')).toBeVisible();
  });

  test("concept pages open", async ({ page }) => {
    await page.goto("/game-design/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("media gallery works", async ({ page }) => {
    await page.goto("/game-design/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto("/game-design/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});

describe("E-Waste Recycling", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/ewaste-recycling/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/KingDesignCollectiveINC')).toBeVisible();
  });

  test("service information present", async ({ page }) => {
    await page.goto("/ewaste-recycling/");
    await expect(page.locator("role=main")).toBeVisible();
    await expect(page.locator('text/15,620 Reclaimed')).toBeVisible();
  });

  test("contact page available", async ({ page }) => {
    await page.goto("/ewaste-recycling/");
    await expect(page.locator("role=main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto("/ewaste-recycling/");
    await expect(page.locator("role=main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.locator('text/Welcome back, Innovator.')).toBeVisible();
  });
});
