# D1 migrations

0001_initial.sql: 35 original models plus 2 normalized study-progress tables.
0002_content_search.sql: Unicode-normalized search index (maintained by importer/write repositories).
Both migrations are applied and verified on local D1. No remote database is configured.
Dates use UTC ISO-8601 TEXT; JSON uses validated TEXT; booleans use 0/1; enums use CHECK.
Write repositories must explicitly update updated_at and the content_search index.
Do not edit an already applied migration: add a new numbered migration instead.
The schema was ported from the original PostgreSQL (Prisma) backend; PostgreSQL migrations do not run on D1.
Use separate local/staging/production databases when remote environments are configured.
0008_catalog_counts_cache.sql: trigger-maintained `module_content_counts` (catalog `_count`) and
`content_cache_version` (key prefix for the public content edge cache). Apply BEFORE deploying the
Worker that reads them: the catalog query joins `module_content_counts`.
0009_push_subscriptions.sql: `push_subscriptions` for the daily reminders (endpoint, UTC hour, last send).
Optional: the Worker only touches it once both VAPID secrets are set.
0010_vocabulary_word_index.sql: index on `vocabulary.japanese` for the word pages. The pages work without
it, but every lookup then reads the whole table: apply it before deploying.
0011_games_and_groups.sql: the games' score types (FUJI, KANJI_DAILY, DUEL; user_game_scores is rebuilt to
change its CHECK, rows copied), an index for the weekly board, and `study_groups` with `study_group_members`.
Apply BEFORE deploying the Worker that has the games: saving a score and the group routes need it.
KANJI_DAILY stays allowed by the CHECK, but nothing writes it since the kanji of the day was removed.
0012_content_snapshots.sql: `content_snapshots`, gzipped durable copies of large public values (word index,
sitemap, reference lists) so an edge-cache miss reads one row. Optional: without the table the Worker
works as before, rebuilding them on every miss.
0013_error_logs.sql: `error_logs`, one row per distinct unexpected error with a count. Apply before deploying: without
the table errors only go to Workers Logs, and the admin error page and the hourly cleanup fail.
