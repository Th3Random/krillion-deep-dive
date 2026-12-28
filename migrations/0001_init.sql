-- Krillion: The Deep Dive — Cloudflare D1 Schema
-- Note: The app also runs CREATE TABLE IF NOT EXISTS automatically on first
-- request once the DB binding is attached, so running this manually is optional.

CREATE TABLE IF NOT EXISTS prompt_totals (
  prompt_id TEXT PRIMARY KEY,
  total_plays INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS answer_stats (
  prompt_id TEXT NOT NULL,
  answer_key TEXT NOT NULL,
  canonical_label TEXT NOT NULL,
  pick_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (prompt_id, answer_key)
);

CREATE TABLE IF NOT EXISTS learned_answers (
  prompt_id TEXT NOT NULL,
  answer_key TEXT NOT NULL,
  canonical_label TEXT NOT NULL,
  base_tier TEXT NOT NULL,
  fun_note TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'ai',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (prompt_id, answer_key)
);

CREATE TABLE IF NOT EXISTS generated_prompts (
  id TEXT PRIMARY KEY,
  pack_id TEXT NOT NULL,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  question_norm TEXT NOT NULL UNIQUE,
  hint TEXT NOT NULL DEFAULT '',
  featured_krillion_json TEXT NOT NULL,
  answers_json TEXT NOT NULL,
  constraints_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_generated_prompts_pack
  ON generated_prompts (pack_id, created_at DESC);

CREATE TABLE IF NOT EXISTS dive_sessions (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  pack_id TEXT NOT NULL DEFAULT '',
  dive_key TEXT NOT NULL,
  prompt_ids_json TEXT NOT NULL,
  rounds_json TEXT NOT NULL DEFAULT '[]',
  total_points INTEGER NOT NULL DEFAULT 0,
  total_depth INTEGER NOT NULL DEFAULT 0,
  krillion_hits INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  submitted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS leaderboard (
  id TEXT PRIMARY KEY,
  dive_key TEXT NOT NULL,
  mode TEXT NOT NULL,
  pack_id TEXT NOT NULL DEFAULT '',
  diver_name TEXT NOT NULL,
  diver_badge TEXT NOT NULL DEFAULT 'krill',
  total_points INTEGER NOT NULL,
  total_depth INTEGER NOT NULL,
  krillion_hits INTEGER NOT NULL DEFAULT 0,
  rounds_count INTEGER NOT NULL DEFAULT 7,
  session_id TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_dive_key_points
  ON leaderboard (dive_key, total_points DESC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_points
  ON leaderboard (mode, total_points DESC, created_at ASC);
