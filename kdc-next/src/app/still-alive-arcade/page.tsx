'use client';

import Link from 'next/link';
import { useState } from 'react';
import PageFrame from '../../components/PageFrame';
import GlassCard from '../../components/GlassCard';
import HeroBanner from '../../components/HeroBanner';
import SectionHeader from '../../components/SectionHeader';
import ImpactBar from '../../components/ImpactBar';

const cardStyle = { textDecoration: 'none', color: 'inherit' };

// --- Still Alive Arcade catalog seed (static data; backed by arcade-mvp.sql in prod) ---

const RETRO: Array<{ title: string; developer: string; year: number; genre: string; playable: boolean; platform: string; rating: string }> = [
  { title: 'Pac-Man', developer: 'Namco', year: 1980, genre: 'Arcade', playable: true, platform: 'Browser / Arcade', rating: '4.8' },
  { title: 'Galaga', developer: 'Namco', year: 1981, genre: 'Shooter', playable: true, platform: 'Arcade / Console', rating: '4.7' },
  { title: 'Street Fighter II', developer: 'Capcom', year: 1991, genre: 'Fighting', playable: true, platform: 'Arcade / Console', rating: '4.9' },
  { title: 'Metal Slug', developer: 'Konami', year: 1996, genre: 'Action', playable: true, platform: 'Arcade / Console', rating: '4.8' },
];

const BROWSER: Array<{ title: string; url: string; single: boolean; multi: boolean; safe: boolean }> = [
  { title: 'Krunker', url: 'https://www.krunker.io/', single: true, multi: true, safe: true },
  { title: 'Shell Shockers', url: 'https://www.shellshockio.com/', single: true, multi: true, safe: true },
  { title: 'Townscaper', url: 'https://www.townscaper.com/', single: true, multi: false, safe: true },
  { title: 'GeoGuessr', url: 'https://www.geoguessr.com/', single: true, multi: true, safe: true },
];

const MOBILE: Array<{ title: string; store: string; genre: string; mon: string }> = [
  { title: 'Jelly Splash', store: 'App Store / Play', genre: 'Puzzle', mon: 'Freemium' },
  { title: 'Neon Glide', store: 'App Store / Play', genre: 'Arcade', mon: 'Ads + IAP' },
  { title: 'Card Clash', store: 'App Store / Play', genre: 'Card', mon: 'Paid + Consumables' },
  { title: 'NFC Arena', store: 'App Store / Play', genre: 'AR Card', mon: 'In-app purchases' },
];

const ARXR: Array<{ title: string; subtype: string; nfc: boolean; summon: boolean; tactical: boolean; tournament: boolean }> = [
  { title: 'Aura Champions', subtype: 'AR Card Game', nfc: true, summon: true, tactical: true, tournament: true },
  { title: 'Pixel Bloom', subtype: 'AR Exploration', nfc: false, summon: false, tactical: false, tournament: false },
  { title: 'Arena Scope', subtype: 'Location Based', nfc: true, summon: false, tactical: true, tournament: true },
  { title: 'Spectral Drift', subtype: 'Mixed Reality', nfc: false, summon: false, tactical: true, tournament: false },
];

const KIDS: Array<{ title: string; age: string; edu: string[]; badges: { coppa: boolean; parent: boolean; nochat: boolean; edu: boolean } }> = [
  { title: 'Story Circle', age: '5-8', edu: ['Reading', 'Creativity'], badges: { coppa: true, parent: true, nochat: true, edu: true } },
  { title: 'Math Galaxy', age: '8-12', edu: ['STEM', 'Puzzle'], badges: { coppa: true, parent: true, nochat: true, edu: true } },
  { title: 'Eco Quest', age: '9-12', edu: ['STEM', 'Creativity'], badges: { coppa: true, parent: true, nochat: true, edu: true } },
  { title: 'Verse Verse', age: '5-8', edu: ['Reading'], badges: { coppa: true, parent: true, nochat: true, edu: true } },
];

const FEATURED = [
  {
    title: 'Aura Champions',
    subtype: 'KDC Original',
    meta: 'NFC card · AR summoning · tactical 3v3',
    stat: 'Trinity convergence · 12.5K players',
    cta: 'Enter Arena',
  },
  {
    title: 'Indie Spotlight of the Month',
    subtype: 'Community Pick',
    meta: 'Hand-picked indie browser arcade experiment',
    stat: 'Curated monthly, zero entry barrier',
    cta: 'Inspect',
  },
  {
    title: 'Retro Revival Title',
    subtype: 'Preservation Watch',
    meta: 'Still-playable classic salvaged for the modern web',
    stat: '4 playable titles in the floor',
    cta: 'Inspect',
  },
  {
    title: 'Community Favorite',
    subtype: 'Top Vote',
    meta: 'Highest community score on the floor this cycle',
    stat: 'Ranked on Best AR / Best Retro',
    cta: 'Inspect',
  },
];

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

// --- page ---

export default function StillAliveArcadePage() {
  const [q, setQ] = useState('');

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
        badge="Directory v1.0"
      >
        {/* Search + quick filter pills */}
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
            {[
              { label: 'Featured', value: 'featured' },
              { label: 'Retro', value: 'retro' },
              { label: 'Browser', value: 'browser' },
              { label: 'Mobile', value: 'mobile' },
              { label: 'AR / XR', value: 'ar' },
              { label: 'Kids Arcade', value: 'kids' },
              { label: 'Modding', value: 'modding' },
            ].map((p) => (
              <button key={p.value} className="filter-pill">
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playable now — first playable arcade title (M4.1) */}
        <div className="card-grid" style={{ marginBottom: 16 }}>
          <Link href="/gaming/still-alive-arcade/play/" style={cardStyle}>
            <GlassCard corner="KDCI" hero="🎯" title="Dodge &amp; Collect" meta="Playable — first arcade title" stats={[['Score', 'local best'], ['Controls', '←/→ or drag'], ['Goal', 'survive + collect']]} progress={100}>
              <div className="glass-card-actions">
                <span className="btn-gold">Play now →</span>
              </div>
            </GlassCard>
          </Link>
        </div>

        {/* Featured spotlight strip */}
        <div className="card-grid featured-strip">
          {FEATURED.map((f) => (
            <Link key={f.title} href={`/gaming/aura-champions/`} style={cardStyle}>
              <GlassCard corner="KDCI" title={f.title} meta={f.subtype}>
                <span className="glass-card-badge" style={{ background: 'rgba(212,175,55,0.16)', color: '#d4af37' }}>
                  {f.subtype}
                </span>
                <div className="glass-card-meta">{f.meta}</div>
                <div className="glass-card-note">{f.stat}</div>
                <div className="glass-card-actions">
                  <a className="btn-gold">{f.cta}</a>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        {/* Category directory + filterable grid */}
        <div className="panel-row">
          <div className="glass-card" style={{ padding: 14 }}>
            <h4 className="panel-title">Category Directory</h4>
            <div className="filter-chips">
              {[
                { label: 'All', active: true },
                { label: 'Retro Classic', value: 'retro' },
                { label: 'Browser', value: 'browser' },
                { label: 'Mobile Arcade', value: 'mobile' },
                { label: 'AR / XR', value: 'ar' },
                { label: 'Kids Arcade', value: 'kids' },
                { label: 'Modding', value: 'modding' },
              ].map((c) => (
                <button
                  key={c.label}
                  className={`chip ${c.active ? 'chip-active' : ''}`}
                  onClick={() => {}}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid — retro */}
          <div className="glass-card catalog-col">
            <h4 className="panel-title">Retro Classics</h4>
            <div className="catalog-table">
              {RETRO.map((r) => (
                <div key={r.title} className="catalog-row">
                  <span className="catalog-title">{r.title}</span>
                  <span className="catalog-cell">{r.developer}</span>
                  <span className="catalog-cell">{r.year}</span>
                  <span className="catalog-cell">{r.genre}</span>
                  <span className={`badge ${r.playable ? 'badge-ok' : 'badge-std'}`}>{r.playable ? 'Active' : 'Standby'}</span>
                  <span className="catalog-cell">{r.platform}</span>
                  <span className="catalog-cell">{r.rating}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Catalog grid — browser */}
          <div className="glass-card catalog-col">
            <h4 className="panel-title">Browser Games</h4>
            <div className="catalog-table">
              {BROWSER.map((b) => (
                <div key={b.title} className="catalog-row">
                  <span className="catalog-title">{b.title}</span>
                  <span className="catalog-cell">{b.url}</span>
                  <span className="catalog-cell">{b.single ? '1P' : ''}</span>
                  <span className="catalog-cell">{b.multi ? 'MP' : ''}</span>
                  <span className={`badge ${b.safe ? 'badge-ok' : 'badge-std'}`}>{b.safe ? 'Safe' : ''}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Catalog grid — mobile */}
          <div className="glass-card catalog-col">
            <h4 className="panel-title">Mobile Arcade</h4>
            <div className="catalog-table">
              {MOBILE.map((m) => (
                <div key={m.title} className="catalog-row">
                  <span className="catalog-title">{m.title}</span>
                  <span className="catalog-cell">{m.store}</span>
                  <span className="catalog-cell">{m.genre}</span>
                  <span className="catalog-cell">{m.mon}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Catalog grid — AR / XR */}
          <div className="glass-card catalog-col">
            <h4 className="panel-title">AR / XR Arcade</h4>
            <div className="catalog-table">
              {ARXR.map((a) => (
                <div key={a.title} className="catalog-row">
                  <span className="catalog-title">{a.title}</span>
                  <span className="catalog-cell">{a.subtype}</span>
                  <span className={`badge badge-ok`}>NFC {a.nfc ? '✔' : ''}</span>
                  <span className={`badge badge-ok`}>Summon {a.summon ? '✔' : ''}</span>
                  <span className={`badge badge-ok`}>3v3 {a.tactical ? '✔' : ''}</span>
                  <span className={`badge badge-ok`}>Tournament {a.tournament ? '✔' : ''}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Catalog grid — Kids Arcade */}
          <div className="glass-card catalog-col" style={{ gridColumn: 'span 2' }}>
            <h4 className="panel-title">Kids Arcade</h4>
            <div className="catalog-table">
              {KIDS.map((k) => (
                <div key={k.title} className="catalog-row">
                  <span className="catalog-title">{k.title}</span>
                  <span className="catalog-cell">{k.age}</span>
                  <span className="catalog-cell">{k.edu.join(', ')}</span>
                  <span className="catalog-cell">
                    {k.badges.coppa ? 'COPPA' : ''}
                    {k.badges.parent ? 'Parent' : ''}
                    {k.badges.nochat ? 'No-Chat' : ''}
                    {k.badges.edu ? 'Edu' : ''}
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
            <Link href="/arcade/submit" style={cardStyle}>
              <a className="btn-gold">Submit a Game</a>
            </Link>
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
