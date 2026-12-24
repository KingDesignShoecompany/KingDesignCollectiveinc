# M1 Repair Backlog — KDCI Milestone 1

Baseline `rc1` @ `4a4a37e`. Branch `feature/kdci-m1-dashboard`. Ordered by severity. No P0/P1 repair started yet.

## Priority definitions
- P0: blocks navigation / prevents a major destination loading.
- P1: broken assets, incorrect branding, unusable controls, significant mobile defects.
- P2: minor visual inconsistencies, nonblocking refinements.

## P0
- M1-001: `/gaming/still-alive-arcade` dead link. **DONE** — created `/gaming/still-alive-arcade/page.tsx` (commit 5417932). Route builds and is in the manifest.

## P1
- M1-002: Add `/gaming/` as first-class nav entry (sidebar + root MODULES + command registry). **DONE** for sidebar + MODULES (commit 5417932). Command-palette nav entry not added (palette is canvas-scoped; out of M1 scope).
- M1-003: Add PTA Business Suite entry point → `/tma/` (dashboard MODULES + sidebar). **DONE** (commit 5417932).
- M1-004: Rework root homepage to KDCI corporate identity with subsidiary directory (reuse MODULES/cards; don't rebuild). **Open.**
- M1-006: Add mobile navigation (toggle/drawer) with open/close; keep desktop sidebar unchanged. **Open.**

## P2
- M1-005: Reconcile `/ventures/<id>` generic content with experiential flat routes (decide model; minimum = redirect or render real experience).
- M1-007: Consolidate Still Alive Arcade routes (flat / still-alive-arcade, gaming sub, canonical /ventures).
- M1-A01: Reconcile registry heroImage/bannerImage (/images/... absent) with real /heroes/*.png or remove unused fields.

## Verification gate for M1 (per checklist §9)
- Every existing route inventoried (done — M1_ROUTE_INVENTORY).
- Every intended subsidiary has an identified destination (done — M1_SUBSIDIARY_MATRIX).
- Navigation entries checked (done — M1_NAVIGATION_FAILURES).
- Missing subsidiaries identified: Gaming division entry + PTA entry are present as pages but unlinked; Still-Alive gaming sub-route missing.
- Broken assets documented: registry /images/ dormant (M1-A01).
- Desktop/mobile issues recorded: mobile nav gap (M1-006); 4-width sweep pending.
- Deployment failures separated: none yet (no M1 deploy performed).
- All P0/P1 have repair actions (above).
- RC1 unchanged (tag rc1 → 4a4a37e intact; work on feature branch).

## Immediate next actions
1. Fix M1-001 (create /gaming/still-alive-arcade or repoint).
2. Add /gaming/ and /tma/ entry points (M1-002, M1-003).
3. Rework root homepage corporate identity (M1-004) — reuse MODULES/cards.
4. Add mobile nav (M1-006).
5. Re-run build/tests; 4-width sweep; deploy-verify.
