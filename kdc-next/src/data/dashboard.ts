// Dashboard content — mock-but-plausible metrics for the interactive dashboard.
// Shape mirrors the reference design: 4 KPIs, module grid, activity feed, insights.

export type Kpi = { icon: string; value: string; label: string; delta: string };
export type Module = {
  href: string;
  kind: string;          // HeroArt kind
  title: string;         // full subsidiary name
  tagline: string;
  badge?: string;
};
export type ActivityItem = { title: string; detail: string; time: string; icon: string };
export type Insight = { title: string; detail: string; tag: 'Recommended' | 'Trending' };

export const KPIS: Kpi[] = [
  { icon: '🌐', value: '12.4M', label: 'People Reached', delta: '+18.4%' },
  { icon: '📈', value: '9,250', label: 'Innovation Score', delta: '+12.6%' },
  { icon: '🧩', value: '48', label: 'Active Projects', delta: '+6 new' },
  { icon: '♻️', value: '2.4M kg', label: 'Waste Recycled', delta: '+24.8%' },
];

export const MODULES: Module[] = [
  { href: '/gaming/', kind: 'controller', title: 'KDCI Gaming', tagline: 'Aura Champions · Still Alive Arcade', badge: 'Division' },
  { href: '/travel-index/', kind: 'globe', title: 'Vagary Index', tagline: 'Explore the world.' },
  { href: '/shoe-brand/', kind: 'shoe', title: 'KingDesignShoeCo', tagline: 'Step into impact.' },
  { href: '/kids-channel/', kind: 'cards', title: 'Seven Minute Story Sessions', tagline: 'Bedtime videos', badge: 'Now Playing' },
  { href: '/quantum-wearables/', kind: 'atom', title: 'KingDesignQollective', tagline: 'Signals, nodes, waveforms.' },
  { href: '/innovation-hub/', kind: 'bulb', title: 'BreightColletive', tagline: 'Build the future.' },
  { href: '/still-alive-arcade/', kind: 'controller', title: 'Still Alive Arcade', tagline: 'Compete & earn.' },
  { href: '/ewaste-recycling/', kind: 'recycle', title: 'KDCI reclamation and restoration', tagline: 'Recycle. Recover. Reuse.' },
  { href: '/tma/', kind: 'crown', title: 'PTA Business Suite', tagline: 'Healthcare software: visits, invoicing, mileage, tax.', badge: 'New' },
];

export const ACTIVITY: ActivityItem[] = [
  { icon: '♻️', title: 'E-Waste Recycling Milestone', detail: '2.4K kg recycled', time: '2h ago' },
  { icon: '💡', title: 'New Innovation Patent Filed', detail: 'AI Wearable Interface', time: '5h ago' },
  { icon: '📚', title: 'Kids Story Published', detail: '"The Little Inventor"', time: '1d ago' },
];

export const INSIGHTS: Insight[] = [
  { title: 'Expand to Africa Region', detail: 'High impact opportunity', tag: 'Recommended' },
  { title: 'Sustainable Shoe Line', detail: 'Market trend rising', tag: 'Trending' },
];

export function searchModules(q: string): Module[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return MODULES;
  return MODULES.filter(
    (m) =>
      m.title.toLowerCase().includes(needle) ||
      m.tagline.toLowerCase().includes(needle) ||
      m.href.toLowerCase().includes(needle)
  );
}

/** Explicit entry point to Spatial Mode (canvas + radar + command bar). */
export const SPATIAL_MODE = {
  href: '/spatial/',
  label: 'Spatial Mode',
  description: 'Node graph, mobile radar, and command bar with haptic/gesture interactions.',
} as const;
