-- Durable copies of large public values (content-cache.ts): the whole course's word index, the
-- sitemap, the reference lists. The edge cache is per data centre, so without this each new one
-- rebuilt them from thousands of rows; now a miss there reads one row. The body is gzipped JSON.
-- Rows of an older content version or deployment are dropped by the hourly cron.
CREATE TABLE content_snapshots (
  key TEXT PRIMARY KEY NOT NULL,
  deployment TEXT NOT NULL,
  version INTEGER NOT NULL,
  body BLOB NOT NULL
);
