import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';

import CommandDeck from './CommandDeck';
import type { TelemetryVenture } from '../lib/useKdcTelemetry';

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const rows: TelemetryVenture[] = [
  { id: 'a', title: 'Alpha', health: 90, projects: 2, agents: 1, metricLabel: 'X', metricValue: '1' },
  { id: 'b', title: 'Beta', health: 100, projects: 4, agents: 3, metricLabel: 'Y', metricValue: '2' },
];

function stubSupabaseOk() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  process.env.NEXT_PUBLIC_SUPABASE_TABLE = 'venture_dashboard_metrics';
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: async () => rows,
      } as unknown as Response)
    )
  );
}

function stubSupabaseEmpty() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  process.env.NEXT_PUBLIC_SUPABASE_TABLE = 'venture_dashboard_metrics';
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, json: async () => [] } as unknown as Response))
  );
}

function stubSupabaseDown() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  process.env.NEXT_PUBLIC_SUPABASE_TABLE = 'venture_dashboard_metrics';
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('network down'))));
}

async function renderAndSettle() {
  await act(async () => {
    root.render(<CommandDeck />);
  });
  // Let the telemetry effect's async chain settle.
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

function badgeText(): string {
  const el = container.querySelector('.kd-tel-badge');
  return el ? el.textContent || '' : '';
}

function metricTexts(): string[] {
  return Array.from(container.querySelectorAll('.kd-canvas-metrics > span')).map(
    (s) => s.textContent || ''
  );
}

describe('CommandDeck telemetry badge (M2 reliability)', () => {
  it('shows FALLBACK when Supabase returns zero rows', async () => {
    stubSupabaseEmpty();
    await renderAndSettle();
    expect(badgeText()).toContain('FALLBACK');
    expect(badgeText()).not.toContain('LIVE');
  });

  it('shows FALLBACK when Supabase rejects (source unavailable)', async () => {
    stubSupabaseDown();
    await renderAndSettle();
    expect(badgeText()).toContain('FALLBACK');
  });

  it('shows LIVE and aggregates when Supabase returns rows', async () => {
    stubSupabaseOk();
    await renderAndSettle();
    expect(badgeText()).toContain('LIVE');
    expect(badgeText()).not.toContain('FALLBACK');
    const m = metricTexts().join('|');
    // 95 health -> 0.95/10; projects 6; ventures 2
    expect(m).toContain('0.95/10');
    expect(m).toContain('6');
    expect(m).toContain('2');
  });

  it('never renders privileged n8n/OS URLs even when live', async () => {
    stubSupabaseOk();
    await renderAndSettle();
    expect(container.innerHTML).not.toContain('127.0.0.1:8090');
    expect(container.innerHTML).not.toContain('5678');
  });
});