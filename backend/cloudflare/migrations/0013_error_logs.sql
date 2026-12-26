-- Unexpected errors, for finding out afterwards what broke (error-log.ts).
-- One row per distinct error, not per occurrence: the same bug hitting a thousand learners is one row
-- with a count, so a bad deploy cannot fill the database. `fingerprint` is what makes two errors "the same".
-- No account, email or IP address is stored. The hourly cron drops old rows.
CREATE TABLE error_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  fingerprint TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL CHECK (source IN ('worker', 'cron', 'browser')),
  message TEXT NOT NULL,
  stack TEXT,
  -- Where it happened: the API route, the page or the cron task. Never the query string.
  method TEXT,
  route TEXT NOT NULL,
  -- From the latest occurrence.
  request_id TEXT,
  deployment TEXT,
  user_agent TEXT,
  occurrences INTEGER NOT NULL DEFAULT 1,
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  -- Set by an admin; cleared when the error comes back.
  resolved_at TEXT
);
CREATE INDEX error_logs_recent ON error_logs (last_seen_at);
