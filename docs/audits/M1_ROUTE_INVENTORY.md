# M1 Route & Subsidiary Inventory — KDCI Milestone 1

- Repository: `C:/Users/young/agents/kdc-next`
- Baseline: `rc1` @ `4a4a37e`
- Branch: `feature/kdci-m1-dashboard`
- App root: `kdc-next/` (Next.js App Router, `output: 'export'`, basePath `/KingDesignCollectiveinc` in web build, none in native)
- Audit date: 2026-12-24
- Method: read source + `next build` route manifest (`.next/app-path-routes-manifest.json`). A route is marked VERIFIED only if it appears in the built manifest AND renders; source existence alone is not proof.

## 1. Application structure (App Router)

Pages (`src/app/**/page.tsx`), 39 total. Grouped by area:

| Area | Routes |
|---|---|
| Corporate/root | `/` (`page.tsx`) |
| Spatial / canvas | `/spatial/` |
| Gaming division | `/gaming/`, `/gaming/aura-champions`, `/gaming/leaderboards`, `/gaming/tournaments`, `/gaming/upcoming` |
| Arcade (flat) | `/still-alive-arcade/` |
| Canonical venture workspaces | `/ventures/`, `/ventures/[slug]` (static: 7 slugs) |
| Travel (Vagary Index) | `/travel-index/`, `/country/`, `/country-detail/`, `/bundles/` |
| Footwear (KDSCO) | `/shoe-brand/`, `/products/`, `/product-detail/`, `/cart/`, `/cards/`, `/card-detail/` |
| Children's | `/kids-channel/`, `/stories/`, `/story-play/` |
| Innovation | `/innovation-hub/`, `/tech-stack/`, `/patents/`, `/whitepapers/` |
| Quantum wearables | `/quantum-wearables/`, `/thermal/`, `/sensors/`, `/materials/` |
| E-waste | `/ewaste-recycling/`, `/logistics/`, `/safety/`, `/reports/` |
| PTA / TMA (healthcare) | `/tma/` (+ `/api/tma/init`, `/api/tma/task`) |
| Gooniversity (separate) | `/gooniversity/`, `/gooniversity/course` |
| Misc | `/game-design/`, `/card-detail/` |

Shared: `src/app/layout.tsx` (metadata + `AppShell`), `src/app/tma/layout.tsx`.

## 2. Authoritative subsidiary registry

`src/lib/subsidiaries.ts` → `CANONICAL_SUBSIDIARIES` (7 entries, v2.1). All routes are `/ventures/<id>`:

| id | name | sector | canonical route |
|---|---|---|---|
| vagary-index | Vagary Index | Travel | /ventures/vagary-index |
| kingdesignshoeco | KingDesignShoeCo | Shoes | /ventures/kingdesignshoeco |
| seven-minute-story-sessions | Seven Minute Story Sessions | Children's… | /ventures/seven-minute-story-sessions |
| kingdesignqollective | KingDesignQollective | Quantum Wearables | /ventures/kingdesignqollective |
| breightcolletive | BreightColletive | Innovation | /ventures/breightcolletive |
| still-alive-arcade | Still Alive Arcade | Gaming | /ventures/still-alive-arcade |
| kdci-reclamation-restoration | KDCI reclamation and restoration | E-waste | /ventures/kdci-reclamation-restoration |

Note: this registry is the "single source of truth" and covers 7 entities. It does NOT include a separate KDCI Gaming division route or a PTA Business Suite entry.

## 3. Two parallel route systems (finding)

- Canonical: `/ventures/<id>` → `/ventures/[slug]/page.tsx` (generic workspace: KPIs, actions list, route, all-subsidiaries list). Prerendered for all 7.
- Experiential flat routes: `/travel-index/`, `/shoe-brand/`, `/kids-channel/`, `/quantum-wearables/`, `/innovation-hub/`, `/still-alive-arcade/`, `/ewaste-recycling/` — these hold the real experiences (map, catalog, etc.).
- The root dashboard `MODULES` (src/data/dashboard.ts) links to the FLAT routes; the sidebar links to `/ventures/<id>` (via `getSubsidiaryRoute`). So the same subsidiary is reachable two ways with different content.

Inventory of flat routes vs canonical vs gaming:
| Subsidiary | Flat (experiential) | Canonical /ventures/<id> | Gaming sub-route |
|---|---|---|---|
| Vagary Index | /travel-index/ | /ventures/vagary-index | — |
| KDSCO | /shoe-brand/ | /ventures/kingdesignshoeco | — |
| Seven Minute | /kids-channel/ | /ventures/seven-minute-story-sessions | — |
| Quantum Wearables | /quantum-wearables/ | /ventures/kingdesignqollective | — |
| Innovation (Breight) | /innovation-hub/ | /ventures/breightcolletive | — |
| Still Alive Arcade | /still-alive-arcade/ | /ventures/still-alive-arcade | /gaming/still-alive-arcade (**MISSING**) |
| E-waste | /ewaste-recycling/ | /ventures/kdci-reclamation-restoration | — |

## 4. Route manifest verification (from production build)

Present in `.next/app-path-routes-manifest.json`:
- `/gaming/`, `/gaming/aura-champions`, `/gaming/leaderboards`, `/gaming/tournaments`, `/gaming/upcoming`
- `/still-alive-arcade/`
- `/tma/`, `/api/tma/init`, `/api/tma/task`
- `/ventures/`, `/ventures/[slug]` (7 static slugs)
- `/travel-index/`, `/shoe-brand/`, `/kids-channel/`, `/quantum-wearables/`, `/innovation-hub/`, `/ewaste-recycling/`, `/spatial/`

**Absent (dead links):**
- `/gaming/still-alive-arcade` — the `/gaming` page links here but the route does not exist → 404.

## 5. Navigation entry points

- Sidebar (`src/components/Sidebar.tsx`): "Dashboard" (`/`) + 7 canonical ventures (`/ventures/<id>`). No `/gaming`, no `/tma`/PTA, no `/spatial`.
- Root dashboard `MODULES` (src/data/dashboard.ts): 7 flat routes + `/spatial/`. No `/gaming`, no PTA/TMA.
- Command palette (`src/lib/commandRegistry.ts`): builds node commands from canvas nodes + system commands (fit-all, reset-view). No top-level division commands.
- Mobile nav: none (no hamburger/drawer); sidebar stacks inline at ≤860px via CSS.
- Gooniversity: not linked from dashboard/sidebar (correctly separate).

## 6. Build / test baseline (pre-change)

- `tsc --noEmit`: clean.
- Vitest: 97/97 passing (16 files).
- `next build` (web export): succeeds; routes as in §4.
