-- Daily study reminders (backend/cloudflare/push.ts). A row is a browser push endpoint and the
-- UTC hour to remind at; nothing ties it to an account.
CREATE TABLE push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  hour_utc INTEGER NOT NULL CHECK (hour_utc BETWEEN 0 AND 23),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_sent_at TEXT,
  failures INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX push_subscriptions_hour ON push_subscriptions (hour_utc, last_sent_at);
