/**
 * src/lib/subsidiaries.ts — the single source of truth for the canonical
 * 7-subsidiary map (v2.1 Stabilization).
 *
 * Every navigation surface, route definition, metadata entry and asset lookup
 * derives from CANONICAL_SUBSIDIARIES. Nothing in this file is optional and
 * nothing here may be duplicated in page files.
 *
 * Asset conventions (Next.js `output: "export"` + Capacitor):
 *   - All assets live in public/images/<slug>/...
 *   - Paths are ORIGIN-RELATIVE ("/images/...") so they work identically in
 *     the Pages build (basePath /KingDesignCollectiveinc + assetPrefix) and in
 *     the native build (no basePath). A single page is served from one origin
 *     root, so "/images/..." is always correct. Never hardcode the basePath in
 *     a data file — it breaks the other build mode.
 *   - The only build-mode dependent base is the CSS/JS chunk URL that Next.js
 *     emits itself (it prefixes assetPrefix automatically). Data and components
 *     never need to know which mode they are in.
 */

export type SubsidiarySector =
  | 'Travel'
  | 'Shoes'
  | "Children's Videos, Coloring Books, Bedtime Stories"
  | 'Quantum Wearables and Accessories'
  | 'Innovation'
  | 'Gaming'
  | 'E-waste Recycling and Recovery';

export type CommandActionId = 'open_workspace' | 'launch_portal';

export interface SubsidiaryAction {
  label: string;
  actionId: CommandActionId;
}

export interface SubsidiaryHeroAssets {
  hero: string;
  banner: string;
}

export interface SubsidiaryEntry {
  /** Route slug — also the single-word id used by the metadata layer. */
  id: string;
  /** EXACT canonical display name (this is what the UI must show). */
  name: string;
  sector: SubsidiarySector;
  /** Canonical route. Always `/ventures/<id>`. Never a legacy id. */
  route: string;
  heroImage: string;
  bannerImage: string;
  /** One-line pitch used by cards, radar blips, command palette + metadata. */
  summary: string;
  actions: SubsidiaryAction[];
}

export const CANONICAL_SUBSIDIARIES: readonly SubsidiaryEntry[] = [
  {
    id: 'vagary-index',
    name: 'Vagary Index',
    sector: 'Travel',
    route: '/ventures/vagary-index',
    heroImage: '/images/vagary/hero.webp',
    bannerImage: '/images/vagary/banner.webp',
    summary:
      'Travel intelligence, discovery index, and expedition routing across the KDCI ecosystem.',
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
  {
    id: 'kingdesignshoeco',
    name: 'KingDesignShoeCo',
    sector: 'Shoes',
    route: '/ventures/kingdesignshoeco',
    heroImage: '/images/kingdesignshoeco/hero.webp',
    bannerImage: '/images/kingdesignshoeco/banner.webp',
    summary:
      'Footwear studio, drops, and product architecture within KINGDESIGNCOLLECTIVEINC.',
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
  {
    id: 'seven-minute-story-sessions',
    name: "Seven Minute Story Sessions",
    sector: "Children's Videos, Coloring Books, Bedtime Stories",
    route: '/ventures/seven-minute-story-sessions',
    heroImage: '/images/sevenminutestorysessions/hero.webp',
    bannerImage: '/images/sevenminutestorysessions/banner.webp',
    summary:
      "Children's videos, coloring books, and bedtime stories crafted for short-form family sessions.",
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
  {
    id: 'kingdesignqollective',
    name: 'KingDesignQollective',
    sector: 'Quantum Wearables and Accessories',
    route: '/ventures/kingdesignqollective',
    heroImage: '/images/kingdesignqollective/hero.webp',
    bannerImage: '/images/kingdesignqollective/banner.webp',
    summary:
      'Quantum wearables and precision accessories bridging hardware sensing with spatial UI.',
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
  {
    id: 'breightcolletive',
    name: 'BreightColletive',
    sector: 'Innovation',
    route: '/ventures/breightcolletive',
    heroImage: '/images/breightcolletive/hero.webp',
    bannerImage: '/images/breightcolletive/banner.webp',
    summary:
      'Applied R&D, venture incubation, and cross-disciplinary innovation studio.',
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
  {
    id: 'still-alive-arcade',
    name: 'Still Alive Arcade',
    sector: 'Gaming',
    route: '/ventures/still-alive-arcade',
    heroImage: '/images/stillalivearcade/hero.webp',
    bannerImage: '/images/stillalivearcade/banner.webp',
    summary:
      'Living arcade directory and gaming hub — pairing community discovery with Aura Champions.',
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
  {
    id: 'kdci-reclamation-restoration',
    name: 'KDCI reclamation and restoration',
    sector: 'E-waste Recycling and Recovery',
    route: '/ventures/kdci-reclamation-restoration',
    heroImage: '/images/kdci-reclamation-restoration/hero.webp',
    bannerImage: '/images/kdci-reclamation-restoration/banner.webp',
    summary:
      'E-waste recycling, component recovery, and hardware restoration operations.',
    actions: [
      { label: 'Open Workspace', actionId: 'open_workspace' },
      { label: 'Launch Portal', actionId: 'launch_portal' },
    ],
  },
] as const;

export type SubsidiaryId = (typeof CANONICAL_SUBSIDIARIES)[number]['id'];

const BY_ID = new Map<string, SubsidiaryEntry>(
  CANONICAL_SUBSIDIARIES.map((s) => [s.id, s])
);

/**
 * Single route resolver. Returns a safe, normalized internal path for every
 * canonical id — and never a raw name, title, or label, because those are
 * exactly what used to become google searches / dashboard loops.
 *
 * Non-canonical input returns '' (caller must not navigate) rather than a
 * guess. There is deliberately no fallback to '/' here: a bad id should fail
 * loudly in the data layer, not silently bounce to the dashboard.
 */
export function getSubsidiaryRoute(id: string | null | undefined): string {
  if (!id) return '';
  const entry = BY_ID.get(id);
  return entry ? entry.route : '';
}

export function getSubsidiary(id: string | null | undefined): SubsidiaryEntry | undefined {
  if (!id) return undefined;
  return BY_ID.get(id);
}

export function isCanonicalSubsidiaryId(id: string): boolean {
  return BY_ID.has(id);
}

/** Normalized lookup that also accepts a full route path. */
export function getSubsidiaryByRoute(path: string): SubsidiaryEntry | undefined {
  if (!path) return undefined;
  const p = path.split(/[?#]/)[0].replace(/\/+$/, '');
  for (const s of CANONICAL_SUBSIDIARIES) {
    if (s.route === p || s.route + '/' === p) return s;
  }
  return undefined;
}

/** Exact-match route -> id, or null when the path is not a canonical subsidiary. */
export function canonicalIdFromRoute(path: string): string | null {
  return getSubsidiaryByRoute(path)?.id ?? null;
}

/** Search haystack: id, exact name, sector, summary, every label. */
export function subsidiarySearchText(s: SubsidiaryEntry): string {
  return [
    s.id,
    s.name,
    s.sector,
    s.summary,
    ...s.actions.map((a) => a.label),
  ]
    .join(' ')
    .toLowerCase();
}

/** Filter for the dashboard module grid, SearchCommandBar and WorkspaceDrawer. */
export function filterSubsidiaries(query: string): readonly SubsidiaryEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return CANONICAL_SUBSIDIARIES;
  return CANONICAL_SUBSIDIARIES.filter((s) => subsidiarySearchText(s).includes(needle));
}

/** Canonical name only — never "KingDesignShoeCompany", "Quantum Mode", etc. */
export function canonicalNames(): string[] {
  return CANONICAL_SUBSIDIARIES.map((s) => s.name);
}