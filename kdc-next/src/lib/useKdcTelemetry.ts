'use client';

// useKdcTelemetry — (b) live telemetry for the static-exported deck.
// Fetches read-only sources client-side in priority order:
//   1) Supabase REST (KDCI_SUPABASE_URL + ANON_KEY) for venture metrics
//   2) OS API (NEXT_PUBLIC_OS_API /dashboard) for aggregate counts
//   3) n8n status webhook (KDCI_N8N_STATUS_WEBHOOK) when configured
// Falls back to typed illustrative values (source:'fallback', offline:true) when
// unconfigured or unreachable, with a visible OFFLINE/FALLBACK badge in the UI.
// No server route is used so this works with `output: export` static builds.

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

async function fetchSupabase(): Promise<TelemetryVenture[] | null> {
  const url = process.env.NEXT_PUBLIC_KDCI_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_KDCI_SUPABASE_ANON_KEY;
  const table = process.env.NEXT_PUBLIC_KDCI_SUPABASE_TABLE || 'venture_telemetry';
  if (!url || !key) return null;
  try {
    const res = await withTimeout(
      fetch(`${url.replace(/\/$/, '')}/rest/v1/${table}?select=id,title,health,projects,agents,metric_label,metric_value&limit=50`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      }),
      TIMEOUT,
    );
    if (!res) return null;
    const rows = (await res.json()) as any[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title ?? r.id),
      health: Number(r.health ?? 0),
      projects: Number(r.projects ?? 0),
      agents: Number(r.agents ?? 0),
      metricLabel: String(r.metric_label ?? 'METRIC'),
      metricValue: String(r.metric_value ?? ''),
    }));
  } catch {
    return null;
  }
}

async function fetchOsSummary(): Promise<{ projects: number; agents: number; ventures: number } | null> {
  const base = process.env.NEXT_PUBLIC_OS_API || 'http://127.0.0.1:8090/api/v1';
  try {
    const res = await withTimeout(fetch(`${base}/dashboard`, { headers: { accept: 'application/json' } }), TIMEOUT);
    if (!res || !res.ok) return null;
    const d = await res.json().catch(() => null);
    if (!d) return null;
    const ventures = d.organizations?.subsidiaries ?? 0;
    const projects = d.projects?.total ?? 0;
    const agents = d.agents?.total ?? 0;
    if (!ventures && !projects && !agents) return null;
    return { ventures, projects, agents };
  } catch {
    return null;
  }
}

async function fetchN8n(): Promise<{ configured: boolean; status: string | null; lastUpdated: string | null } | null> {
  const hook = process.env.NEXT_PUBLIC_KDCI_N8N_STATUS_WEBHOOK;
  if (!hook) return { configured: false, status: null, lastUpdated: null };
  try {
    const res = await withTimeout(fetch(hook, { headers: { accept: 'application/json' } }), TIMEOUT);
    if (!res) return { configured: true, status: 'unreachable', lastUpdated: null };
    const data = await res.json().catch(() => null);
    const status = data && typeof data.status === 'string' ? data.status : data && data.ok === false ? 'error' : 'ok';
    return { configured: true, status, lastUpdated: new Date().toISOString() };
  } catch {
    return { configured: true, status: 'error', lastUpdated: null };
  }
}

export function useKdcTelemetry() {
  const [data, setData] = useState<TelemetryPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [db, os, n8n] = await Promise.all([fetchSupabase(), fetchOsSummary(), fetchN8n()]);
        if (cancelled) return;
        if (db && db.length > 0) {
          setData({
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
            n8n,
          });
        } else {
          const base = buildFallback();
          setData({
            ...base,
            n8n: n8n ?? base.n8n,
            collective: os
              ? { ...base.collective, ventures: os.ventures || base.collective.ventures, projects: os.projects || base.collective.projects, agents: os.agents || base.collective.agents }
              : base.collective,
          });
        }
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
