'use client';

import Link from 'next/link';
import PageFrame from '../../../components/PageFrame';
import GlassCard from '../../../components/GlassCard';
import HeroBanner from '../../../components/HeroBanner';
import SectionHeader from '../../../components/SectionHeader';
import ImpactBar from '../../../components/ImpactBar';

const cardStyle = { textDecoration: 'none', color: 'inherit' };

// Highlights that bridge the gaming division to the full arcade catalog.
const HIGHLIGHTS = [
  {
    title: 'Retro Classics',
    meta: 'Pac-Man · Galaga · Street Fighter II · Metal Slug',
    cta: 'View catalog',
  },
  {
    title: 'Browser Experiences',
    meta: 'Krunker · Shell Shockers · Townscaper',
    cta: 'View catalog',
  },
  {
    title: 'Active & Indie',
    meta: 'Current arcade directory and upcoming titles',
    cta: 'View catalog',
  },
];

export default function GamingStillAliveArcadePage() {
  return (
    <>
      <HeroBanner
        kind="controller"
        title="Still Alive Arcade"
        subtitle="The arcade floor inside KDCI Gaming — retro classics, browser experiences, and the living arcade directory."
        badge="In KDCI Gaming"
      />

      <PageFrame
        title="Still Alive Arcade"
        subtitle="Games never die. They evolve."
        badge="Gaming Division"
      >
        {/* Playable entry (M4.4) — the one playable browser title */}
        <div className="glass-card" style={{ padding: 16, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '2rem' }}>🎯</span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>Dodge &amp; Collect — playable</div>
            <div className="glass-card-meta" style={{ margin: 0 }}>
              First playable Still Alive Arcade title. Keyboard or touch. (Catalog-only titles below are not playable in-browser.)
            </div>
          </div>
          <Link href="/gaming/still-alive-arcade/play/" className="btn-gold">Play now →</Link>
        </div>

        <SectionHeader
          title="Arcade Floor"
          subtitle="A subset of the full Still Alive Arcade directory, presented within KDCI Gaming."
        />

        <div className="card-grid">
          {HIGHLIGHTS.map((h) => (
            <Link
              key={h.title}
              href="/still-alive-arcade/"
              style={cardStyle}
            >
              <GlassCard corner="KDCI" title={h.title} meta="Catalog">
                <div className="glass-card-meta">{h.meta}</div>
                <div className="glass-card-actions">
                  <span className="btn-gold">{h.cta} →</span>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        <ImpactBar label="Arcade directory" pct={100} value="v1.0" />

        <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link className="btn-gold" href="/still-alive-arcade/">
            Open the full Still Alive Arcade directory →
          </Link>
          <Link className="btn-std" href="/gaming/">
            ← Gaming dashboard
          </Link>
        </div>
      </PageFrame>
    </>
  );
}
