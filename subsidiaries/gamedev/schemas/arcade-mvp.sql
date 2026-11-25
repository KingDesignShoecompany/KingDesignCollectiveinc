# Still Alive Arcade — MVP Database Schema
# Version: 1.0.0-rc.1
# Scope: gaming catalog + community ranking + developer hub + achievements
# Run: psql -U <user> -d <db> -f arcade-mvp.sql

-- ============================================================
-- 1. CORE CATALOG
-- ============================================================

CREATE TABLE arcade_game (
  id              BIGSERIAL PRIMARY KEY,
  external_id     TEXT UNIQUE,

  -- Identity
  title           TEXT NOT NULL,
  slug            TEXT NOT NULL,
  developer       TEXT NOT NULL,
  genre           TEXT NOT NULL,
  release_year    SMALLINT,
  rating          NUMERIC(3,2) CHECK (rating >= 0 AND rating <= 5),

  -- Media types
  media_type      TEXT NOT NULL CHECK (media_type IN (
    'featured',
    'retro_classic',
    'browser',
    'mobile_arcade',
    'ar_xr',
    'kids_arcade',
    'modding'
  )),
  status          TEXT NOT NULL CHECK (status IN ('proposed', 'active', 'archived')),
  is_original     BOOLEAN NOT NULL DEFAULT FALSE,

  -- Fields
  description     TEXT,
  genre_extra     TEXT,
  still_playable  BOOLEAN,
  platform_availability TEXT,
  community_rating NUMERIC(3,2) CHECK (community_rating >= 0 AND community_rating <= 5)
                   DEFAULT 0,

  -- Browser games
  url             TEXT,
  single_player   BOOLEAN,
  multiplayer     BOOLEAN,
  family_safe     BOOLEAN,

  -- Mobile arcade
  app_store_link  TEXT,
  google_play_link TEXT,
  rating          NUMERIC(3,2),
  monetization    TEXT DEFAULT 'free',

  -- AR / XR
  ar_card_game    BOOLEAN DEFAULT FALSE,
  ar_exploration  BOOLEAN DEFAULT FALSE,
  location_based  BOOLEAN DEFAULT FALSE,
  xr_mr           BOOLEAN DEFAULT FALSE,

  -- Kids arcade
  age_group       TEXT,
  educational_value BOOLEAN DEFAULT FALSE,
  reading_skills  BOOLEAN DEFAULT FALSE,
  stem            BOOLEAN DEFAULT FALSE,
  puzzle          BOOLEAN DEFAULT FALSE,

  -- Safety badges
  coppa_friendly  BOOLEAN DEFAULT FALSE,
  parent_approved BOOLEAN DEFAULT FALSE,
  no_chat         BOOLEAN DEFAULT FALSE,

  -- Monetization
  monetization    TEXT DEFAULT 'free',
  featured_placement  BOOLEAN DEFAULT FALSE,
  store_links     TEXT,

  -- Developer hub
  discord         TEXT,
  website         TEXT,
  submission_ref  TEXT,

  -- Moderation
  developer_verified BOOLEAN DEFAULT FALSE,
  verified_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_arcade_game_media   ON arcade_game (media_type);
CREATE INDEX idx_arcade_game_status  ON arcade_game (status);
CREATE INDEX idx_arcade_game_genre   ON arcade_game (genre);
CREATE INDEX idx_arcade_game_rating  ON arcade_game (community_rating DESC);
CREATE INDEX idx_arcade_game_slug    ON arcade_game (slug);

-- ============================================================
-- 2. COMMUNITY RANKINGS
-- ============================================================

CREATE TABLE arcade_rank (
  id          BIGSERIAL PRIMARY KEY,
  rank_name   TEXT NOT NULL,
  game_id     BIGINT REFERENCES arcade_game(id) ON DELETE CASCADE,
  votes       INTEGER NOT NULL DEFAULT 0,
  rank        INTEGER,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_arcade_rank_name ON arcade_rank (rank_name);

-- ============================================================
-- 3. DEVELOPER HUB
-- ============================================================

CREATE TABLE developer_account (
  id             BIGSERIAL PRIMARY KEY,
  external_id    TEXT UNIQUE,
  handle         TEXT NOT NULL,
  display_name   TEXT NOT NULL,
  discord        TEXT,
  website        TEXT,
  followers      INTEGER NOT NULL DEFAULT 0,
  verification   TEXT DEFAULT 'unverified',
  verification_at TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE submission (
  id              BIGSERIAL PRIMARY KEY,
  submitted_by    BIGINT REFERENCES developer_account(id) ON DELETE CASCADE,
  game_id         BIGINT REFERENCES arcade_game(id) ON DELETE CASCADE,

  title           TEXT NOT NULL,
  description     TEXT,
  screenshots     TEXT[],
  trailer         TEXT,
  store_links     TEXT DEFAULT '{}',
  discord         TEXT,
  website         TEXT,

  status          TEXT NOT NULL DEFAULT 'submitted',
  review_notes    TEXT,
  reviewed_by     TEXT,
  reviewed_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_submission_game   ON submission (game_id);
CREATE INDEX idx_submission_status ON submission (status);

-- ============================================================
-- 4. ACHIEVEMENT SYSTEM
-- ============================================================

CREATE TABLE achievement_definition (
  id            BIGSERIAL PRIMARY KEY,
  badge_name    TEXT NOT NULL,
  description   TEXT NOT NULL,
  requirement   TEXT NOT NULL,
  icon          TEXT
);

CREATE TABLE user_achievement (
  id            BIGSERIAL PRIMARY KEY,
  user_id       TEXT NOT NULL,
  badge_name    TEXT NOT NULL,
  unlocked_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, badge_name)
);

CREATE INDEX idx_user_achievement ON user_achievement (user_id);

-- ============================================================
-- 5. TRACKING
-- ============================================================

CREATE TABLE arcade_track (
  id          BIGSERIAL PRIMARY KEY,
  user_id     TEXT NOT NULL,
  game_id     BIGINT REFERENCES arcade_game(id) ON DELETE CASCADE,
  action      TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_arcade_track_user ON arcade_track (user_id);

-- ============================================================
-- 6. PERSISTENCE LAYER
-- ============================================================

CREATE TABLE persisted_key_value (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT INTO persisted_key_value (key, value) VALUES
  ('kdci-arcade-open-ventures', '[]'),
  ('kdci-arcade-depth-level', '1'),
  ('kdci-arcade-ownership-count', '1'),
  ('kdci-arcade-legacy-engagement', '1')
ON CONFLICT (key) DO NOTHING;

-- ============================================================
-- 7. DERIVED INDICES
-- ============================================================

CREATE INDEX idx_game_media_not_archived ON arcade_game (media_type, status)
  WHERE status != 'archived';

CREATE INDEX idx_dev_verified ON developer_account (verification)
  WHERE verification = 'verified';
