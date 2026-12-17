-- Games (backend/cloudflare/games.ts). The three games add their own score types: FUJI (the 15-step
-- climb, 0–15), KANJI_DAILY (kanji of the day, 0–6) and DUEL (a challenge between friends, 0–10).
-- SQLite cannot change a CHECK constraint, so user_game_scores is rebuilt with the new types; its rows
-- are copied unchanged.
CREATE TABLE user_game_scores_new (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "user_id" INTEGER NOT NULL,
  "game_type" TEXT NOT NULL CHECK ("game_type" IN ('QUIZ','MATCH','SPEED','FUJI','KANJI_DAILY','DUEL')),
  "score" INTEGER NOT NULL,
  "streak" INTEGER DEFAULT 0,
  "details" TEXT CHECK ("details" IS NULL OR json_valid("details")),
  "played_at" TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO user_game_scores_new (id,user_id,game_type,score,streak,details,played_at)
  SELECT id,user_id,game_type,score,streak,details,played_at FROM user_game_scores;
DROP TABLE user_game_scores;
ALTER TABLE user_game_scores_new RENAME TO user_game_scores;
CREATE INDEX user_game_scores_lookup_0 ON user_game_scores (user_id);
CREATE INDEX user_game_scores_lookup_1 ON user_game_scores (game_type, score);
-- The weekly leaderboard reads one week of scores.
CREATE INDEX user_game_scores_week ON user_game_scores (played_at, user_id);

-- Study groups: a class or a few friends with their own weekly leaderboard, joined with a short code.
CREATE TABLE study_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40),
  owner_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX study_groups_owner ON study_groups (owner_id);
CREATE TABLE study_group_members (
  group_id INTEGER NOT NULL REFERENCES study_groups (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (group_id, user_id)
);
CREATE INDEX study_group_members_user ON study_group_members (user_id);
