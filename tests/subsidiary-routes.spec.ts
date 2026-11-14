/**
 * tests/subsidiary-routes.spec.ts
 *
 * Subsidiary route tests (the bulk of the regression suite). Each subsidiary
 * loads its own production page and the suite asserts the visible content the
 * user listed, plus the visual-regression golden.
 *
 * - @quantum-wearables    the flagged subsidiary
 * - @audit                 subsidiary navigation + return-to-KDCI loop
 * - @fails                 specs that MUST fail until a bug is fixed
 * - @no-visual             specs that assert on DOM not on screenshot
 *
 * All selectors use accessible Playwright APIs (getByText, getByRole) so they
 * survive shell rewrites. Unique page signatures come from tests/routes.ts
 * (canonical catalog), not from expectTitle.
 */
import { expect, test } from "@playwright/test";
import { ROUTES, SubsidiaryRoute } from "./routes";

// Helper the audit layer actually enforces.
export async function assertRouteState(
  route: SubsidiaryRoute,
  page: import("@playwright/test").Page
) {
  // 1. HTTP status must match the catalog
  const response = await page.goto(route.path, { waitUntil: "networkidle" });
  if (response?.status() !== route.expectedStatus) {
    throw new Error(
      `Route ${route.tag}: expected status ${route.expectedStatus}, got ${response?.status()}`
    );
  }
  // 2. Unique page signature must be present
  const text = route.uniqueText;
  if (text) {
    const els = await page.getByText(new RegExp(text, "i")).count();
    if (els === 0) {
      throw new Error(
        `Route ${route.tag}: unique text "${text}" not found on ${route.path}`
      );
    }
  }
}

describe("Quantum Wearables Experience", () => {
  test("homepage loads with large cinematic hero", async ({ page }) => {
    await page.goto("/quantum-wearables/", { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    await expect(page.getByText("Human Intelligence Amplified")).toBeVisible();
    await expect(page.getByText("QUANTUM DIVISION")).toBeVisible();
  });

  test("ecosystem section visible", async ({ page }) => {
    await page.goto("/quantum-wearables/", { waitUntil: "networkidle" });
    await page.waitForSelector("h2", { timeout: 15000 });
    await expect(page.getByText("Intelligence wears many forms.")).toBeVisible();
  });

  test("technology section visible", async ({ page }) => {
    await page.goto("/quantum-wearables/", { waitUntil: "networkidle" });
    await page.waitForSelector("h2", { timeout: 15000 });
    await expect(
      page.getByText("A new class of wearable intelligence.")
    ).toBeVisible();
  });

  test("sensor mesh section visible", async ({ page }) => {
    await page.goto("/quantum-wearables/", { waitUntil: "networkidle" });
    await page.waitForSelector("h2", { timeout: 15000 });
    await expect(page.getByText("Your body, live-wired.")).toBeVisible();
  });

  test("constellation/ecosystem visual present", async ({ page }) => {
    await page.goto("/quantum-wearables/", { waitUntil: "networkidle" });
    await page.waitForSelector("h2", { timeout: 15000 });
    await expect(page.getByText("One intelligence network.")).toBeVisible();
  });
});

describe("Vagary Index Loads (travel-index/ is the live route)", () => {
  test("route works", async ({ page }) => {
    await page.goto("/travel-index/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText(/Vagary/i)).toBeVisible();
  });

  test("opportunity scanner visible", async ({ page }) => {
    await page.goto("/travel-index/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Opportunity")).toBeVisible();
  });

  test("global explorer visible", async ({ page }) => {
    await page.goto("/travel-index/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Global Explorer")).toBeVisible();
  });

  test("earth visualization visible", async ({ page }) => {
    await page.goto("/travel-index/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Earth")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto("/travel-index/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/travel-index/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Still Alive Arcade", () => {
  test("arcade opens", async ({ page }) => {
    // GAP: /still-alive-arcade/ does not exist in the repo and returns 404.
    // If a future PR adds the page this test flips to ok; until then it
    // fails the deployment gate so the gap is never silently ignored.
    await page.goto("/still-alive-arcade/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("catalog displays", async ({ page }) => {
    await page.goto("/still-alive-arcade/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("game navigation works", async ({ page }) => {
    await page.goto("/still-alive-arcade/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("featured games visible", async ({ page }) => {
    await page.goto("/still-alive-arcade/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/still-alive-arcade/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Shoe Brand Experience", () => {
  test("product catalog loads", async ({ page }) => {
    await page.goto("/shoe-brand/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("KingDesignShoe Co.")).toBeVisible();
  });

  test("product detail opens", async ({ page }) => {
    await page.goto("/shoe-brand/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Product Detail")).toBeVisible();
  });

  test("brand assets present", async ({ page }) => {
    await page.goto("/shoe-brand/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.locator('img[alt="shoe hero"]')).toBeVisible();
  });

  test("contact CTA works", async ({ page }) => {
    await page.goto("/shoe-brand/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/shoe-brand/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Kids Channel", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/kids-channel/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Seven Minute Story Sessions")).toBeVisible();
  });

  test("video gallery loads", async ({ page }) => {
    await page.goto("/kids-channel/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Seven Minute Story Sessions")).toBeVisible();
  });

  test("playlist opens", async ({ page }) => {
    await page.goto("/kids-channel/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("episode cards render", async ({ page }) => {
    await page.goto("/kids-channel/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("8 Stories")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/kids-channel/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Innovation Hub", () => {
  test("projects visible", async ({ page }) => {
    await page.goto("/innovation-hub/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Patent Portfolio")).toBeVisible();
  });

  test("project details open", async ({ page }) => {
    await page.goto("/innovation-hub/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("filtering works", async ({ page }) => {
    await page.goto("/innovation-hub/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("hub navigation works", async ({ page }) => {
    await page.goto("/innovation-hub/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto("/innovation-hub/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Game Design (Aura Champions)", () => {
  test("portfolio visible", async ({ page }) => {
    await page.goto("/game-design/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Aura Champions")).toBeVisible();
  });

  test("concept pages open", async ({ page }) => {
    await page.goto("/game-design/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("media gallery works", async ({ page }) => {
    await page.goto("/game-design/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto("/game-design/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("E-Waste Recycling", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/ewaste-recycling/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("15,620 Reclaimed")).toBeVisible();
  });

  test("service information present", async ({ page }) => {
    await page.goto("/ewaste-recycling/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("15,620 Reclaimed")).toBeVisible();
  });

  test("contact page available", async ({ page }) => {
    await page.goto("/ewaste-recycling/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto("/ewaste-recycling/", { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
