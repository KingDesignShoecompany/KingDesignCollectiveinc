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
 * ============================
 * This suite is the UI regression layer. It MUST run against a served
 * application (local preview, or a deployed env). It does NOT and should not
 * attempt to bypass GitHub Pages' CDN cache — that is a delivery-layer concern,
 * handled by `repository-integrity` (curl) in deploy-verification.yml.
 *
 * CI sets BASE_URL (see deploy-verification.yml `playwright-audit` job) so the
 * suite knows which environment to talk to. Locally `npm run preview` sets it
 * automatically via the preview script in package.json.
 */
import { defineConfig } from "@playwright/test";

export default defineConfig({
  // Absolute base URL injected by the CI workflow (playwright-audit job). When
  // run locally, npm run preview sets BASE_URL automatically via the preview
  // script in package.json. The browser then hits the live site or the local
  // preview — never a stale CDN edge.
  baseURL:
    process.env.BASE_URL ||
    "https://kingdesignshoecompany.github.io/KingDesignCollectiveinc",

  testDir: "tests",

  // Fail a spec on the first caught error instead of silently skipping.
  forbidOnly: !!process.env.CI,

  use: {
    // Only capture screenshots on failure so the golden tree stays clean and the
    // diff of a failing run is human-readable.
    screenshot: "only-on-failure",
    // Keep video/trace for failing runs so the ROOT CAUSE of a render regression
    // can be inspected instead of re-deriving it from a screenshot diff.
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },

  // Up to 3 concurrent suites. Each subsidiary loads the shared KDCI shell plus
  // its own module; there is no shared mutable state between specs.
  maxThreads: 3,

  // Retry each spec twice so a transient 5xx / CDN cache does not false-positive.
  retries: 2,

  // Default timeout for all tests (quantum pages load heavy Three.js scenes).
  timeout: 60000,

  // Playwright's default expect timeout is 5000ms; the quantum-wearables page
  // renders a Three.js scene so raise it for the audio/visual specs.
  expect: {
    timeout: 60000,
  },

  reporter: [
    ["html"],
    ["list"],
  ],

  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
});
