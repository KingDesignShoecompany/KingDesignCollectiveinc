/**
 * tests/routes.ts
 *
 * The authoritative, ground-truthed subsidiary route catalog for the KDCI
 * deployment at root:
 *
 *   https://kingdesignshoecompany.github.io/KingDesignCollectiveinc/
 *
 * Every subsidiary is mounted under /KingDesignCollectiveinc/<subsidiary>/
 * so a fresh push replacing <subsidiary>/ with a single file at the repo root
 * (a regression the Quantum Wearables re-build caused) fails this audit loudly.
 *
 * This file is the CANON. It declares what SHOULD exist and the unique
 * identifying content on each page. Anything that changes here is a design
 * decision, not a deployment observation.
 *
 * Ground truth from live HTTP checks (browser + curl) collected 2026-11-13.
 * Tags follow the user's schema so the deployment-gate job can select a subset.
 */

export const KDCI_ROOT = "KingDesignCollectiveinc";

/** Canonical route definition: what ought to exist, with its unique signature. */
export interface SubsidiaryRoute {
  tag: string;
  /** Human-readable name shown in reports */
  name: string;
  path: string;
  /** The HTTP status this route must answer with */
  expectedStatus: number;
  /** Unique on-page content that proves the right page rendered (not a title) */
  uniqueText: string;
  /** Screenshot filename for visual regression (route-tag based, not test title) */
  screenshot?: string;
  /** Whether this subsidiary is a Tier-1 flagship; CI fails harder on it */
  critical: boolean;
}

/** Tier classification for CI severity routing (see deploy-verification.yml). */
export enum Tier {
  // Tier 1 — flagship ecosystems; a 404 here fails the whole build
  Tier1 = "tier1",
  // Tier 2 — business-facing subsidiaries
  Tier2 = "tier2",
  // Tier 3 — experimental / community
  Tier3 = "tier3",
}

export const ROUTES: SubsidiaryRoute[] = [
  // Root dashboard (unchanged from KDCI shell).
  {
    tag: "kdci-root",
    name: "KDCI Root",
    path: "/",
    expectedStatus: 200,
    uniqueText: "KingDesignCollectiveINC",
    screenshot: "kdci-root-home.png",
    critical: true,
  },

  // Vagary Index (the real live route; /vagary-index/ is a 404 on GitHub Pages).
  {
    tag: "travel-index",
    name: "Vagary Index",
    path: "/travel-index/",
    expectedStatus: 200,
    uniqueText: "VAGARY INDEX",
    screenshot: "travel-index-home.png",
    critical: true,
  },

  // Quantum Wearables — the flagged subsidiary. The live screen shows a
  // large cinematic hero ("Human Intelligence Amplified"). A telemetry-
  // dashboard replacement would fail the visual regression and this spec.
  {
    tag: "quantum-wearables",
    name: "Quantum Wearables",
    path: "/quantum-wearables/",
    expectedStatus: 200,
    uniqueText: "Human Intelligence Amplified",
    screenshot: "quantum-wearables-home.png",
    critical: true,
  },

  // Still-alive-arcade — intentionally absent. Declared as a gap so the
  // deploy gate can recognise a "missing" route instead of a broken one.
  {
    tag: "still-alive-arcade",
    name: "Still Alive Arcade",
    path: "/still-alive-arcade/",
    expectedStatus: 404,
    uniqueText: "STILL ALIVE",
    screenshot: "still-alive-arcade-home.png",
    critical: false,
  },

  // Shoe Brand
  {
    tag: "shoe-brand",
    name: "Shoe Brand",
    path: "/shoe-brand/",
    expectedStatus: 200,
    uniqueText: "KingDesignShoe Co.",
    screenshot: "shoe-brand-home.png",
    critical: false,
  },

  // Kids Channel
  {
    tag: "kids-channel",
    name: "Kids Channel",
    path: "/kids-channel/",
    expectedStatus: 200,
    uniqueText: "Seven Minute Story Sessions",
    screenshot: "kids-channel-home.png",
    critical: false,
  },

  // Innovation Hub
  {
    tag: "innovation-hub",
    name: "Innovation Hub",
    path: "/innovation-hub/",
    expectedStatus: 200,
    uniqueText: "Patent Portfolio",
    screenshot: "innovation-hub-home.png",
    critical: false,
  },

  // Game Design (Aura Champions)
  {
    tag: "game-design",
    name: "Game Design",
    path: "/game-design/",
    expectedStatus: 200,
    uniqueText: "Aura Champions",
    screenshot: "game-design-home.png",
    critical: false,
  },

  // E-Waste Recycling
  {
    tag: "ewaste-recycling",
    name: "E-Waste Recycling",
    path: "/ewaste-recycling/",
    expectedStatus: 200,
    uniqueText: "15,620 Reclaimed",
    screenshot: "ewaste-recycling-home.png",
    critical: false,
  },
];
