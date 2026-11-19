/**
 * playwright.config.ts
 *
 * KDCI production regression + deployment gate (root: /KingDesignCollectiveinc).
 *
 * The site is a GitHub Pages *project site*: the repo KingDesignCollectiveinc
 * is served from the branch root, and the platform lives under the path
 *     https://kingdesignshoecompany.github.io/KingDesignCollectiveinc/
 *
 * baseURL keeps every page.goto() free of repeated full URLs and is the single
 * place to re-point when an environment changes.
 *
 * NOTE ON ENVIRONMENT CONTRACT
 * ===========================
 * This suite is the UI regression layer. It MUST run against a served
 * application (local preview, or a deployed env). It does NOT and should not
 * attempt to bypass GitHub Pages' CDN cache — that is a delivery-layer concern,
 * handled by `repository-integrity` (curl) in deploy-verification.yml.
 *
 * CI sets BASE_URL (see deploy-verification.yml `playwright-audit` job) so the
 * suite knows which environment to talk to. Locally `npm run preview` sets it
 * automatically via the preview script in package.json. The browser exercises
 * real DOM/content, never a stale CDN edge.
 */

import { defineConfig, devices } from "@playwright/test";

// Strip any trailing slashes so baseURL is always clean regardless of how CI
// or a local shell passes BASE_URL. Prevents the trailing-slash double-slash
// failure (BASE_URL + relative path => "//quantum-wearables/").
const RAW_BASE_URL = process.env.BASE_URL || "http://127.0.0.1:59107";
const NORMALIZED_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export default defineConfig({
  testDir: "./tests",

  // Fail a spec on the first caught error instead of silently skipping.
  forbidOnly: !!process.env.CI,

  use: {
    // Absolute base URL. Kept clean of trailing slashes by NORMALIZED_BASE_URL
    // (see the module-level normalization above) so no double-slash URLs are
    // ever produced. The browser then hits the live site or the local preview —
    // never a stale CDN edge.
    baseURL: NORMALIZED_BASE_URL,

    trace: "on-first-retry",
    // Only capture screenshots on failure so the golden tree stays clean and
    // the diff of a failing run is human-readable.
    screenshot: "only-on-failure",
    // Keep video/trace for failing runs so the ROOT CAUSE of a render
    // regression can be inspected instead of re-deriving it from a screenshot
    // diff.
    video: "retain-on-failure",
  },

  // Up to 3 concurrent suites. Each subsidiary loads the shared KDCI shell
  // plus its own module; there is no shared mutable state between specs.
  maxThreads: 3,

  // Retry each spec twice so a transient 5xx / CDN cache does not
  // false-positive.
  retries: 2,

  // Default timeout for all tests (quantum pages load heavy Three.js scenes).
  timeout: 60000,

  // Playwright's default expect timeout is 5000ms; the quantum-wearables page
  // renders a Three.js scene so raise it for the audio/visual specs.
  expect: {
    timeout: 60000,
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Visual-heavy ecosystem pages (Quantum Wearables, Vagary Index,
        // KDCI Gaming, Innovation Hub) may render WebGL content. Force the
        // Angle + SwiftShader software rasterizer so headless Chromium does
        // not hang waiting for a GPU that does not exist.
        launchOptions: {
          args: [
            "--use-gl=angle",
            "--use-angle=swiftshader",
          ],
        },
      },
    },
    {
      name: "mobile-safari",
      use: {
        ...devices["iPhone 14"],
      },
    },
  ],

  reporter: [
    ["html"],
    ["list"],
  ],
});
