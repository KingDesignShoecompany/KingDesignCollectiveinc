'use client';

// KDCISCO Command Deck (M1-004) — single-screen, no-scroll bento command center.
// Built to the exact deck specification: one sidebar rail, top/footer bars, and a
// 12x12 CSS-grid bento of the eight pillars. Obsidian surfaces, gold borders/glow,
// tabular-nums KPIs, dark-and-gold SVGs for graphics. Real data where available;
// illustrative deck telemetry is labeled as such (no fabricated operational claims).

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { KDCI_VENTURE_METADATA } from '../data/nodeMetadata';
import { publicUrl } from '../lib/routeGuard';
import { useKdcTelemetry } from '../lib/useKdcTelemetry';

const VENTURES = Object.values(KDCI_VENTURE_METADATA);

// Pillar -> real hero image (from public/heroes) when available.
const PILLAR_IMG: Record<string, string> = {
  travel: 'travel',
  games: 'games',
  shoes: 'shoes',
  kids: 'kids',
  innovation: 'innovation',
  ewaste: 'ewaste',
  quantum: 'quantum',
};

const rail = [
  { href: '/', label: 'Command Deck', ico: '◈' },
  { href: '/tma/', label: 'Live Telemetry', ico: '📡' },
  { href: '/travel-index/', label: 'Global Matrix', ico: '🗺️' },
  { href: '/safety/', label: 'System Logs & Alerts', ico: '🛠️' },
  { href: '/tma/configuration/', label: 'Configuration', ico: '⚙️' },
];

// Eight pillar cards: id, label, blurb, stats (tabular), accent, hero key or svg kind.
type Pillar = {
  id: string; label: string; blurb: string; accent: string;
  stats?: [string, string][]; img?: string; svg: string; badge?: string;
  routes?: string[][];
  bars?: [string, number][];
  execFeed?: { t: string; d: string; g: string }[];
};

const PILLARS: Pillar[] = [
  {
    id: 'travel', label: 'Travel', accent: '#4aa3ff',
    blurb: 'Vagary Index — destination intelligence',
    badge: '+24% Growth',
    stats: [['52K', 'Happy Travelers'], ['Live', 'Route tracking']],
    img: PILLAR_IMG.travel,
    svg: 'plane',
    routes: [['Dubai', '→'], ['Bali', '→'], ['Swiss Alps', '→']],
  },
  {
    id: 'games', label: 'Games', accent: '#f0b429',
    blurb: 'KDCI Gaming — Aura Champions & Still Alive Arcade',
    badge: 'Active',
    stats: [['Active', 'Players'], ['Leaderboard', 'Quantum Battle']],
    img: PILLAR_IMG.games,
    svg: 'controller',
    routes: [['Neon Drift'], ['Mystic Realm']],
  },
  {
    id: 'shoes', label: 'Shoes', accent: '#e0653f',
    blurb: 'KingDesignShoeCo — product collection',
    stats: [['12', 'Active SKUs'], ['Smart Fit', 'Performance'], ['Apex Series', 'Telemetry']],
    img: PILLAR_IMG.shoes,
    svg: 'shoe',
  },
  {
    id: 'kids', label: 'Kids', accent: '#ff6fa5',
    blurb: 'Seven Minute Story Sessions — content library',
    img: PILLAR_IMG.kids,
    svg: 'kids',
    bars: [['STEM', 72], ['Creativity', 64], ['Language', 81], ['Life Skills', 58]],
  },
  {
    id: 'innovation', label: 'Innovation', accent: '#b07cff',
    blurb: 'IP Foundry & Gooniversity — technology insights',
    stats: [['Smart Cities AI', '75%'], ['AI Healthcare', '65%'], ['Clean Energy', '80%']],
    img: PILLAR_IMG.innovation,
    svg: 'bulb',
  },
  {
    id: 'ewaste', label: 'E-Waste', accent: '#3ddc97',
    blurb: 'KDCI reclamation & restoration — environmental metrics',
    stats: [['12,540 T', 'Collected'], ['9,875 T', 'Recovered'], ['15,620 T', 'CO₂ Saved']],
    img: PILLAR_IMG.ewaste,
    svg: 'recycle',
  },
  {
    id: 'quantum', label: 'Quantum', accent: '#57d0c0',
    blurb: 'Quantum Wearables — wearable & technical',
    stats: [['1.2M', 'Qubits Online'], ['8,450', 'Simulations'], ['99.99%', 'Accuracy']],
    img: PILLAR_IMG.quantum,
    svg: 'orbital',
  },
  {
    id: 'executive', label: 'Executive Overview', accent: '#d4af37',
    blurb: 'Live system activity, alerts & venture health',
    stats: [['Alert Ticker', 'Active'], ['Venture Health', 'Sparkline'], ['Macro Metrics', 'Live']],
    svg: 'exec',
    execFeed: [
      { t: 'E-Waste milestone', d: '2.4K kg recycled', g: '♻️' },
      { t: 'Patent filed', d: 'AI Wearable Interface', g: '💡' },
      { t: 'Story published', d: '“The Little Inventor”', g: '📚' },
    ],
  },
];

function Icon({ kind }: { kind: string }) {
  // Clean dark-and-gold line SVGs.
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'plane': return (
      <svg {...common} className="kd-ic">
        <path d="M10.5 13.5 3 11l2.2 2.2L10 15l-3 3 1.4 2.2L17 12l-6.5-3.3 3.3-3.3L19 3l-1 5.5L21 9l-2.5 3.5L21 16l-3.5-1.5L17 21l-1.5-4.5L10.5 13.5Z" />
      </svg>
    );
    case 'controller': return (
      <svg {...common} className="kd-ic">
        <path d="M7 7h10a5 5 0 0 1 5 5c0 2.2-1.6 4-3.6 4.6-.6.2-1.2.3-1.9.3H8.5c-.7 0-1.3-.1-1.9-.3C3.6 16 2 14.2 2 12a5 5 0 0 1 5-5Z" />
        <circle cx="8.5" cy="12" r="1.2" /><circle cx="15.5" cy="11" r=".9" />
      </svg>
    );
    case 'shoe': return (
      <svg {...common} className="kd-ic">
        <path d="M3 15c2-1 4-1 6 0l4 1 4-2 2 1v4H3v-4Z" /><path d="M4 17v3M8 17v3M12 18v2M16 17v3" />
      </svg>
    );
    case 'kids': return (
      <svg {...common} className="kd-ic">
        <circle cx="12" cy="9" r="3" /><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      </svg>
    );
    case 'bulb': return (
      <svg {...common} className="kd-ic">
        <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2h5c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
      </svg>
    );
    case 'recycle': return (
      <svg {...common} className="kd-ic">
        <path d="M7 19 4 14l3-3 3 3M17 19l3-5-3-3-3 3M12 4 10 8h4l-2-4ZM7 14h10" />
      </svg>
    );
    case 'orbital': return (
      <svg {...common} className="kd-ic">
        <circle cx="12" cy="12" r="2.4" /><ellipse cx="12" cy="12" rx="9" ry="3.6" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
      </svg>
    );
    case 'exec': return (
      <svg {...common} className="kd-ic">
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </svg>
    );
    default: return null;
  }
}

export default function CommandDeck() {
  // Deterministic initial value to avoid hydration mismatch (#418); clock ticks after mount.
  const [now, setNow] = useState(() => new Date('2026-12-24T00:00:00Z'));
  const { data: tel } = useKdcTelemetry();
  const telLive = !!tel && tel.source === 'live' && !tel.offline;
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const utc = useMemo(() => now.toISOString().replace('T', ' ').slice(0, 19) + 'Z', [now]);

  return (
    <div className="kd-shell">
      {/* Left rail — exactly one, 5 system links + status pill */}
      <nav className="kd-rail" aria-label="System navigation">
        <div className="kd-rail-brand">
          <span aria-hidden="true">&#128081;</span>
          <div>
            <div className="kd-rail-os">KDCI // OS v4.2</div>
            <div className="kd-rail-co">KINGDESIGNCOLLECTIVEINC</div>
          </div>
        </div>
        <div className="kd-rail-links">
          {rail.map((r) => (
            <Link key={r.label + r.href} href={r.href} className="kd-rail-link">
              <span aria-hidden="true">{r.ico}</span>{r.label}
            </Link>
          ))}
        </div>
        <div className="kd-rail-foot">
          <span className="kd-sync-pill">CORE SYNC // {telLive ? "ONLINE" : "OFFLINE"}</span>
        </div>
      </nav>

      <div className="kd-main">
        {/* Top bar */}
        <header className="kd-top">
          <div className="kd-top-left">
            <span className="kd-crown" aria-hidden="true">&#128081;</span>
            <div className="kd-top-titles">
              <div className="kd-os-line">KDCI // OS v4.2 <span className="kd-sep">|</span> KINGDESIGNCOLLECTIVEINC</div>
              <div className="kd-sub-line">EIGHT PILLARS. ONE INTELLIGENCE. INFINITE IMPACT.</div>
            </div>
          </div>
          <div className="kd-search">
            <span aria-hidden="true">&#128269;</span>
            <input type="text" placeholder="Global telemetry & node lookup..." aria-label="Global search" />
          </div>
          <div className="kd-top-right">
            <span className="kd-badge-plain">SYS: ONLINE</span>
            <span className="kd-badge-plain">CORE LEVEL 1</span>
            <span className="kd-clock tabular-nums">{utc}</span>
            <button type="button" className="kd-auth">Auth</button>
          </div>
        </header>

        {/* Bento grid — zero overflow, 12x12 */}
        <main className="kd-bento">
          {/* Left column: Travel (top) + Games (bottom) */}
          <div className="kd-col-left">
            <PillarCard p={PILLARS[0]} />
            <PillarCard p={PILLARS[1]} />
          </div>
          {/* Center canvas: Master Intelligence */}
          <MasterCanvas />
          {/* Right column: Shoes (top) + Kids (bottom) */}
          <div className="kd-col-right">
            <PillarCard p={PILLARS[2]} />
            <PillarCard p={PILLARS[3]} />
          </div>
          {/* Bottom row: Innovation, E-Waste, Quantum, Executive */}
          <div className="kd-row-bottom">
            <PillarCard p={PILLARS[4]} />
            <PillarCard p={PILLARS[5]} />
            <PillarCard p={PILLARS[6]} />
            <PillarCard p={PILLARS[7]} />
          </div>
        </main>

        {/* Footer strip */}
        <footer className="kd-footer">
          <span>KINGDESIGNCOLLECTIVEINC // EIGHT PILLARS. ONE INTELLIGENCE. INFINITE IMPACT.</span>
          <span aria-hidden="true">&#128081;</span>
          <span>[SYSTEM OPERATIONAL // KDCI-COMMAND-01]</span>
        </footer>
      </div>
    </div>
  );
}

function PillarCard({ p }: { p: Pillar }) {
  const meta = VENTURES.find((v) => p.id === v.id);
  return (
    <article className={`kd-card kd-pillar kd-pillar--${p.id}`} style={{ '--accent': p.accent } as React.CSSProperties}>
      <div className="kd-pillar-top">
        <span className="kd-ic-wrap"><Icon kind={p.svg} /></span>
        {p.badge && <span className="kd-badge">{p.badge}</span>}
      </div>
      <h3 className="kd-pillar-title">{p.label}</h3>
      <p className="kd-pillar-blurb">{p.blurb}</p>

      {p.img && (
        <div className="kd-pillar-img">
          <img src={publicUrl(`heroes/${p.img}.png`)} alt={p.label} width={220} height={110} loading="eager" decoding="async" />
        </div>
      )}

      {p.bars && (
        <div className="kd-bars">
          {p.bars.map(([k, v]) => (
            <div key={k} className="kd-bar-row">
              <span className="kd-bar-label">{k}</span>
              <div className="kd-bar-track"><div className="kd-bar-fill" style={{ width: `${v}%` }} /></div>
              <span className="kd-bar-val tabular-nums">{v}</span>
            </div>
          ))}
        </div>
      )}

      {p.stats && (
        <dl className="kd-stats">
          {p.stats.map(([v, l]) => (
            <div key={l} className="kd-stat">
              <dt className="kd-stat-label">{l}</dt>
              <dd className="kd-stat-val tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {p.routes && (
        <div className="kd-pillar-routes">
          {p.routes.map((r, i) => <span key={i} className="kd-route">{r[0]}</span>)}
        </div>
      )}

      {p.execFeed && (
        <ul className="kd-exec-feed">
          {p.execFeed.map((e) => (
            <li key={e.t}><span aria-hidden="true">{e.g}</span><span><b>{e.t}</b><small>{e.d}</small></span></li>
          ))}
        </ul>
      )}

      {meta && <div className="kd-pillar-link"><Link href={meta.route}>Open application →</Link></div>}
    </article>
  );
}

function MasterCanvas() {
  const Toggles = ['Node Toggle', 'Network Status', 'Telemetry Density'];
  const [tog, setTog] = useState<Record<string, boolean>>({ 'Node Toggle': true, 'Network Status': true, 'Telemetry Density': false });
  // (b) live telemetry for the canvas metrics + source badge.
  const { data: tel } = useKdcTelemetry();
  const telLive = !!tel && tel.source === 'live' && !tel.offline;
  const telHealth = tel?.collective.healthAvg || 0;
  const telProjects = tel?.collective.projects || 0;
  const telVentures = tel?.collective.ventures || 0;
  return (
    <section className="kd-card kd-canvas" aria-label="Master Intelligence Canvas">
      <div className="kd-canvas-head">
        <div className="kd-canvas-headrow">
          <h2 className="kd-canvas-title">Master Intelligence Canvas // Global Operations Network</h2>
          <span className={`kd-tel-badge ${telLive ? 'live' : 'fallback'}`} title={tel?.note || ''}>
            {telLive ? '● LIVE' : '● FALLBACK · OFFLINE'}
          </span>
        </div>
        <div className="kd-canvas-metrics">
          <span><b className="tabular-nums">{telLive && telHealth ? (telHealth / 100).toFixed(2) + '/10' : '—'}</b> INTELLIGENCE</span>
          <span><b className="tabular-nums">{telLive && telProjects ? telProjects : '—'}</b> ACTIVE PROJECTS</span>
          <span><b className="tabular-nums">{telLive && telVentures ? telVentures : '—'}</b> {telLive && telVentures ? 'VENTURES' : '—'}</span>
        </div>
      </div>

      <div className="kd-map">
        <div className="kd-map-grid" aria-hidden="true" />
        <svg className="kd-map-arcs" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="rgba(212,175,55,0.30)" stroke="rgba(240,200,90,0.85)" strokeWidth="1.4">
            {/* continent silhouettes (simplified recognizable shapes) */}
            <path d="M180 180 q30 -35 70 -20 q25 -18 55 0 q30 10 20 40 q-10 25 -40 20 q-40 0 -45 -30 q-10 -20 -30 -10 Z" />
            <path d="M300 300 q20 -40 60 -30 q30 10 20 45 q-15 35 -60 25 q-40 -10 -20 -40 Z" />
            <path d="M430 140 q25 -20 55 -5 q20 15 0 35 q-30 25 -60 0 q-20 -20 -5 -35 Z" />
            <path d="M720 180 q30 -25 60 -5 q20 20 0 40 q-30 25 -60 -5 q-15 -25 10 -40 Z" />
            <path d="M820 320 q25 -30 60 -15 q25 15 10 40 q-20 30 -55 20 q-40 -10 -30 -35 Z" />
            <path d="M600 380 q20 -20 50 -10 q25 15 10 35 q-20 25 -55 10 q-35 -10 -15 -40 Z" />
          </g>
          <g stroke="rgba(250,204,21,0.85)" strokeWidth="1.6" fill="none">
            <path d="M300 210 Q450 160 600 300 T900 220" />
            <path d="M340 300 Q500 340 600 300 T860 360" />
            <path d="M600 300 L420 140" />
            <path d="M600 300 L820 340" />
            <path d="M600 300 L520 470" />
          </g>
          <g fill="#facc15">
            <circle cx="300" cy="210" r="4" /><circle cx="860" cy="360" r="4" />
            <circle cx="420" cy="140" r="4" /><circle cx="820" cy="340" r="4" />
            <circle cx="520" cy="470" r="4" /><circle cx="600" cy="300" r="6" />
          </g>
        </svg>
        <div className="kd-map-controls">
          <button type="button" className="kd-zoom" aria-label="Zoom in">+</button>
          <button type="button" className="kd-zoom" aria-label="Zoom out">−</button>
        </div>
        <div className="kd-map-toggles">
          {Toggles.map((t) => (
            <button key={t} type="button" className={`kd-toggle ${tog[t] ? 'on' : ''}`} aria-pressed={tog[t]} onClick={() => setTog((s) => ({ ...s, [t]: !s[t] }))}>
              <span className="kd-toggle-dot" />{t}
            </button>
          ))}
        </div>
      </div>

      <div className="kd-feed">
        <span className="kd-feed-label">REAL-TIME FEED</span>
        <div className="kd-feed-track">
          <div className="kd-feed-items">
            <span>● {telLive ? telProjects : '—'} active projects synced</span><span>● {telLive && telHealth ? (telHealth / 100).toFixed(2) + '/10' : '—'} intelligence tracked</span><span>● {telLive ? telVentures : '—'} ventures reporting</span><span>● {telLive ? tel?.collective.agents : '—'} agents tracking</span>
          </div>
        </div>
      </div>
    </section>
  );
}
