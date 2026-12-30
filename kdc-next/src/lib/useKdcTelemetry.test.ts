import { describe, it, expect } from 'vitest';
import { resolveTelemetry, type TelemetryVenture } from './useKdcTelemetry';

const rows: TelemetryVenture[] = [
  { id: 'a', title: 'A', health: 90, projects: 2, agents: 1, metricLabel: 'X', metricValue: '1' },
  { id: 'b', title: 'B', health: 100, projects: 4, agents: 3, metricLabel: 'Y', metricValue: '2' },
];

describe('resolveTelemetry (M2 reliability)', () => {
  it('returns LIVE with correct aggregates when Supabase returns rows', () => {
    const p = resolveTelemetry(rows);
    expect(p.source).toBe('live');
    expect(p.offline).toBe(false);
    expect(p.n8n).toBeNull();
    expect(p.collective.ventures).toBe(2);
    expect(p.collective.projects).toBe(6);
    expect(p.collective.agents).toBe(4);
    expect(p.collective.healthAvg).toBe(95); // (90+100)/2
  });

  it('returns FALLBACK for empty array (empty database)', () => {
    const p = resolveTelemetry([]);
    expect(p.source).toBe('fallback');
    expect(p.offline).toBe(true);
    expect(p.n8n).toBeNull();
  });

  it('returns FALLBACK for null (fetch failed/unconfigured)', () => {
    const p = resolveTelemetry(null);
    expect(p.source).toBe('fallback');
    expect(p.offline).toBe(true);
    expect(p.ventures.length).toBeGreaterThan(0); // illustrative rows present
  });
});

describe('no privileged public URLs in the browser telemetry hook (M2 security)', () => {
  it('does not reference OS API or n8n webhook NEXT_PUBLIC endpoints', async () => {
    const src = await import('fs').then((fs) => fs.readFileSync('src/lib/useKdcTelemetry.ts', 'utf8'));
    expect(src).not.toContain('NEXT_PUBLIC_OS_API');
    expect(src).not.toContain('NEXT_PUBLIC_KDCI_N8N_STATUS_WEBHOOK');
    expect(src).not.toContain('fetchN8n');
    expect(src).not.toContain('fetchOsSummary');
    // Supabase is the allowed public source
    expect(src).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(src).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  });
});
