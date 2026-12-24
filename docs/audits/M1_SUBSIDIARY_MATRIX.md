# M1 Subsidiary Matrix — KDCI Milestone 1

Baseline `rc1` @ `4a4a37e`. Each division: route, distinct identity, gaming inclusions, PTA status, Gooniversity separation.

| Division | Identity / purpose | Canonical route | Experiential route | Gaming sub-routes | Status |
|---|---|---|---|---|---|
| KDCI Corporate | Parent-company dashboard | `/` | — | — | Needs repair (currently travel-flavored "Welcome back, Innovator") |
| Vagary Index | Travel intelligence / discovery index | /ventures/vagary-index | /travel-index/ | — | Experiential exists; canonical is generic card |
| KingDesignShoeCo (KDSCO) | Footwear studio / marketplace | /ventures/kingdesignshoeco | /shoe-brand/ | — | Experiential exists; canonical generic |
| Seven Minute Story Sessions | Children's video/story library | /ventures/seven-minute-story-sessions | /kids-channel/ | — | Experiential exists; canonical generic |
| KingDesignQollective (Quantum Wearables) | Wearable tech showcase | /ventures/kingdesignqollective | /quantum-wearables/ | — | Experiential exists; canonical generic |
| BreightColletive (Innovation Hub) | Innovation / R&D showcase | /ventures/breightcolletive | /innovation-hub/ | — | Experiential exists; canonical generic |
| Still Alive Arcade | Arcade / gaming hub | /ventures/still-alive-arcade | /still-alive-arcade/ | /gaming/still-alive-arcade **MISSING** | Flat exists; gaming sub-link dead |
| KDCI reclamation and restoration (E-waste) | Recycling / sustainability | /ventures/kdci-reclamation-restoration | /ewaste-recycling/ | — | Experiential exists; canonical generic |
| KDCI Gaming | Gaming division (parent of arcade + aura) | — (no division route) | — | /gaming/ (has Aura + a dead Still-Alive link) | Division page exists; must be a first-class entry; fix dead link |
| PTA Business Suite | Healthcare software (visits, invoicing, mileage, tax, credentials) | /tma/ (TMA) | — | — | Page exists but NO entry point from dashboard/sidebar |
| Gooniversity | Separate (excluded from KDCI) | /gooniversity/ | — | — | Correctly not linked from KDCI |

## Special requirements

- KDCI Gaming must contain both Aura Champions and Still Alive Arcade. Currently `/gaming/` lists both, but the Still Alive Arcade CTA targets the missing `/gaming/still-alive-arcade`.
- Gooniversity remains completely separate — not linked from KDCI (verified: only its own test references it).
- PTA core areas (visit tracking, invoicing, mileage, tax estimates, credential management) are inventoried as existing in `src/components/tma/`; no dashboard entry yet.

## Gaps summary

1. No first-class `/gaming` entry in sidebar/dashboard/nav.
2. `/gaming/still-alive-arcade` dead link (P0).
3. No PTA/TMA entry point from the corporate dashboard or sidebar.
4. Canonical `/ventures/<id>` pages are generic cards, not the subsidiary experiences; the real experiences live on flat routes. Two-content model needs a decision (reconcile, or make /ventures/<id> the real experience).
5. Root homepage is travel-flavored, not corporate-KDCI (identity mismatch).
