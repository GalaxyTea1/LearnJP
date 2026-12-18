# LearnJP

[![CI](https://github.com/GalaxyTea1/LearnJP/actions/workflows/ci.yml/badge.svg)](https://github.com/GalaxyTea1/LearnJP/actions/workflows/ci.yml)

A free Japanese course for Vietnamese learners, JLPT N5 to N1. It runs on Cloudflare Workers, D1 and R2.

Live: https://learnjp.dev

## Features

- 86 lessons (N5 12, N4 14, N3 16, N2 20, N1 24). Each lesson covers vocabulary, kanji, grammar, a dialogue,
  listening and reading, and ends with a quiz.
- Timed JLPT-style mock tests for N5, N4 and N3, with explanations after grading.
- Spaced-repetition review, shadowing on the lesson dialogues, kana writing practice and Minna no Nihongo lessons.
- Games: Fuji climb, challenge a friend by link, weekly leaderboard and study groups.
- A page for every word, kanji and grammar pattern, plus a dictionary.
- No account needed. Sign in with email or Google to keep progress across devices. Anything studied before
  signing in is saved to the account.
- Installable PWA with daily reminders and dark mode. There is also an Android app (Trusted Web Activity).
- Admin pages for editing and publishing lessons.

| Home                                    | Lesson                                 |
| --------------------------------------- | -------------------------------------- |
| ![Home page](docs/screenshots/home.png) | ![Lesson](docs/screenshots/lesson.png) |

| Mock tests                                | Mobile                                                                      |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| ![Mock tests](docs/screenshots/tests.png) | <img src="docs/screenshots/mobile.png" alt="Lesson on a phone" width="260"> |

## Stack

- Frontend: React 18, TypeScript, Vite 6, Tailwind CSS 4
- API: one Worker serves the app and `/api/v1` from the same origin
- Data: D1 (SQLite) with SQL migrations, R2 for lesson audio
- Sign-in: Supabase Auth for email and Google. The Worker issues its own sessions (HS256 JWT).

## Design notes

- The app was ported from Express + Prisma/PostgreSQL. Each transaction is now a single D1 batch with
  conditional SQL, so quiz submission, token refresh and progress updates stay atomic.
- It fits the free plan's 10 ms CPU limit: JWTs use Web Crypto and requests go through a small validator instead
  of `jose` and `zod`. Numbers are in [docs/performance.md](docs/performance.md).
- Public content is served from the Cache API. A content version, bumped by D1 triggers, is part of the cache key,
  so edits show up without a purge.
- Lessons are written as data, imported as drafts and published separately. Scripts promote them to production
  with a dry run, a backup and a check of every row: [docs/content-pipeline.md](docs/content-pipeline.md).

More: [architecture](docs/architecture.md), [deployment](docs/deployment.md), [Android](docs/android.md).

## Layout

```
backend/cloudflare/   Worker and D1 migrations
frontend/             React app (PWA)
android/              Android app (Trusted Web Activity)
content/              Lessons N1–N5, mock tests, kanji data
scripts/              Build, local database, tests, content tools
docs/                 Notes on architecture, deployment, performance, content
```

## Running locally

Node.js 22 or later.

```bash
npm install
npm --prefix frontend install
npm run db:migrate:local   # create the local D1 database
npm run db:seed:local      # N5, N4, N3 and the mock tests
npm run build
npm run dev                # http://127.0.0.1:8787
```

## Checks

```bash
npm run build              # routing tests serve the built frontend
npm test                   # Worker, database and content tests
npm --prefix frontend test # frontend tests
npm run typecheck
npm run format:check
```
