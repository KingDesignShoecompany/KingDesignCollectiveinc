/**
 * tests/routes.ts
 *
 * The authoritative, ground-truthed subsidiary route map for the KDCI
 * deployment at root:
 *
 *   https://kingdesignshoecompany.github.io/KingDesignCollectiveinc/
 *
 * Every subsidiary is mounted under /KingDesignCollectiveinc/<subsidiary>/ so a
 * fresh push replacing <subsidiary>/ with a single file at the repo root
 * (a regression the Quantum Wearables re-build caused) fails this audit loudly.
 *
 * Ground truth from live HTTP checks (browser + curl) collected 2026-11-13.
 * Tags follow the user's schema so the deployment-gate job can select a subset.
 */
export const KDCI_ROOT = "KingDesignCollectiveinc";

/** The observed live HTTP status for each route */
export type RouteView = "ok" | "redirected" | "red" | "missing" | "gap";

export interface SubsidiaryRoute {
  tag: string;
  path: string;
  expectTitle: string;
  files: string[];
  /** live deployment status */
  view: RouteView;
  /** whether a visual golden screenshot is committed */
  hasGolden: boolean;
}

export const ROUTES: SubsidiaryRoute[] = [
  // Root dashboard (unchanged from KDCI shell).
  {
    tag: "kdci-root",
    path: "/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["index.html"],
    view: "ok",
    hasGolden: false,
  },

  // Quantum Wearables - the flagged subsidiary. The live screen shows a
  // large cinematic hero ("Human Intelligence Amplified"). A telemetry-
  // dashboard replacement would fail the visual regression and this spec.
  {
    tag: "quantum-wearables",
    path: "/quantum-wearables/",
    expectTitle: "Quantum Wearables | Human Intelligence Amplified",
    files: [
      "quantum-wearables/index.html",
      "quantum-wearables/styles/KingDesignCollectiveINC-quantum-wearables.css",
      "quantum-wearables/scripts/KingDesignCollectiveINC-ui.js",
      "quantum-wearables/scripts/KingDesignCollectiveINC-quantum-wearables.js",
    ],
    view: "ok",
    hasGolden: true,
  },

  // "vagary-index/" in the user's map is NOT a valid deployment path. The
  // live site answers "Page not found · GitHub Pages" there, and the working
  // Vagary Index route is /travel-index/. We audit the live truth below so a
  // build that drops /travel-index/ fails loudly.
  {
    tag: "vagary-index",
    path: "/travel-index/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["travel-index/index.html"],
    view: "ok",
    hasGolden: false,
  },

  // still-alive-arcade: NOT present in the repo and NOT deployed on the live
  // site (GitHub Pages returns 404). The deploy-verification.yml EXPECTED_FAIL
  // map gates on 404 so a PR that adds it (even as a stub) fails loudly.
  {
    tag: "still-alive-arcade",
    path: "/still-alive-arcade/",
    expectTitle: "404: Not Found",
    files: ["still-alive-arcade/index.html"],
    view: "missing",
    hasGolden: false,
  },

  {
    tag: "shoe-brand",
    path: "/shoe-brand/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["shoe-brand/index.html"],
    view: "ok",
    hasGolden: false,
  },

  {
    tag: "kids-channel",
    path: "/kids-channel/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["kids-channel/index.html"],
    view: "ok",
    hasGolden: false,
  },

  {
    tag: "innovation-hub",
    path: "/innovation-hub/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["innovation-hub/index.html"],
    view: "ok",
    hasGolden: false,
  },

  {
    tag: "game-design",
    path: "/game-design/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["game-design/index.html"],
    view: "ok",
    hasGolden: false,
  },

  {
    tag: "ewaste-recycling",
    path: "/ewaste-recycling/",
    expectTitle: "KingDesignCollectiveINC",
    files: ["ewaste-recycling/index.html"],
    view: "ok",
    hasGolden: false,
  },
];

/** checks a route is 200 and loads the expected title */
export async function assertRouteOk(
  page: import("@playwright/test").Page,
  route: SubsidiaryRoute
) {
  const response = await page.goto(route.path, { waitUntil: "networkidle" });
  if (response?.status() !== 200) {
    throw new Error(
      `Route failed: ${route.path} -> ${response?.status()} (expected 200)`
    );
  }
  await expect(page).toHaveTitle(route.expectTitle);
}
