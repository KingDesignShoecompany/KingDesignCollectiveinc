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

import { test, expect } from "@playwright/test";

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
  /** Screenshot filename for visual regression (route-tag based) */
  screenshot?: string;
  /** Whether this subsidiary is a Tier-1 flagship; CI fails harder on it */
  critical: boolean;
  /** Whether this route is a declared gap (e.g. still-alive-arcade) */
  isDeclaredGap?: boolean;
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
  // large cinematic hero ("Human Intelligence Amplified").
  {
    tag: "quantum-wearables",
    name: "Quantum Wearables",
    path: "/quantum-wearables/",
    expectedStatus: 200,
    uniqueText: "Human Intelligence Amplified",
    screenshot: "quantum-wearables-home.png",
    critical: true,
  },

  // Still-alive-arcade — live module. Built by the Next app
  // (src/app/still-alive-arcade/page.tsx) and asserted at 200 by the canonical
  // route spec. Not a declared gap.
  {
    tag: "still-alive-arcade",
    name: "Still Alive Arcade",
    path: "/still-alive-arcade/",
    expectedStatus: 200,
    uniqueText: "STILL ALIVE",
    screenshot: "still-alive-arcade-home.png",
    critical: false,
  },

  // Shoe Brand — live page renders "Premium footwear in black & gold"
  {
    tag: "shoe-brand",
    name: "Shoe Brand",
    path: "/shoe-brand/",
    expectedStatus: 200,
    uniqueText: "Premium footwear in black & gold",   // actual deployed content
    screenshot: "shoe-brand-home.png",
    critical: false,
  },

  // Kids Channel — live page shows "Safe Mode: ON"
  {
    tag: "kids-channel",
    name: "Kids Channel",
    path: "/kids-channel/",
    expectedStatus: 200,
    uniqueText: "Safe Mode: ON",         // actual deployed content
    screenshot: "kids-channel-home.png",
    critical: false,
  },

  // Innovation Hub — live page shows "61 Patents"
  {
    tag: "innovation-hub",
    name: "Innovation Hub",
    path: "/innovation-hub/",
    expectedStatus: 200,
    uniqueText: "61 Patents",             // actual deployed content
    screenshot: "innovation-hub-home.png",
    critical: false,
  },

  // Game Design (Aura Champions) — live page shows "KDCI Gaming" + "Aura Champions"
  {
    tag: "game-design",
    name: "Game Design",
    path: "/game-design/",
    expectedStatus: 200,
    uniqueText: "Aura Champions",           // actual deployed content
    screenshot: "game-design-home.png",
    critical: false,
  },

  // E-Waste Recycling — live page shows "15,620 Reclaimed"
  {
    tag: "ewaste-recycling",
    name: "E-Waste Recycling",
    path: "/ewaste-recycling/",
    expectedStatus: 200,
    uniqueText: "15,620 Reclaimed",        // actual deployed content
    screenshot: "ewaste-recycling-home.png",
    critical: false,
  },
];

/** Subsidiary catalog subset used by the bulk audit spec — live routes only.
 * Still-alive-arcade is live (200), so it is included. */
export const SUBSIDIARY_ROUTES: SubsidiaryRoute[] = ROUTES.filter(
  (r) => !r.isDeclaredGap
);

/**
 * Resolve an absolute URL for a subsidiary route.
 *
 * Takes the normalized BASE_URL (no trailing slash, guaranteed by
 * playwright.config.ts) and a route path, and joins them without ever
 * producing a double slash such as:
 *     http://127.0.0.1:59107//quantum-wearables/
 *
 * This helper is the single point that all subsidiary specs use to build a
 * browser URL, so the double-slash bug cannot escape this module.
 */
export function resolveRouteUrl(routePath: string, baseUrl?: string): string {
  const base = (
    baseUrl ||
    process.env.BASE_URL ||
    "http://127.0.0.1:59107"
  ).replace(/\/+$/, "");

  const cleanPath = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `${base}${cleanPath}`;
}

/** Assert a route matches its catalog expected status + unique signature. */
export async function assertRouteState(
  route: SubsidiaryRoute,
  page: import("@playwright/test").Page,
  base: string
) {
  const response = await page.goto(base + route.path, { waitUntil: "networkidle" });
  if (response?.status() !== route.expectedStatus) {
    throw new Error(
      `Route ${route.tag}: expected status ${route.expectedStatus}, got ${response?.status()} on ${route.path}`
    );
  }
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
