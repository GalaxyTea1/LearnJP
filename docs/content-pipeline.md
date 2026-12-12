# Content pipeline

Course content is data in `content/`, turned into database rows by small package builders and
written to D1 only through scripts that dry-run by default.

```
content/n4/n4-05.mjs ──> scripts/content/n4/unit-05.mjs (buildUnit) ──> rows for 13 tables
                                         │
            scripts/content/n4/unit-05.test.mjs   checks the rows (counts, answer balance, new
                                                   vocabulary only, planned kanji, reading lengths)
                                         │
     scripts/content/import-unit.mjs N4 5 [--apply|--publish]  ──> staging D1
     scripts/content/check-level.mjs N4                         ──> public API on staging
     scripts/content/promote-level.mjs N4 [--apply]             ──> production D1
```

## Rules every write follows

1. **Dry run first.** Without a flag the script only reads, builds the SQL and writes it to
   `.local/` for review.
2. **Back up before writing.** `--apply` exports the whole database before the first statement.
3. **Own ID block.** Each lesson owns 1,000 IDs starting at its module ID (N4-05 → 14001–14999),
   so imports never collide and checks can compare "inside" and "outside" the block.
4. **Draft, then publish.** Lessons are inserted as `DRAFT` and published in a separate step;
   the lesson row is published last so a half-published lesson is never visible.
5. **Verify afterwards.** Stored rows must equal the package, rows outside the block must be
   unchanged, `PRAGMA foreign_key_check` must be empty, and catalog counts must match.
6. **One transaction per lesson.** All statements for a lesson go in one D1 request.

## Levels

| Level      | Source                                                                                                                                               | Builder                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| N5         | `content/n5/source.json` (imported from the original PostgreSQL database) plus reviewed corrections and the Vietnamese text in `content/n5/vi-*.mjs` | `scripts/content/n5/`            |
| N4         | `content/n4/n4-01.mjs` … `n4-14.mjs`                                                                                                                 | `scripts/content/n4/unit-XX.mjs` |
| N3         | `content/n3/n3-01.mjs` … `n3-16.mjs`                                                                                                                 | `scripts/content/n3/unit-XX.mjs` |
| N2         | `content/n2/n2-01.mjs` … `n2-20.mjs` (all 20; N2-20 is the cumulative review)                                                                        | `scripts/content/n2/unit-XX.mjs` |
| N1         | `content/n1/n1-01.mjs` … `n1-24.mjs` (all 24; N1-24 is the cumulative review)                                                                        | `scripts/content/n1/unit-XX.mjs` |
| Mock tests | `content/tests/mock-tests.mjs` (N4, N3) and `mock-tests-n5.mjs`                                                                                      | `scripts/content/mock-tests/`    |

Each N4–N1 `unit-XX.mjs` is a short config (titles, instructions, quiz plan) passed to the shared
builder `scripts/content/lib/unit-package.mjs`. N2 uses its defaults; the N4, N3 and N1 formats
(listening speed, quiz size, exercise count) sit in `n4/format.mjs`, `n3/format.mjs` and
`n1/format.mjs`. The cumulative reviews (N2-20, N1-24) reuse earlier vocabulary on purpose and have
their own tests. The per-unit tests
run the shared checks in `lib/unit-checks.mjs`: they load the earlier lessons and check that
vocabulary is not repeated, that the kanji match the level plan and that the lesson imports,
publishes and scores cleanly in a local D1 database.

## Planning N2 and N1

`content/n2/syllabus.mjs` (20 lessons) and `content/n1/syllabus.mjs` (24 lessons) fix each
lesson's topic and grammar. Lesson IDs start at 60001 (N2) and 80001 (N1), one block of 1,000
per lesson as for the lower levels.

Kanji come from the 2,136 joyo kanji in `content/joyo-kanji.json` (from
[kanji-data](https://github.com/davidluzgouveia/kanji-data), MIT). The 1,486 the course does not
teach yet are split by `npm run plan:kanji`: N2 takes the 398 graded N2 or N3, N1 the other
1,088, and each kanji goes to the lesson whose topic matches its meaning, most frequent first.
The result is `content/n2|n1/kanji-plan.json`; kanji may be swapped between lessons of a level
as long as `scripts/content/planning/syllabus.test.mjs` still passes. That test also rejects any
grammar point already taught in N5–N3 or repeated between lessons.

## Translating the N5 course

N5 was first imported with English meanings. `scripts/content/n5/apply-vietnamese.mjs`
applies the Vietnamese text in `content/n5/vi-01.mjs` … `vi-12.mjs` (keyed by row ID), refreshes
the search index for changed rows and refuses to run if learner-facing English would remain.

## Share images

Each published lesson and each Minna lesson has its own share image in `frontend/public/og/`, listed in `backend/cloudflare/og-images.json`. Lessons not in that list use the generic `og-image.png`. After publishing or renaming lessons, deploy, then render the images again from the live site and commit them:

```sh
node --experimental-strip-types scripts/tools/og-lessons.mjs
```

The script uses fonts installed on the machine (Segoe UI, Noto Sans JP, Noto Serif JP), so run it on Windows with the Noto fonts installed.

## Lesson audio

Dialogue lines and listening passages are read aloud by pre-recorded Azure neural voices instead
of the browser's own voice, so every device hears the same speakers. `scripts/content/generate-audio.mjs`
reads published lessons from an environment, casts each speaker (A → `ja-JP-KeitaNeural`,
B → `ja-JP-NanamiNeural`, then other voices; 男/女 labels pick by gender), slows N5 and N4 down
and writes one MP3 per line and one per listening passage, with every speaker in it.

Each file is named by a hash of its SSML, so editing a line, a voice or the speed produces a new
file and the old URL never changes meaning; the Worker serves `/audio/<hash>.mp3` from the `AUDIO`
R2 bucket with a one-year immutable cache and byte ranges. The script synthesizes only files missing
from `.local/audio/`, uploads only files not yet in that environment's bucket, and updates the rows
(`audio_url`) after every file is uploaded. A row without a clip, or a clip that fails to load, falls
back to the browser voice.

```bash
node scripts/content/generate-audio.mjs --all                    # plan and character count only
node scripts/content/generate-audio.mjs --all --apply staging
node scripts/content/generate-audio.mjs --all --apply production --confirm-production
```

The Azure key and region live in `.env.tts` (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`), which
is never committed. Re-importing a lesson resets its `audio_url` values; run the script again
afterwards — unchanged clips are reused, so it only rewrites the rows.

## Local database

`npm run db:seed:local` builds a fresh local database with the same course as production: it
imports the reviewed N5 course, publishes it, adds every N4, N3 and N2 lesson from its package,
applies the Vietnamese N5 text and imports the mock tests. Delete `.wrangler/state` and run
`npm run db:migrate:local` to start over.
