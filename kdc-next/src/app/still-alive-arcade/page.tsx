'use client';

import Link from 'next/link';
import { useState } from 'react';
import PageFrame from '../../components/PageFrame';
import GlassCard from '../../components/GlassCard';
import HeroBanner from '../../components/HeroBanner';
import SectionHeader from '../../components/SectionHeader';
import ImpactBar from '../../components/ImpactBar';
import { ARCADE_ENTRIES, CATEGORIES, CATEGORY_LABELS, filterCatalog, type ArcadeCategory } from '../../lib/arcadeCatalog';

const cardStyle = { textDecoration: 'none', color: 'inherit' };

// --- page ---
// Catalog data + filtering live in src/lib/arcadeCatalog.ts (DOM-free, unit-tested).

// Community / hub / achievements content (static).
const RANKINGS = [
  { rank: 1, name: 'NovaKnight', score: '12,480', badge: '🥇', board: 'Best Indie' },
  { rank: 2, name: 'EmberFist', score: '11,905', badge: '🥈', board: 'Best Indie' },
  { rank: 3, name: 'TideWalker', score: '10,732', badge: '🥉', board: 'Best Indie' },
  { rank: 4, name: 'You', score: '9,850', badge: '⭐', board: 'Best Indie' },
  { rank: 5, name: 'Solaris', score: '9,120', badge: '', board: 'Best Indie' },
];

const ACHIEVEMENTS = [
  { name: 'Explorer', req: 'Play 10 games', icon: '🔍' },
  { name: 'Collector', req: 'Save 50 games', icon: '📦' },
  { name: 'Critic', req: 'Submit 25 reviews', icon: '🧾' },
  { name: 'Retro Veteran', req: 'Play 25 retro titles', icon: '🎮' },
  { name: 'Champion', req: 'Complete Aura Champions tutorial', icon: '🏆' },
];

const DEVELOPERS = [
  { handle: 'NovaKnight', display: 'NovaKnight Studio', published: '12', verified: true },
  { handle: 'EmberFist', display: 'EmberFist Labs', published: '8', verified: true },
  { handle: 'TideWalker', display: 'TideWalker Games', published: '4', verified: false },
  { handle: 'TournamentPro', display: 'TMA Org', published: '3', verified: true },
];

export default function StillAliveArcadePage() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<ArcadeCategory | 'all'>('all');

  const visible = filterCatalog(ARCADE_ENTRIES, { category, query: q });

  return (
    <>
      <HeroBanner
        kind="controller"
        title="Still Alive Arcade"
        subtitle="A living arcade directory — active indie, retro classics, browser experiences, mobile, AR, educational games, and future KDC-published titles."
        badge="PUBLIC GAMING PORTAL"
      />

      <PageFrame
        title="Still Alive Arcade"
        subtitle="Games never die. They evolve."
        badge="Directory v1.1"
      >
        <div style={{ marginBottom: 12 }}>
          <Link href="/gaming/" style={{ color: 'var(--muted, #5b6470)', textDecoration: 'none' }}>
            ← Gaming dashboard
          </Link>
        </div>

        {/* Search + category filter chips */}
        <div className="filter-bar">
          <div className="filter-search">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search games (title, genre, platform, tag)..."
              aria-label="Search arcade games"
            />
          </div>
          <div className="filter-pills">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                className={`filter-pill ${category === c.value ? 'filter-pill-active' : ''}`}
                onClick={() => setCategory(c.value)}
                aria-pressed={category === c.value}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playable now — first playable arcade title (M4.1), also surfaced in the grid */}
        <div className="card-grid" style={{ marginBottom: 16 }}>
          <GlassCard corner="KDCI" hero="🎯" title="Dodge &amp; Collect" meta="Playable — first arcade title" stats={[['Score', 'local best'], ['Controls', '←/→ or drag'], ['Goal', 'survive + collect']]} progress={100}>
            <div className="glass-card-actions">
              <Link href="/gaming/still-alive-arcade/play/" className="btn-gold">Play now →</Link>
            </div>
          </GlassCard>
        </div>

        {/* Category directory */}
        <div className="panel-row">
          <div className="glass-card" style={{ padding: 14 }}>
            <h4 className="panel-title">Category Directory</h4>
            <div className="filter-chips">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className={`chip ${category === c.value ? 'chip-active' : ''}`}
                  onClick={() => setCategory(c.value)}
                  aria-pressed={category === c.value}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filterable catalog grid */}
          <div className="glass-card catalog-col" style={{ gridColumn: 'span 3' }}>
            <h4 className="panel-title">
              Catalog
              <span className="panel-sub" style={{ marginLeft: 8 }}>
                {visible.length} title{visible.length === 1 ? '' : 's'}
                {category !== 'all' ? ` · ${CATEGORY_LABELS[category]}` : ''}
                {q ? ` · “${q}”` : ''}
              </span>
            </h4>
            <div className="catalog-table">
              {visible.length === 0 && <div className="catalog-row"><span className="catalog-cell">No games match — try a different search or category.</span></div>}
              {visible.map((e) => (
                <div key={e.id} className="catalog-row">
                  <span className="catalog-title">
                    {e.title}
                    {e.playable ? <span className="badge badge-ok" style={{ marginLeft: 6 }}>Playable</span> : null}
                  </span>
                  <span className="catalog-cell">{e.subtitle ?? ''}</span>
                  <span className="catalog-cell">{e.meta ?? ''}</span>
                  <span className="catalog-cell">{CATEGORY_LABELS[e.category]}</span>
                  <span className="catalog-cell">
                    {e.href ? <Link href={e.href} style={cardStyle} className="btn-gold">Play now →</Link> : 'Inspect'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Community rankings + developer hub side panel */}
        <div className="panel-row" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
          {/* Leaderboards */}
          <div className="glass-card" style={{ padding: 16 }}>
            <h4 className="panel-title">Community Rankings</h4>
            <div className="tourney-table">
              {RANKINGS.map((r) => (
                <div key={r.rank} className="tourney-row">
                  <span className="rank-cell">{r.badge || '·'}</span>
                  <span className="tourney-name">{r.name}</span>
                  <span className="tourney-score">{r.score}</span>
                  <span className="rank-cell">#{r.rank}</span>
                </div>
              ))}
            </div>
            <div className="panel-sub">
              Boards: Best Indie · Best Retro · Best Mobile · Best Family · Best AR
            </div>
          </div>

          {/* Developer hub */}
          <div className="glass-card" style={{ padding: 16 }}>
            <h4 className="panel-title">Developer Hub</h4>
            <div className="tourney-table">
              {DEVELOPERS.map((d) => (
                <div key={d.handle} className="tourney-row">
                  <span className="tourney-name">{d.handle}</span>
                  <span className="tourney-score">{d.display}</span>
                  <span className="tourney-prize">{d.published} titles</span>
                  <span className={`badge ${d.verified ? 'badge-ok' : 'badge-std'}`}>{d.verified ? 'Verified' : 'Unverified'}</span>
                </div>
              ))}
            </div>
            <Link href="/arcade/submit" className="btn-gold">Submit a Game</Link>
          </div>
        </div>

        {/* Achievements strip */}
        <div className="glass-card" style={{ padding: 14 }}>
          <h4 className="panel-title">Achievements</h4>
          <div className="badge-row">
            {ACHIEVEMENTS.map((a) => (
              <div key={a.name} className="badge-cell">
                <span className="badge-ico">{a.icon}</span>
                <span className="badge-name">{a.name}</span>
                <span className="badge-req">{a.req}</span>
              </div>
            ))}
          </div>
        </div>
      </PageFrame>
    </>
  );
}
