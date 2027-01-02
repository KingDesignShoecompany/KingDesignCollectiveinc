'use client';

import Link from 'next/link';
import { useState } from 'react';
import PageFrame from '../../components/PageFrame';
import GlassCard from '../../components/GlassCard';
import HeroBanner from '../../components/HeroBanner';
import SectionHeader from '../../components/SectionHeader';
import ImpactBar from '../../components/ImpactBar';
import { LEADERBOARD, DAILY_CHALLENGE, GAME_IMPACT } from '../../data/pages';

const cardStyle = { textDecoration: 'none', color: 'inherit' };

const GAMES = [
  {
    href: '/gaming/aura-champions/battle/',
    icon: '🎮',
    badge: 'Playable · prototype',
    title: 'Aura Champions',
    subtitle: '3v3 turn-based battle (browser prototype)',
    meta: 'Build two teams of 3; initiative by ATK; attack/defend; HP; victory/defeat.',
    cta: 'Play 3v3 →',
    note: 'Catalog + AR/NFC identity preserved. Multiplayer, NFC scanning, and AR are NOT operational in this build.',
  },
  {
    href: '/gaming/still-alive-arcade/play/',
    icon: '🎰',
    badge: 'Playable',
    title: 'Still Alive Arcade',
    subtitle: 'Dodge & Collect (browser playable)',
    meta: 'Avoid obstacles, collect coins, chase your best local score.',
    cta: 'Play Dodge & Collect →',
    note: 'One playable title so far. The broader directory (retro/browser/mobile/AR/kids) is catalog-only.',
  },
];

// Catalog-only (not playable in-browser) quick links — labeled honestly.
const CATALOG_ONLY = [
  { href: '/gaming/aura-champions', icon: '🃏', title: 'Aura Champions — Card Catalog', meta: 'Browse the card database (catalog only).' },
  { href: '/gaming/still-alive-arcade', icon: '🕹️', title: 'Still Alive Arcade — Arcade Floor', meta: 'Highlights + full directory (catalog only).' },
];

const TOURNAMENTS = [
  { id: 'serpent-royale', name: 'Serpent Royale', tier: 'Ranked', status: 'Live', prize: '2,000 XP' },
  { id: 'fusion-fever', name: 'Fusion Fever', tier: 'Open', status: 'Open', prize: '1,500 XP' },
  { id: 'wtr-wildfire', name: 'WTR Wildfire', tier: 'Season', status: 'Season', prize: '2,500 XP' },
];

const UPCOMING = [
  { name: 'Arcade Olympian', tier: 'Season', when: 'Starts Sunday' },
  { name: 'NFC Fusion Grand Prix', tier: 'Tournament', when: 'Next month' },
  { name: 'Creator Showcase: Arena X', tier: 'Community', when: 'Seasonal' },
];

export default function GamingDivisionPage() {
  const [q, setQ] = useState('');

  return (
    <>
      <HeroBanner
        kind="controller"
        title="KDCI Gaming"
        subtitle="Arcade division of the King Design Collective"
        badge="Gaming Division"
      />

      <PageFrame title="Gaming Division" subtitle="Aura Champions, Still Alive Arcade, and the games that defined the arcade era.">
        <SectionHeader
          title="Gaming Divisions"
          subtitle="Two live experiences under the KDCI Gaming umbrella."
        />

        <div className="card-grid">
          {GAMES.map((g) => (
            <Link key={g.href} href={g.href} style={cardStyle}>
              <GlassCard corner="KDCI" hero={g.icon} title={g.title} meta={g.meta}>
                <span className="glass-card-badge" style={{ background: 'rgba(212,175,55,0.16)', color: '#d4af37' }}>
                  {g.badge}
                </span>
                <div className="glass-card-meta">{g.subtitle}</div>
                <div className="glass-card-note">{g.meta}</div>
                {g.note && <div className="glass-card-note" style={{ fontSize: 12, opacity: 0.85 }}>{g.note}</div>}
                <div className="glass-card-actions">
                  <a className="btn-gold">{g.cta}</a>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        {/* Catalog-only links — clearly not playable in-browser */}
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', marginBottom: 16 }}>
          {CATALOG_ONLY.map((c) => (
            <Link key={c.href} href={c.href} style={cardStyle}>
              <GlassCard corner="KDCI" hero={c.icon} title={c.title} meta="Catalog only">
                <div className="glass-card-meta">{c.meta}</div>
                <div className="glass-card-actions">
                  <span className="btn-std">Open catalog →</span>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        <div className="panel-row">
          <div className="glass-card" style={{ padding: 18 }}>
            <h4 className="panel-title">Active Tournaments <span className="badge badge-std">Static showcase</span></h4>
            <div className="tourney-table">
              {TOURNAMENTS.map((t) => (
                <div className="tourney-row" key={t.id}>
                  <span className="tourney-name">{t.name}</span>
                  <span className="tourney-tier">{t.tier}</span>
                  <span className={`tourney-status ${t.status}`}>{t.status}</span>
                  <span className="tourney-prize">{t.prize}</span>
                </div>
              ))}
            </div>
            <div className="panel-sub">Illustrative schedule — not live bracket data.</div>
            <Link href="/gaming/tournaments" style={cardStyle}>
              <a className="btn-gold">View All Tournaments</a>
            </Link>
          </div>

          <div className="glass-card" style={{ padding: 18 }}>
            <h4 className="panel-title">Leaderboards <span className="badge badge-std">Static demo</span></h4>
            <div className="tourney-table">
              {LEADERBOARD.slice(0, 10).map((r) => (
                <div className="tourney-row" key={r.rank}>
                  <span className="rank-cell">{r.badge || '·'}</span>
                  <span className="tourney-name">{r.name}</span>
                  <span className="tourney-score">{r.score} pts</span>
                  <span className="rank-cell">#{r.rank}</span>
                </div>
              ))}
            </div>
            <div className="panel-sub">Sample/demo scores — not live player data.</div>
            <Link href="/gaming/leaderboards" style={cardStyle}>
              <a className="btn-gold">Full Leaderboards</a>
            </Link>
          </div>

          <div className="glass-card" style={{ padding: 18 }}>
            <h4 className="panel-title">Daily Challenge</h4>
            <div className="sp-title">{DAILY_CHALLENGE.title}</div>
            <div className="sp-meta">{DAILY_CHALLENGE.detail}</div>
            <button className="btn-gold" disabled title="Coming soon">
              Accept Challenge
            </button>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <h4 className="panel-title">Impact Stats</h4>
          {GAME_IMPACT.map((i) => (
            <ImpactBar key={i.label} label={i.label} pct={i.pct} />
          ))}
        </div>
      </PageFrame>
    </>
  );
}
