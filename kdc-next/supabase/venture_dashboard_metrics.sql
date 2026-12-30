-- KDCI M2: telemetry schema + RLS draft (for review — NOT applied).
-- Target project: ytqsohzmtcaqyldjgdxo
-- Applied only after: schema review, then anonymous-access tests pass.
--
-- Design rule: the browser gets a publishable key and therefore can read anything
-- that RLS permits. So the private telemetry table is deny-by-default with no
-- policies for anon/authenticated, and every browser-facing read is a separate,
-- explicitly public object. The two are never merged into one table.

-- ---------------------------------------------------------------------------
-- 1. PRIVATE telemetry: server-side writes only, no browser read path.
-- ---------------------------------------------------------------------------
create table if not exists public.venture_telemetry_private (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  health       numeric(5,2) not null check (health between 0 and 100),
  projects     integer not null default 0 check (projects >= 0),
  agents       integer not null default 0 check (agents >= 0),
  metric_label text,
  metric_value text,
  updated_at   timestamptz not null default now()
);

comment on table public.venture_telemetry_private is
  'Private telemetry. Never expose to browser clients; service_role writes only.';

-- Keep updated_at honest on writes.
create or replace function public.kdc_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists kdc_touch_updated_at on public.venture_telemetry_private;
create trigger kdc_touch_updated_at
  before update on public.venture_telemetry_private
  for each row execute function public.kdc_touch_updated_at();

-- RLS on, zero policies: default deny for every role not explicitly granted.
alter table public.venture_telemetry_private enable row level security;

-- Drop any permissive policy that might exist from an earlier experiment.
drop policy if exists "private read" on public.venture_telemetry_private;
drop policy if exists "private write" on public.venture_telemetry_private;

-- Revoke everything from browser roles, then grant only to the service role.
revoke all on public.venture_telemetry_private from anon, authenticated;
grant select, insert, update, delete on public.venture_telemetry_private to service_role;

-- ---------------------------------------------------------------------------
-- 2. PUBLIC dashboard metrics: the ONLY object an anonymous browser may read.
--    Deliberately separate dataset. Approved columns only; no private fields.
-- ---------------------------------------------------------------------------
create table if not exists public.venture_dashboard_metrics (
  slug         text primary key,
  title        text not null,
  health       numeric(5,2) not null check (health between 0 and 100),
  projects     integer not null default 0 check (projects >= 0),
  agents       integer not null default 0 check (agents >= 0),
  metric_label text,
  metric_value text,
  is_published boolean not null default false,
  updated_at   timestamptz not null default now()
);

comment on table public.venture_dashboard_metrics is
  'Public dashboard metrics. Read-only for anon/authenticated when is_published = true.';

alter table public.venture_dashboard_metrics enable row level security;

-- Public: read published rows only.
drop policy if exists "public read published metrics" on public.venture_dashboard_metrics;
create policy "public read published metrics"
  on public.venture_dashboard_metrics
  for select
  to anon, authenticated
  using (is_published = true);

-- No insert/update/delete policies: writes are service_role only.
revoke insert, update, delete on public.venture_dashboard_metrics from anon, authenticated;
grant select on public.venture_dashboard_metrics to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Seed the 8 current ventures as unpublished until reviewed.
--    The dashboard should show FALLBACK until is_published = true.
-- ---------------------------------------------------------------------------
insert into public.venture_dashboard_metrics
  (slug, title, health, projects, agents, metric_label, metric_value, is_published)
values
  ('travel-index',            'The Vagary Index',           97, 4, 2, 'INDEXED ROUTES', '142 CITIES', false),
  ('shoe-brand',              'King Design Footwear',        94, 6, 3, 'ACTIVE SKUs',    '12',         false),
  ('game-design',             'Aura Champions & Sim',        96, 8, 4, 'ACTIVE GAMES',   '9',          false),
  ('kids-channel',            '7-Minute Story Sessions',     98, 5, 2, 'STORIES',        '48',         false),
  ('innovation-hub',          'IP Foundry & Gooniversity',   95, 7, 3, 'PATENTS',        '23',         false),
  ('ewaste-recycling',        'E-Waste & Treasury',          99, 3, 2, 'T COLLECTED',    '12,540 T',   false),
  ('quantum-wearables',       'Quantum Wearables 3.0',       96, 6, 4, 'QUBITS ONLINE',  '1.2M',       false),
  ('still-alive-arcade',      'Still Alive Arcade',          97, 10,3, 'ACTIVE TITLES',  '34',         false)
on conflict (slug) do update
  set title        = excluded.title,
      health       = excluded.health,
      projects     = excluded.projects,
      agents       = excluded.agents,
      metric_label = excluded.metric_label,
      metric_value = excluded.metric_value;

-- ---------------------------------------------------------------------------
-- 4. Verification (run before enabling live data).
--
--    Expect: [] (empty array), not rows, for anon on the private table.
--    Expect: 0 rows on the public table while everything is unpublished.
--    Expect: 8 rows after setting is_published = true.
--
--    curl -s -H "apikey: $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" \
--         -H "Authorization: Bearer $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" \
--         "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/venture_telemetry_private?select=*"
--    -> must be [] or 401/403. Any rows here means RLS is misconfigured; stop.
--
--    curl -s ".../rest/v1/venture_dashboard_metrics?select=slug,health" \
--    -> must be [] while unpublished, 8 rows after publishing.
--
--    Negative write test (must be denied):
--    curl -s -X POST ".../rest/v1/venture_dashboard_metrics" \
--         -H "Content-Type: application/json" \
--         -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
--         -d '{"slug":"x","title":"x","health":1}'
--    -> must be 401/403 or a permission error, never a 201.
-- ---------------------------------------------------------------------------