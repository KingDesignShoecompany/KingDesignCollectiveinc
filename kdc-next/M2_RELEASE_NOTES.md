# KDCI M2 — Release Notes (pre-merge)

Status: **hold point.** Not merged to `main`, not deployed, no Actions secrets added.
`gh-pages` still `afca6b0` (M1 live). `main` still `7a321c5`.

## State
- Branch: `feature/kdci-m2-integrations`
- Branch tip: `1f1da49` at time of writing (see git log for the current
  tip - this file has been edited since, so its own commit is newer).
- Commits ahead of `main` (`7a321c5`): 11 at time of writing; later commits
  are docs-only corrections and one CI addition (`ef316f4`, Supabase
  reachability smoke step).
- Code tip (CI work): `92a84c3`. Later commits (`cd0e43c`, `f5083e6`,
  `1f1da49`) are docs-only corrections; `ef316f4` adds the reachability
  smoke step to the workflow.
- The FF target is whatever `git rev-parse HEAD` returns at ship time; the
  notes cannot pin it without updating themselves on every commit.
- Secrets were added by the owner after this file was last edited; verify
  with `gh secret list` rather than trusting this note.

## Preflight nuance (verified)
Opaque keys carrying a `publishable` or `anon` marker pass silently (exit 0,
`role=unknown`, no warning). Only markerless, role-less opaque keys emit the
non-fatal RLS-only warning (`Warning: key has no publishable/anon marker and no
JWT role claim; relying on RLS alone`) on exit 0. JWT `authenticated` keys exit 0
silently. `service_role` JWTs and `sb_secret` / `service_` keys fail (exit 1).

Live check (executed preflight logic, 5 inputs):
- opaque publishable marker -> exit 0, silent, role=unknown
- markerless role-less opaque -> exit 0, RLS-only warning
- JWT authenticated -> exit 0, silent
- JWT service_role -> exit 1
- sb_secret / service_ -> exit 1
- missing SUPABASE_URL -> exit 1

## Live RLS (project ytqsohzmtcaqyldjgdxo)
- `venture_dashboard_metrics`: RLS on; one SELECT policy for anon/authenticated
  with `qual = (is_published = true)`; no write grants for anon.
- `venture_telemetry_private`: RLS on; 0 policies (deny-by-default); service_role only.
- As anon: private table -> 401; public table while unpublished -> 200 with 0 rows;
  write attempt -> 401.
- After publishing (8 rows, `is_published = true`): public GET -> 200 with 8 rows;
  write attempt -> 401; private still 401.

## Scope notes
- LIVE telemetry is scoped to **canvas telemetry aggregates** (not data-driven
  venture cards); fallback remains the typed illustrative values.
- The public RLS policy is the actual access boundary (the publishable key is
  compiled into the bundle).
- Native/Capacitor (`out-app/`) is a separate track, not a gate on web sign-off.

## To ship (requires you)
1. Add Actions secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (and `SUPABASE_TABLE`
   only if overriding `venture_dashboard_metrics`).
2. Re-confirm RLS (SELECT restricted to `is_published = true`, anon write 401).
3. Fast-forward `main` to `cd0e43c` (the current tip; the notes file is part
   of that commit, so FF includes it), push once, watch for `Preflight OK:
   table=... role=...` before the static export / gh-pages moving off `afca6b0`.
   If you want code-only history, target `92a84c3` instead and keep this note
   on the branch.
