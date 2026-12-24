# M1 Responsive Findings — KDCI Milestone 1

Baseline `rc1` @ `4a4a37e`. Target widths: 375 (narrow mobile), 411 (Razr WebView baseline), 768 (tablet), 1440 (desktop).

## Known structural facts (from audit)

- No mobile nav component. Sidebar stacks inline at ≤860px (`.app-sidebar { position:relative; height:auto }`). No hamburger/drawer → M1-006.
- Root dashboard: hero-grid collapses to 1 col at ≤560px; analytics-grid 1 col at ≤860px; hero-banner stacks at ≤640px. Reasonably responsive.
- Command palette: `width:min(580px,92vw)`, `height:min(80vh,900px)`, results flex-scroll — verified responsive earlier (rows ~60px, scrollable).
- Spatial canvas: fixed full-viewport; touch-action none; radar branch <768 (Razr innerWidth 411).

## Not yet measured at each viewport (to be done in Stage 5)

- 375 / 411 / 768 / 1440 sweeps for: nav access, card clickability, horizontal overflow, text readability, touch targets, overlay open/close, image load, fatal JS.

These will be captured during implementation/verification. No findings recorded yet beyond the structural mobile-nav gap (M1-006) and the verified responsive command palette.

## Repair backlog
- P1: M1-006 mobile nav (enables clean responsive nav verification).
- P2: run the 4-width sweep and log any overflow/clipping.
