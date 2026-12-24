# M1 Asset Inventory — KDCI Milestone 1

Baseline `rc1` @ `4a4a37e`. Audited `public/` contents and every image reference in source.

## 1. What exists in public/

- `public/heroes/` — 8 PNGs: dashboard.png, ewaste.png, games.png, innovation.png, kids.png, quantum.png, shoes.png, travel.png
- `public/data/` — countries.json, visited.json, world-land.geojson
- `public/tma-manifest.json`
- **`public/images/` — DOES NOT EXIST**

## 2. Registry asset paths (defined but unused)

`src/lib/subsidiaries.ts` defines per-subsidiary `heroImage`/`bannerImage` as `/images/<slug>/hero.webp` and `/banner.webp` for 7 subsidiaries (vagary, kingdesignshoeco, sevenminutestorysessions, kingdesignqollective, breightcolletive, stillalivearcade, kdci-reclamation-restoration). **`public/images/` is absent**, so these paths would 404 IF consumed. However, no page/component consumes `heroImage`/`bannerImage` (grep: only defined in subsidiaries.ts). So they are dormant/dead data, not active 404s.

## 3. Actually-used imagery

`HeroArt` (`src/components/HeroArt.tsx`) maps kind → `/heroes/<name>.png` (via `NEXT_PUBLIC_HERO_BASE` in web, `''` in native), with an SVG fallback on error. Kinds: globe→travel, shoe→shoes, controller→games, cards→kids, bulb→innovation, recycle→ewaste, atom→quantum, crown→dashboard. All 8 referenced PNGs exist. **Hero imagery via HeroArt is intact.**

## 4. Asset findings

- M1-A01 (P2/dormant): Registry `heroImage`/`bannerImage` point to non-existent `/images/...`. Not currently rendered. Either wire them to real assets (copy/rename heroes into /images/<slug>/) or remove the fields to avoid false 404s later. Recommendation: repoint registry heroImage/bannerImage to the existing `/heroes/*.png` (with per-slug mapping) or delete the unused fields.
- M1-A02 (P2): Only 8 generic hero PNGs for 7+ divisions and the corporate home — no per-division banners/logos. Acceptable for M1 if HeroArt fallback + generic heroes are the intended look; full brand assets are M2+.
- No broken-image requests observed in the audited surface because HeroArt has an onError fallback and the unused /images/ paths are not rendered.

## 5. Validation performed

- `public/heroes/*.png`: all 8 present.
- `public/images/`: absent (see M1-A01).
- No `/images/` references in rendered components (only registry data + comments).
- Next images unoptimized (`images.unoptimized: true`) — compatible with static export.

## Repair backlog
- P2: M1-A01 reconcile registry asset paths with real files (or remove fields).
- P2 (M2+): per-division logo/banner assets.
