'use client';

import Link from 'next/link';
import AuraBattle from '../../../../components/AuraBattle';

export default function AuraBattlePage() {
  return (
    <>
      <section style={{ maxWidth: 980, margin: '0 auto', padding: '16px 16px 40px' }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/gaming/aura-champions/" style={{ color: 'var(--muted, #5b6470)', textDecoration: 'none' }}>
            ← Back to Aura Champions
          </Link>
          <Link href="/gaming/" style={{ color: 'var(--muted, #5b6470)', textDecoration: 'none' }}>
            Gaming dashboard →
          </Link>
        </div>
        <h1 style={{ fontSize: 22, margin: '12px 0 4px' }}>Aura Champions — 3v3 Battle</h1>
        <p style={{ color: 'var(--muted, #5b6470)', margin: '0 0 16px' }}>
          Pick 3 monsters per side, then fight turn-based: initiative by ATK, attack/defend, HP, defeat & victory.
          Browser prototype — no multiplayer, NFC, or AR in this build.
        </p>
        <AuraBattle />
      </section>
    </>
  );
}
