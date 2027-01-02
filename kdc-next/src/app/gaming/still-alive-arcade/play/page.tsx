'use client';

import Link from 'next/link';
import DodgeCollectCanvas from '../../../../components/DodgeCollectCanvas';

export default function StillAlivePlayPage() {
  return (
    <>
      <section style={{ maxWidth: 720, margin: '0 auto', padding: '16px 16px 40px' }}>
        <Link href="/still-alive-arcade/" style={{ color: 'var(--muted, #5b6470)', textDecoration: 'none' }}>
          ← Back to Arcade
        </Link>
        <h1 style={{ fontSize: 22, margin: '12px 0 4px' }}>Still Alive Arcade — Dodge &amp; Collect</h1>
        <p style={{ color: 'var(--muted, #5b6470)', margin: '0 0 16px' }}>
          First playable Still Alive Arcade title (M4.1). Avoid obstacles, collect coins, chase your best score.
        </p>
        <DodgeCollectCanvas />
      </section>
    </>
  );
}
