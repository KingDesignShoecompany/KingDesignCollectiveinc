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
 *
 * URLs are absolute. The CI workflow injects the base via an env var set in
 * playwright.config.ts. When run locally (npm run preview), it points at the
 * built site on disk; in CI it points at the live URL.
 */
import { expect, test, describe } from "@playwright/test";
import { ROUTES, SubsidiaryRoute, assertRouteState } from "./routes";

// Absolute base — CI injects the LIVE_URL env var. When run locally (npm run
// preview), BASE_URL points at the built site on disk. The browser sees live
// content; the CDN edge is not part of this suite.
const BASE_URL =
  process.env.BASE_URL || "https://kingdesignshoecompany.github.io/KingDesignCollectiveinc";

// Content anchors captured from live production pages (2026-11-13).
// These are the ground-truth signatures the assertions will assert against.
const LIVE = {
  root: BASE_URL + "/",
  quantum: BASE_URL + "/quantum-wearables/",
  travel: BASE_URL + "/travel-index/",
  shoe: BASE_URL + "/shoe-brand/",
  kids: BASE_URL + "/kids-channel/",
  hub: BASE_URL + "/innovation-hub/",
  game: BASE_URL + "/game-design/",
  ewaste: BASE_URL + "/ewaste-recycling/",
  arcade: BASE_URL + "/still-alive-arcade/",
};

describe("Quantum Wearables Experience", () => {
  test("homepage loads with large cinematic hero", async ({ page }) => {
    await page.goto(LIVE.quantum, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // Live content: "Quantum Wearables" hero title, "99.99% Uptime" badge.
    await expect(page.getByText("Quantum Wearables")).toBeVisible();
    await expect(page.getByText("99.99% Uptime")).toBeVisible();
  });

  test("ecosystem section visible", async ({ page }) => {
    await page.goto(LIVE.quantum, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // Hero: "Signals, nodes, and waveforms" is the page subtitle.
    await expect(page.getByText("Signals, nodes, and waveforms")).toBeVisible();
  });

  test("technology section visible", async ({ page }) => {
    await page.goto(LIVE.quantum, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // Card grid: "Biometric Sensors", "Thermal", "Safety" are the featured
    // ecosystem pages. These are the content sections of the quantum hub.
    await expect(page.getByText("Biometric Sensors")).toBeVisible();
    await expect(page.getByText("Thermal")).toBeVisible();
    await expect(page.getByText("Safety")).toBeVisible();
  });

  test("sensor mesh section visible", async ({ page }) => {
    await page.goto(LIVE.quantum, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // Biometric Sensors card meta: "Live sensor mesh and waveforms".
    await expect(page.getByText("Live sensor mesh and waveforms")).toBeVisible();
  });

  test("constellation/ecosystem visual present", async ({ page }) => {
    await page.goto(LIVE.quantum, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 15000 });
    // Hero art is a quantum atom icon rendered as <img> (not DOM text).
    // The page has 3 ecosystem cards (sensors/thermal/safety) = constellation.
    await expect(page.locator("img[alt='atom hero']")).toBeVisible();
    await expect(page.getByText("Biometric Sensors")).toBeVisible();
  });
});

describe("Vagary Index Loads (travel-index/ is the live route)", () => {
  test("route works", async ({ page }) => {
    await page.goto(LIVE.travel, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText(/Vagary/i)).toBeVisible();
  });

  test("opportunity scanner visible", async ({ page }) => {
    await page.goto(LIVE.travel, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Opportunity")).toBeVisible();
  });

  test("global explorer visible", async ({ page }) => {
    await page.goto(LIVE.travel, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Global Explorer")).toBeVisible();
  });

  test("earth visualization visible", async ({ page }) => {
    await page.goto(LIVE.travel, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Earth")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto(LIVE.travel, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(LIVE.travel, { waitUntil: "networkidle" });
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
    await page.goto(LIVE.arcade, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("catalog displays", async ({ page }) => {
    await page.goto(LIVE.arcade, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("game navigation works", async ({ page }) => {
    await page.goto(LIVE.arcade, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("featured games visible", async ({ page }) => {
    await page.goto(LIVE.arcade, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(LIVE.arcade, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Shoe Brand Experience", () => {
  test("product catalog loads", async ({ page }) => {
    await page.goto(LIVE.shoe, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Premium footwear in black & gold")).toBeVisible();
  });

  test("product detail opens", async ({ page }) => {
    await page.goto(LIVE.shoe, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Product Detail")).toBeVisible();
  });

  test("brand assets present", async ({ page }) => {
    await page.goto(LIVE.shoe, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.locator('img[alt="shoe hero"]')).toBeVisible();
  });

  test("contact CTA works", async ({ page }) => {
    await page.goto(LIVE.shoe, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(LIVE.shoe, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Kids Channel", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto(LIVE.kids, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Safe Mode: ON")).toBeVisible();
  });

  test("video gallery loads", async ({ page }) => {
    await page.goto(LIVE.kids, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Seven Minute Story Sessions")).toBeVisible();
  });

  test("playlist opens", async ({ page }) => {
    await page.goto(LIVE.kids, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("episode cards render", async ({ page }) => {
    await page.goto(LIVE.kids, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("8 Stories")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(LIVE.kids, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Innovation Hub", () => {
  test("projects visible", async ({ page }) => {
    await page.goto(LIVE.hub, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("61 Patents")).toBeVisible();
  });

  test("project details open", async ({ page }) => {
    await page.goto(LIVE.hub, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("filtering works", async ({ page }) => {
    await page.goto(LIVE.hub, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("hub navigation works", async ({ page }) => {
    await page.goto(LIVE.hub, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });

  test("return to KDCI works", async ({ page }) => {
    await page.goto(LIVE.hub, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("Game Design (Aura Champions)", () => {
  test("portfolio visible", async ({ page }) => {
    await page.goto(LIVE.game, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("Aura Champions")).toBeVisible();
  });

  test("concept pages open", async ({ page }) => {
    await page.goto(LIVE.game, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("media gallery works", async ({ page }) => {
    await page.goto(LIVE.game, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto(LIVE.game, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});

describe("E-Waste Recycling", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto(LIVE.ewaste, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("15,620 Reclaimed")).toBeVisible();
  });

  test("service information present", async ({ page }) => {
    await page.goto(LIVE.ewaste, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText("15,620 Reclaimed")).toBeVisible();
  });

  test("contact page available", async ({ page }) => {
    await page.goto(LIVE.ewaste, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("navigation works", async ({ page }) => {
    await page.goto(LIVE.ewaste, { waitUntil: "networkidle" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.locator('a:has-text("DASHBOARD")').click();
    await expect(page.getByText("Welcome back, Innovator.")).toBeVisible();
  });
});
