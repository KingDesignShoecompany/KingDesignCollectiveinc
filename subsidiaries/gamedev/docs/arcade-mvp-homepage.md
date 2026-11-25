# STILL ALIVE ARCADE — HOMEPAGE WIRECRAME
# Version: 1.0.0-rc.1
#
# Layout (desktop 1280px / mobile 360px):
#   [kbar+search]  [Dashboard]  [trailing]  [notifications][settings][+AI]
#
#   ╔═══════════════════════════════════════════════════════════╗
#   ║  HERO CARDS — Still Alive Arcade (unified brand)        ║
#   ║  "Games never die. They evolve."                         ║
#   ║  [AR Card Arena][Retro Floor][Browser Park][Mobile Row]  ║
#   ╚═══════════════════════════════════════════════════════════╝
#
#   ╔═══════════════════════════════════════════════════════════╗
#   ║  MAIN CATEGORIES                                        ║
#   ║  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   ║
#   ║  │ Featured     │ │ Retro        │ │ Browser      │   ║
#   ║  │ 3 cards      │ │ 3 cards      │ │ 3 cards      │   ║
#   ║  │ [Aura Champs]│ │ [Pac-Man]    │ │ [Krunker]   │   ║
#   ║  └──────────────┘ └──────────────┘ └──────────────┘   ║
#   ║  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   ║
#   ║  │ AR/XR        │ │ Kids         │ │ Mobile       │   ║
#   ║  │ 3 cards      │ │ 3 cards      │ │ 3 cards      │   ║
#   ║  │ Aura Champs  │ │ [Adventure]  │ │ [Mobile 4x]  │   ║
#   ║  └──────────────┘ └──────────────┘ └──────────────┘   ║
#   ╚═══════════════════════════════════════════════════════════╝
#
#   ╔═══════════════════════════════════════════════════════════╗
#   ║  COMMUNITY STREETS                                      ║
#   ║  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   ║
#   ║  │ Rankings     │ │ Rankings     │ │ Leaderboard  │   ║
#   ║  │ 5 rows       │ │ 5 rows       │ │ (top 10)     │   ║
#   ║  └──────────────┘ └──────────────┘ └──────────────┘   ║
#   ║  [All Rankings][Top Games][Recent Reviews]              ║
#   ╚═══════════════════════════════════════════════════════════╝
#
#   ╔═══════════════════════════════════════════════════════════╗
#   ║  DEVELOPER HUB (side panel)                             ║
#   ║  [Submit game][Verified devs][Recent submissions]       ║
#   ╚═══════════════════════════════════════════════════════════╝
#
#   ╔═══════════════════════════════════════════════════════════╗
#   ║  ACHIEVEMENTS (bottom strip)                            ║
#   ║  Explorer·Collector·Critic·Retro Veteran·Champion       ║
#   ╚═══════════════════════════════════════════════════════════╝
#
#   ╔═══════════════════════════════════════════════════════════╗
#   ║  FOOTER                                                 ║
#   ║  Navigation: [Dashboard][Travel][Shoes][Games][Kids]   ║
#   ║              [Innovation][E-Waste][Quantum][About][Support] ║
#   ╚═══════════════════════════════════════════════════════════╝

--- Flyout (mobile / tab trigger) ---

  /arcade
    ├── featured              (Premium spotlight)
    ├── retro-classic         (directory fields: title, developer, release year,
    │                          genre, still-playable, platform, community rating)
    ├── browser               (fields: name, url, single player/multiplayer,
    │                          family safe)
    ├── mobile-arcade         (fields: app store link, google play link, rating,
    │                          genre, monetization)
    ├── ar-xr                 (AR card games / exploration / location-based / MR)
    ├── kids-arcade           (filters: age group, educational value, reading,
    │                          STEM, puzzle, COPPA friendly, parent approved,
    │                          no chat)
    ├── community-rankings    (best indie / best retro / best mobile / best family
    │                          / best AR)
    ├── developer-hub         (submit: title, description, screenshots, trailer,
    │                          store links, discord, website; profiles: followers,
    │                          published titles, reviews, verification)
    └── achievements          (Explorer, Collector, Critic, Retro Veteran,
    │                          Champion)

--- Wire-level details ---

1. Hero Banner (k=controller)
   - Title: "Still Alive Arcade"
   - Subtitle: "Games never die. They evolve."
   - Badge: "Public Gaming Portal"

2. Featured card — Aura Champions
   - Hero: 🎮
   - Title: "Aura Champions"
   - Subtitle: "Arcane AR card-battler"
   - Meta: "Trinity convergence · NFC tap-in · 12.5K players"
   - CTA: "Enter Arena"

3. Directory cards (all follow /arcade/{category}/ flow):
   - Retr: Pac-Man (Arcade, Active) / Galaga (Shooter, Active) / Street Fighter II (Fighting, Active)
   - Browser: Krunker / Shell Shockers / Townscaper / GeoGuessr
   - Mobile: 4 platform rows with App Store + Google Play links
   - AR/XR: Aura Champions (NFC Enabled + AR Summoning + Tactical 3v3 + Tournament)
   - Kids: Adventure path with Age Group + Educational Value + Reading + STEM + Puzzle
   - each card shows: genre, playability, platform, safety badge (COPPA/Parent/No Chat)

4. Rankings — 3 ranked lists (Best Indie, Best Retro, Best Mobile, Best AR)
   - Each row: rank # · name · developer · votes · badges

5. Developer Hub sidebar:
   - Submit game (form)
   - "Verified devs" list
   - "Recent submissions" list

6. Achievement strip:
   - 5 badges with progression: Explorer → Collector → Critic → Retro Veteran → Champion
   - Champion = Aura Champions tutorial complete (KDC original)

7. Footer navigation mirrors: Dashboard · Travel Index · Shoes · Games · Kids · Innovation · E-Waste · Quantum

--- Wire-state behavior ---

- Search box (kbar) at top-left:
  - matches against: title, developer, slug, genre, media_type
  - Typeahead shows: title · developer · badge (live preview)
  - Enter → navigates to first match / search results page
- Category filter chips (mobile): [All][Featured][Retro][Browser][Mobile][AR][Kids][Community]
- Ranking sort control: [Votes desc] [Title asc] — server returns rank by votes
- Review flow: developer submits → /arcade/submissions shows all; reviewer approves → game status='active'
