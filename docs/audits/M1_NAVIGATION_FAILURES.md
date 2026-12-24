# M1 Navigation Failures — KDCI Milestone 1

Format per checklist: Issue ID / Division / Component / Route / Expected / Actual / Severity / Evidence / Resolution / Status.

## M1-001 — Dead gaming sub-route (Still Alive Arcade)
- Division: KDCI Gaming / Still Alive Arcade
- Component: `src/app/gaming/page.tsx` (GAMES array) → target route
- Route: `/gaming/still-alive-arcade`
- Expected: Still Alive Arcade destination opens
- Actual: Route does not exist. `next build` app-path manifest contains `/gaming/aura-champions` but NOT `/gaming/still-alive-arcade`. CTA → 404.
- Severity: P0 (blocks a gaming destination)
- Evidence: `.next/app-path-routes-manifest.json` has no `/gaming/still-alive-arcade`; `/gaming/still-alive-arcade` == False.
- Resolution: Created `/gaming/still-alive-arcade/page.tsx` (division landing that links into the full `/still-alive-arcade/` catalog). Route now present in build manifest and build succeeds.
- Status: Fixed (commit 5417932 on feature/kdci-m1-dashboard)

## M1-002 — No KDCI Gaming entry in primary navigation
- Division: KDCI Gaming
- Component: `src/components/Sidebar.tsx` (TOOL_PAGES + ventures), `src/data/dashboard.ts` (MODULES)
- Route: `/gaming/`
- Expected: Gaming division reachable from corporate dashboard/sidebar
- Actual: `/gaming/` is not in the sidebar (only Dashboard + 7 ventures) nor in root MODULES (7 flat + spatial). Only referenced in `src/data/nodeMetadata.ts` (canvas node).
- Severity: P1 (major destination unreachable from entry points)
- Evidence: grep for "gaming" in Sidebar/dashboard → only nodeMetadata.
- Resolution: Add `/gaming/` as a first-class nav entry (sidebar + dashboard MODULES + command registry).
- Status: Open

## M1-003 — No PTA Business Suite entry point
- Division: PTA Business Suite
- Component: `src/app/tma/page.tsx`, `src/components/tma/*`
- Route: `/tma/`
- Expected: PTA/healthcare product entry from corporate dashboard
- Actual: `/tma/` page + API exist, but no link from dashboard MODULES or sidebar.
- Severity: P1
- Evidence: grep "tma|pta" in page.tsx/Sidebar/dashboard → none.
- Resolution: Added `/gaming/` (KDCI Gaming) and `/tma/` (PTA Business Suite) to root dashboard MODULES (clickable cards) and sidebar TOOL_PAGES, with normalized active-state matching. Test updated to 9 modules + explicit entry assertions.
- Status: Fixed (commit 5417932 on feature/kdci-m1-dashboard)

## M1-003 — No PTA Business Suite entry point
- Division: PTA Business Suite
- Component: `src/app/tma/page.tsx`, `src/components/tma/*`
- Route: `/tma/`
- Expected: PTA/healthcare product entry from corporate dashboard
- Actual: `/tma/` page + API exist, but no link from dashboard MODULES or sidebar.
- Severity: P1
- Evidence: grep "tma|pta" in page.tsx/Sidebar/dashboard → none.
- Resolution: Added `/tma/` (PTA Business Suite) to dashboard MODULES and sidebar TOOL_PAGES.
- Status: Fixed (commit 5417932 on feature/kdci-m1-dashboard)

## M1-004 — Root homepage is travel-flavored, not corporate
- Division: Corporate
- Component: `src/app/page.tsx`, `src/data/dashboard.ts`
- Route: `/`
- Expected: KDCI parent-company homepage (corporate identity, subsidiary directory)
- Actual: "Welcome back, Innovator", WorldMap, country KPIs, searchModules over travel-ish modules. Brand "KingDesign OS". Not explicitly KDCI corporate; Vagary Index is the lead module.
- Severity: P1 (identity/corporate requirement)
- Evidence: page.tsx copy + dashboard MODULES lead with Vagary Index.
- Resolution: Rework root homepage copy/structure to corporate KDCI identity with a subsidiary directory (reuse MODULES/cards; adjust lead content). Do not rebuild from scratch.
- Status: Open

## M1-005 — Canonical /ventures/<id> pages are generic, not the subsidiary experience
- Division: all subsidiaries
- Component: `src/app/ventures/[slug]/page.tsx`
- Route: `/ventures/<id>`
- Expected: Each subsidiary's real experience
- Actual: Generic workspace (KPIs, actions list, route, all-subsidiaries list). The real experiences are on flat routes.
- Severity: P2 (content model ambiguity; not a broken link)
- Evidence: page.tsx renders GlassCard KPIs/actions/route only.
- Resolution: Decide the content model. M1 minimum: make `/ventures/<id>` either redirect to the experiential flat route or render the real experience. Document the choice.
- Status: Open

## M1-006 — No mobile navigation (hamburger/drawer)
- Division: Corporate / all
- Component: `src/components/Sidebar.tsx`, `src/styles/globals.css` (`@media (max-width:860px)`)
- Route: all
- Expected: Mobile nav opens/closes, remains interactive
- Actual: No toggle/drawer. At ≤860px the sidebar becomes `position:relative; height:auto` and stacks inline. No hamburger.
- Severity: P1 (acceptance criterion "Mobile navigation works")
- Evidence: grep hamburger/menu-toggle → none; CSS `.app-sidebar` media rule stacks inline.
- Resolution: Add a mobile nav toggle/drawer (or a mobile nav bar) with open/close; keep desktop sidebar unchanged.
- Status: Open

## M1-007 — Still Alive Arcade has three divergent routes
- Division: Still Alive Arcade / Gaming
- Component: `src/app/still-alive-arcade/page.tsx`, `src/app/gaming/page.tsx`, `src/app/ventures/[slug]/page.tsx`
- Routes: `/still-alive-arcade/`, `/gaming/still-alive-arcade` (missing), `/ventures/still-alive-arcade`
- Expected: One clear destination per subsidiary
- Actual: Flat exists (arcade catalog), canonical generic exists, gaming sub-route missing.
- Severity: P2 (clarity/duplication; resolved as part of M1-001)
- Evidence: route manifest + file listing.
- Resolution: Standardize: keep `/still-alive-arcade/` as the arcade experience, make `/gaming/still-alive-arcade` a real page (or repoint), and reconcile `/ventures/still-alive-arcade` per M1-005.
- Status: Open

## Automatic-failure checks (checklist §4)
- Redirects to Google search: none found (routeGuard rejects schemes; no internal redirect to google).
- Opens wrong subsidiary: not observed in audit (static).
- 404: `/gaming/still-alive-arcade` (M1-001).
- Blank page: not observed.
- Unintended external website: not observed.
- Points to missing asset: registry `/images/...` hero/banner are defined but unused (see M1_ASSET_INVENTORY).
- Works locally but fails after deploy: to be verified post-deploy (not yet deployed for M1).

## Repair backlog (P0/P1)
- P0: M1-001 (dead gaming link)
- P1: M1-002 (gaming entry), M1-003 (PTA entry), M1-004 (corporate identity), M1-006 (mobile nav)
- P2: M1-005 (canonical content model), M1-007 (route consolidation)
