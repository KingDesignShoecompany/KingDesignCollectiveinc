# STILL ALIVE ARCADE — DEVELOPER SUBMISSION WORKFLOW
# Version: 1.0.0-rc.1
#
# Workflow:
#   1. Developer opens /arcade/develop
#   2. Submits title + description + screenshots + trailer + store links + discord + website
#   3. Auto-created as a developer_account (handle = slug) + submission row (status='submitted')
#   4. Review queue queues for Division Lead → Game Director review
#   5. Approval → arcade_game row seeded with media_type='modding', status='active',
#      developer_verified=true, verified_at=now()
#   6. Dashboard shows submitted/under_review/approved/rejected counts
#
# Roles:
#   - developer_account: handle, display_name, discord, website, followers, verification
#   - submission: 1:N per game, status machine, review notes
#
# API (Next.js Route Handlers — /api/arcade/*
#   POST   /api/arcade/submissions       -> create submission + developer_account (or match by external_id)
#   GET    /api/arcade/developers        -> list developers (filter: verified only)
#   GET    /api/arcade/my-submissions    -> current user's submissions
#   PATCH  /api/arcade/submissions/:id   -> accept / reject (reviewer only)
#
# DB:  arcade_game (game row), developer_account, submission
#       (arcade_rank, user_achievement, arcade_track, persisted_key_value live in arcade-mvp.sql)

--- Workflow steps ---

1. [SUBMIT]
   POST /api/arcade/submissions
   Body: { title, developer, genre, description, screenshots[], trailer, store_links{}, discord, website, media_type, genre_extra? }

2. [LOOKUP OR CREATE]
   SELECT * FROM developer_account WHERE handle = LOWER(REGEXP_REPLACE(:developer, /\s+/, '_', 'g'))
   IF NOT FOUND:
     INSERT developer_account (handle, display_name, discord, website, followers, verification)
       VALUES (LOWER(REGEXP_REPLACE(:developer, /\s+/, '_', 'g')), :developer, :discord, :website, 0, 'unverified')

3. [SEED SUBMITTAL]
   INSERT INTO submission (submitted_by, title, description, screenshots, trailer, store_links, discord, website, status, review_notes)
     VALUES (:submitted_by, :title, :description, :screenshots, :trailer, :store_links, :discord, :website, 'submitted', NULL)

4. [QUEUE]
   Division Lead sees "Awaiting Review" row in /arcade/submissions
   Review button (→ PATCH /api/arcade/submissions/:id { status: 'under_review' })

5. [REVIEW — REVIEWER ONLY]
   PATCH /api/arcade/submissions/:id { status: 'approved', reviewed_by: :handle, reviewed_at: now() }
   → cascades to arcade_game:
     INSERT INTO arcade_game (title, slug, developer, genre, media_type, status,
       description, still_playable, platform_availability, community_rating,
       single_player, multiplayer, family_safe, app_store_link, google_play_link,
       monetization, ar_card_game, ar_exploration, location_based, xr_mr,
       age_group, educational_value, reading_skills, stem, puzzle,
       coppa_friendly, parent_approved, no_chat, monetization, featured_placement,
       store_links, discord, website, submission_ref, developer_verified, verified_at)
     VALUES (...)

6. [NOTIFY]
   INSERT INTO arcade_track (user_id, game_id, action, created_at)  -- dev notification
     VALUES (':verified_dev_id', :game_id, 'submitted_approved', now())
   Dev dashboard → "Your title Arcane AR Card-Battler is live"

--- Status machine ---

   submitted ──review──────▶ under_review ──approve────────▶ active
                                   │                       ▲
                                   └──reject───────────────●─── (revert: submitted)

--- Reviewer checklist ---
[ ] media_type in enum
[ ] title not empty
[ ] store_links valid JSON / URLs parseable
[ ] all URLs reachable (200)
[ ] screenshots >= 3
[ ] no-chat / family-safe set if media_type in (kids_arcade, browser)
[ ] discord/website valid format

--- DRY check ---
- No duplicate developer handles (unique index)
- No duplicate external_ids
- submission status machine is atomic (in app server, not client)

--- Trapezoid guard ----
- Do NOT export raw registry data to external endpoints. In the KC env this is the
  PRECHECK gate: the dashboard and submission endpoints return signed proof tokens
  / judge-facing commands, never raw submission payloads.
