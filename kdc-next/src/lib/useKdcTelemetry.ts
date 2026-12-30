'use client';

// (b) live telemetry for the static-exported deck — SUPABASE-ONLY (browser-safe, M2).
// The only public data path is Supabase REST with a publishable/anon key + RLS.
// Privileged integrations (OS API /dashboard, n8n status webhook) are intentionally
// NOT fetched from the browser: their URLs/secrets must not ship in a static bundle.
// On empty/failed Supabase -> typed fallback (source:'fallback', offline:true) and the
// UI shows ● FALLBACK · OFFLINE.

import { useEffect, useState } from 'react';

export interface TelemetryVenture {
  id: string;
  title: string;
  health: number;
  projects: number;
  agents: number;
  metricLabel: string;
  metricValue: string;
}

export interface TelemetryPayload {
  generatedAt: string;
  source: 'live' | 'fallback';
  offline: boolean;
  collective: { healthAvg: number; projects: number; agents: number; ventures: number };
  ventures: TelemetryVenture[];
  n8n: { configured: boolean; status: string | null; lastUpdated: string | null } | null;
  note?: string;
}

const TIMEOUT = 3000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  let t: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    p,
    new Promise<null>((resolve) => { t = setTimeout(() => resolve(null), ms); }),
  ]).finally(() => { if (t) clearTimeout(t); });
}

// Typed illustrative fallback (mirrors the committed registry).
function buildFallback(): TelemetryPayload {
  const ventures: TelemetryVenture[] = [
    { id: 'travel-index', title: 'The Vagary Index', health: 97, projects: 4, agents: 2, metricLabel: 'INDEXED ROUTES', metricValue: '142 CITIES' },
    { id: 'shoe-brand', title: 'King Design Footwear', health: 94, projects: 6, agents: 3, metricLabel: 'ACTIVE SKUs', metricValue: '12' },
    { id: 'game-design', title: 'Aura Champions & Sim', health: 96, projects: 8, agents: 4, metricLabel: 'ACTIVE GAMES', metricValue: '9' },
    { id: 'kids-channel', title: '7-Minute Story Sessions', health: 98, projects: 5, agents: 2, metricLabel: 'STORIES', metricValue: '48' },
    { id: 'innovation-hub', title: 'IP Foundry & Gooniversity', health: 95, projects: 7, agents: 3, metricLabel: 'PATENTS', metricValue: '23' },
    { id: 'ewaste-recycling', title: 'E-Waste & Treasury', health: 99, projects: 3, agents: 2, metricLabel: 'T COLLECTED', metricValue: '12,540 T' },
    { id: 'quantum-wearables', title: 'Quantum Wearables 3.0', health: 96, projects: 6, agents: 4, metricLabel: 'QUBITS ONLINE', metricValue: '1.2M' },
    { id: 'still-alive-arcade', title: 'Still Alive Arcade', health: 97, projects: 10, agents: 3, metricLabel: 'ACTIVE TITLES', metricValue: '34' },
  ];
  return {
    generatedAt: new Date().toISOString(),
    source: 'fallback',
    offline: true,
    collective: {
      healthAvg: Math.round(ventures.reduce((s, v) => s + v.health, 0) / ventures.length),
      projects: ventures.reduce((s, v) => s + v.projects, 0),
      agents: ventures.reduce((s, v) => s + v.agents, 0),
      ventures: ventures.length,
    },
    ventures,
    n8n: null,
    note: 'Illustrative values (no telemetry source configured or reachable).',
  };
}

// Maps raw PostgREST rows to the dashboard contract.
// The public table keys rows on `slug`, not `id`, so the mapping must not assume id.
export function mapTelemetryRows(rows: any[]): TelemetryVenture[] {
  return rows.map((r) => ({
    id: String(r.slug ?? r.id ?? ''),
    title: String(r.title ?? r.slug ?? ''),
    health: Number(r.health ?? 0),
    projects: Number(r.projects ?? 0),
    agents: Number(r.agents ?? 0),
    metricLabel: String(r.metric_label ?? 'METRIC'),
    metricValue: String(r.metric_value ?? ''),
  }));
}

async function fetchSupabase(): Promise<TelemetryVenture[] | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const table = process.env.NEXT_PUBLIC_SUPABASE_TABLE || 'venture_dashboard_metrics';
  if (!url || !key) return null;
  try {
    const res = await withTimeout(
      fetch(`${url.replace(/\/$/, '')}/rest/v1/${table}?select=slug,title,health,projects,agents,metric_label,metric_value&limit=50`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      }),
      TIMEOUT,
    );
    if (!res) return null;
    const rows = (await res.json()) as any[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return mapTelemetryRows(rows);
  } catch {
    return null;
  }
}

// Pure decision: Supabase rows (non-empty) -> LIVE; otherwise typed FALLBACK.
// Exported for M2 reliability tests (empty DB / failure both resolve to fallback).
export function resolveTelemetry(db: TelemetryVenture[] | null): TelemetryPayload {
  if (db && db.length > 0) {
    return {
      generatedAt: new Date().toISOString(),
      source: 'live',
      offline: false,
      collective: {
        healthAvg: Math.round(db.reduce((s, v) => s + v.health, 0) / db.length),
        projects: db.reduce((s, v) => s + v.projects, 0),
        agents: db.reduce((s, v) => s + v.agents, 0),
        ventures: db.length,
      },
      ventures: db,
      n8n: null,
    };
  }
  return buildFallback();
}

export function useKdcTelemetry() {
  const [data, setData] = useState<TelemetryPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Supabase is the ONLY browser data source (publishable key + RLS).
        const db = await fetchSupabase();
        if (cancelled) return;
        setData(resolveTelemetry(db));
      } catch {
        if (!cancelled) setData(buildFallback());
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { data, loading };
}
