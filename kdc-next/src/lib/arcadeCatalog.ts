// Still Alive Arcade catalog data + filtering (M4.2).
// Static seed; backed by arcade-mvp.sql in prod. Kept DOM-free so it is unit-testable.

export type ArcadeCategory = 'retro' | 'browser' | 'mobile' | 'ar' | 'kids';

export interface ArcadeEntry {
  id: string;
  title: string;
  category: ArcadeCategory;
  subtitle?: string;
  /** Playable route if this entry is a real playable experience. */
  href?: string;
  playable?: boolean;
  meta?: string;
  /** Extra free-text used for search matching (genre, tags, platform). */
  keywords?: string;
  // per-category display fields (kept loose for the grid renderer)
  detail?: Record<string, string | boolean>;
}

// Playable first-party title (M4.1). Marked playable + has a route so the
// catalog surfaces a working "Play now" action.
export const DODGE_COLLECT: ArcadeEntry = {
  id: 'dodge-collect',
  title: 'Dodge & Collect',
  category: 'browser',
  subtitle: 'KDC Original — playable',
  href: '/gaming/still-alive-arcade/play/',
  playable: true,
  meta: 'First playable Still Alive Arcade title',
  keywords: 'playable browser arcade original collect dodge score high-score',
};

const RETRO: ArcadeEntry[] = [
  { id: 'pacman', title: 'Pac-Man', category: 'retro', subtitle: 'Classic', meta: 'Namco · 1980 · Arcade', keywords: 'arcade shooter maze classic namco', detail: { developer: 'Namco', year: '1980', genre: 'Arcade', platform: 'Browser / Arcade', rating: '4.8' } },
  { id: 'galaga', title: 'Galaga', category: 'retro', subtitle: 'Classic', meta: 'Namco · 1981 · Shooter', keywords: 'shooter classic namco space', detail: { developer: 'Namco', year: '1981', genre: 'Shooter', platform: 'Arcade / Console', rating: '4.7' } },
  { id: 'sfii', title: 'Street Fighter II', category: 'retro', subtitle: 'Classic', meta: 'Capcom · 1991 · Fighting', keywords: 'fighting classic capcom versus', detail: { developer: 'Capcom', year: '1991', genre: 'Fighting', platform: 'Arcade / Console', rating: '4.9' } },
  { id: 'metslug', title: 'Metal Slug', category: 'retro', subtitle: 'Classic', meta: 'Konami · 1996 · Action', keywords: 'action classic konami run', detail: { developer: 'Konami', year: '1996', genre: 'Action', platform: 'Arcade / Console', rating: '4.8' } },
];

const BROWSER: ArcadeEntry[] = [
  DODGE_COLLECT,
  { id: 'krunker', title: 'Krunker', category: 'browser', subtitle: 'Browser', meta: 'FPS · browser', keywords: 'fps shooter browser multi', detail: { url: 'krunker.io', players: '1P/MP', safe: 'Safe' } },
  { id: 'shellshockers', title: 'Shell Shockers', category: 'browser', subtitle: 'Browser', meta: 'FPS · browser', keywords: 'fps shooter browser multi', detail: { url: 'shellshockio.com', players: '1P/MP', safe: 'Safe' } },
  { id: 'townscaper', title: 'Townscaper', category: 'browser', subtitle: 'Browser', meta: 'Sandbox · browser', keywords: 'sandbox build browser single', detail: { url: 'townscaper.com', players: '1P', safe: 'Safe' } },
  { id: 'geoguessr', title: 'GeoGuessr', category: 'browser', subtitle: 'Browser', meta: 'Geo · browser', keywords: 'geo quiz puzzle browser multi', detail: { url: 'geoguessr.com', players: '1P/MP', safe: 'Safe' } },
];

const MOBILE: ArcadeEntry[] = [
  { id: 'jellysplash', title: 'Jelly Splash', category: 'mobile', subtitle: 'Mobile', meta: 'Puzzle · freemium', keywords: 'puzzle mobile freemium', detail: { store: 'App Store / Play', genre: 'Puzzle', mon: 'Freemium' } },
  { id: 'oneonglide', title: 'Neon Glide', category: 'mobile', subtitle: 'Mobile', meta: 'Arcade · ads + IAP', keywords: 'arcade mobile runner ads iap', detail: { store: 'App Store / Play', genre: 'Arcade', mon: 'Ads + IAP' } },
  { id: 'cardclash', title: 'Card Clash', category: 'mobile', subtitle: 'Mobile', meta: 'Card · paid', keywords: 'card mobile paid consumables', detail: { store: 'App Store / Play', genre: 'Card', mon: 'Paid + Consumables' } },
  { id: 'nfcarena', title: 'NFC Arena', category: 'mobile', subtitle: 'Mobile', meta: 'AR Card · in-app', keywords: 'ar card mobile in-app nfc', detail: { store: 'App Store / Play', genre: 'AR Card', mon: 'In-app purchases' } },
];

const ARXR: ArcadeEntry[] = [
  { id: 'aura', title: 'Aura Champions', category: 'ar', subtitle: 'AR Card Game', meta: 'NFC · AR summoning · tactical 3v3', keywords: 'ar nfc card tactical 3v3 tournament summoning kdc original', detail: { nfc: '✔', summon: '✔', tactical: '✔', tournament: '✔' } },
  { id: 'pixelbloom', title: 'Pixel Bloom', category: 'ar', subtitle: 'AR Exploration', meta: 'AR exploration', keywords: 'ar exploration mixed reality', detail: { nfc: '', summon: '', tactical: '', tournament: '' } },
  { id: 'arenascope', title: 'Arena Scope', category: 'ar', subtitle: 'Location Based', meta: 'NFC · tactical · tournament', keywords: 'ar location nfc tactical tournament', detail: { nfc: '✔', summon: '', tactical: '✔', tournament: '✔' } },
  { id: 'spectraldrift', title: 'Spectral Drift', category: 'ar', subtitle: 'Mixed Reality', meta: 'Mixed reality · tactical', keywords: 'ar mixed reality tactical', detail: { nfc: '', summon: '', tactical: '✔', tournament: '' } },
];

const KIDS: ArcadeEntry[] = [
  { id: 'storycircle', title: 'Story Circle', category: 'kids', subtitle: 'Kids Arcade', meta: '5-8 · Reading · COPPA/Parent/No-Chat/Edu', keywords: 'kids reading creativity coppa parent nochat edu', detail: { age: '5-8', edu: 'Reading, Creativity', badges: 'COPPA Parent No-Chat Edu' } },
  { id: 'mathgalaxy', title: 'Math Galaxy', category: 'kids', subtitle: 'Kids Arcade', meta: '8-12 · STEM · COPPA/Parent/No-Chat/Edu', keywords: 'kids stem puzzle coppa parent nochat edu', detail: { age: '8-12', edu: 'STEM, Puzzle', badges: 'COPPA Parent No-Chat Edu' } },
  { id: 'ecoquest', title: 'Eco Quest', category: 'kids', subtitle: 'Kids Arcade', meta: '9-12 · STEM · COPPA/Parent/No-Chat/Edu', keywords: 'kids stem creativity coppa parent nochat edu', detail: { age: '9-12', edu: 'STEM, Creativity', badges: 'COPPA Parent No-Chat Edu' } },
  { id: 'verseverse', title: 'Verse Verse', category: 'kids', subtitle: 'Kids Arcade', meta: '5-8 · Reading · COPPA/Parent/No-Chat/Edu', keywords: 'kids reading coppa parent nochat edu', detail: { age: '5-8', edu: 'Reading', badges: 'COPPA Parent No-Chat Edu' } },
];

export const ARCADE_ENTRIES: ArcadeEntry[] = [...RETRO, ...BROWSER, ...MOBILE, ...ARXR, ...KIDS];

export const CATEGORY_LABELS: Record<ArcadeCategory | 'all', string> = {
  all: 'All',
  retro: 'Retro Classic',
  browser: 'Browser',
  mobile: 'Mobile Arcade',
  ar: 'AR / XR',
  kids: 'Kids Arcade',
};

export const CATEGORIES: Array<{ value: ArcadeCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'retro', label: 'Retro Classic' },
  { value: 'browser', label: 'Browser' },
  { value: 'mobile', label: 'Mobile Arcade' },
  { value: 'ar', label: 'AR / XR' },
  { value: 'kids', label: 'Kids Arcade' },
];

/**
 * Filter catalog entries by an optional category and a free-text query.
 * Query matches title, subtitle, meta, keywords (case-insensitive, whitespace-trimmed).
 * Pure and deterministic.
 */
export function filterCatalog(
  entries: ArcadeEntry[],
  opts: { category?: ArcadeCategory | 'all'; query?: string } = {},
): ArcadeEntry[] {
  const category = opts.category ?? 'all';
  const query = (opts.query ?? '').trim().toLowerCase();
  return entries.filter((e) => {
    if (category !== 'all' && e.category !== category) return false;
    if (!query) return true;
    const haystack = [e.title, e.subtitle, e.meta, e.keywords]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return query.split(/\s+/).every((term) => haystack.includes(term));
  });
}
