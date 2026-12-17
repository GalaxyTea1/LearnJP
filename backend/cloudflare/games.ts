import { z, type Schema } from './validate';
import { HttpError } from './http';
import { LearningDB, isGuardError, type Row } from './learning-db';

// The games page (frontend/src/app/screens/GamesPage.tsx): scores, the weekly leaderboard and study
// groups. Questions are made in the browser; only finished rounds reach the server.

/** Highest score of one round, per game. The old types keep their old limit. */
const MAX_SCORE = { FUJI: 15, KANJI_DAILY: 6, DUEL: 10, QUIZ: 100000, MATCH: 100000, SPEED: 100000 } as const;
export const GAMES = ['FUJI', 'KANJI_DAILY', 'DUEL'] as const;
const gameType = z.enum(['FUJI', 'KANJI_DAILY', 'DUEL', 'QUIZ', 'MATCH', 'SPEED']);
const ROUNDS_PER_DAY = 50;
const GROUPS_OWNED = 5;
const GROUPS_JOINED = 10;
const GROUP_SIZE = 200;
const BOARD_SIZE = 50;
// The board is shared, so its week is Vietnam's: Monday 00:00 UTC+7.
const VN = 7 * 3600_000;

function parsed<T>(schema: Schema<T>, input: unknown): T {
  const r = schema.safeParse(input);
  if (!r.success) throw new HttpError(400, 'Invalid request data');
  return r.data;
}
export function weekStart(now = Date.now()) {
  const local = new Date(now + VN);
  const monday =
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) -
    ((local.getUTCDay() + 6) % 7) * 86_400_000;
  return new Date(monday - VN).toISOString();
}
const today = (now = Date.now()) => new Date(now + VN).toISOString().slice(0, 10);
// No 0/O or 1/I/L, so a code read aloud or copied by hand still works.
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return [...bytes].map(b => CODE_LETTERS[b % CODE_LETTERS.length]).join('');
}
function groupCode(value: unknown) {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) throw new HttpError(400, 'Invalid request data');
  return code;
}
function cleanName(value: unknown, max: number) {
  const name = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  if (!name || [...name].length > max) throw new HttpError(400, 'Invalid request data');
  return name;
}
const text = z.object({ name: z.string().max(200) }).strict();
const codeBody = z.object({ code: z.string().max(40) }).strict();
// A name shown to everyone: the account's display name, unless it is still the generated username.
const SHOWN_NAME =
  "CASE WHEN u.display_name IS NULL OR trim(u.display_name)='' OR u.display_name=u.username THEN NULL ELSE u.display_name END";

export class Games extends LearningDB {
  async score(input: unknown) {
    const d = parsed(
      z
        .object({
          gameType,
          score: z.number().int().min(0),
          streak: z.number().int().min(0).max(10000).optional(),
          details: z.record(z.string(), z.unknown()).optional(),
        })
        .strict(),
      input,
    );
    if (d.score > MAX_SCORE[d.gameType]) throw new HttpError(400, 'Invalid request data');
    const details = d.details ? JSON.stringify(d.details) : null;
    if (details && details.length > 2000) throw new HttpError(400, 'Invalid request data');
    const statements = [
      this.guard(
        `(SELECT COUNT(*) FROM user_game_scores WHERE user_id=? AND game_type=? AND played_at>=?)<?`,
        this.userId,
        d.gameType,
        new Date(Date.parse(today() + 'T00:00:00Z') - VN).toISOString(),
        ROUNDS_PER_DAY,
      ),
    ];
    // The kanji of the day counts once a day.
    if (d.gameType === 'KANJI_DAILY') {
      const day = d.details?.day;
      if (!Number.isInteger(day)) throw new HttpError(400, 'Invalid request data');
      statements.push(
        this.guard(
          `NOT EXISTS(SELECT 1 FROM user_game_scores WHERE user_id=? AND game_type='KANJI_DAILY' AND json_extract(details,'$.day')=?)`,
          this.userId,
          day,
        ),
      );
    }
    try {
      const r = await this.batch([
        ...statements,
        this.sql(
          'INSERT INTO user_game_scores(user_id,game_type,score,streak,details) VALUES (?,?,?,?,?) RETURNING id',
          this.userId,
          d.gameType,
          d.score,
          d.streak || 0,
          details,
        ),
      ]);
      return { saved: true, id: r[statements.length + 1].results[0]?.id };
    } catch (e) {
      if (isGuardError(e)) return { saved: false };
      throw e;
    }
  }

  /**
   * This week's points: for each day, the best round of each game, added up. Playing the same game
   * fifty times a day earns no more than playing it once well.
   */
  async weekly(code?: string) {
    const since = weekStart();
    let group: Row | null = null;
    if (code !== undefined) {
      group = await this.memberGroup(code);
    }
    const scoped = group ? ' AND s.user_id IN (SELECT user_id FROM study_group_members WHERE group_id=?)' : '';
    const daily = `SELECT s.user_id, s.game_type, date(s.played_at,'+7 hours') AS d, MAX(s.score) AS best
      FROM user_game_scores s WHERE s.played_at>=? AND s.game_type IN ('FUJI','KANJI_DAILY','DUEL')${scoped}
      GROUP BY s.user_id, s.game_type, d`;
    const args = group ? [since, group.id] : [since];
    const totals = `SELECT t.user_id, SUM(t.best) AS points, COUNT(DISTINCT t.d) AS days FROM (${daily}) t GROUP BY t.user_id`;
    const rows = await this.sql(
      `SELECT x.user_id, x.points, x.days, ${SHOWN_NAME} AS name FROM (${totals}) x JOIN users u ON u.id=x.user_id
       WHERE u.is_active=1 ORDER BY x.points DESC, x.days DESC, x.user_id LIMIT ?`,
      ...args,
      BOARD_SIZE,
    ).all<Row>();
    const entries = rows.results.map((r, i) => ({
      rank: i + 1,
      name: r.name as string | null,
      points: Number(r.points),
      days: Number(r.days),
      me: !!this.userId && r.user_id === this.userId,
    }));
    let me: { rank: number; points: number } | null = null;
    if (this.userId) {
      const mine = entries.find(e => e.me);
      if (mine) me = { rank: mine.rank, points: mine.points };
      else {
        const own = await this.sql(
          `SELECT COALESCE((SELECT points FROM (${totals}) WHERE user_id=?),0) AS points`,
          ...args,
          this.userId,
        ).first<Row>();
        const points = Number(own?.points ?? 0);
        if (points > 0) {
          const ahead = await this.sql(
            `SELECT COUNT(*) AS n FROM (${totals}) x JOIN users u ON u.id=x.user_id WHERE u.is_active=1 AND x.points>?`,
            ...args,
            points,
          ).first<Row>();
          me = { rank: Number(ahead?.n ?? 0) + 1, points };
        }
      }
    }
    return {
      weekStart: since,
      group: group ? { code: group.code, name: group.name, members: Number(group.members) } : null,
      entries,
      me,
    };
  }

  private async memberGroup(code: string) {
    if (!this.userId) throw new HttpError(401, 'Authentication required');
    const c = groupCode(code);
    const group = await this.sql(
      `SELECT g.id, g.code, g.name, (SELECT COUNT(*) FROM study_group_members WHERE group_id=g.id) AS members
       FROM study_groups g JOIN study_group_members m ON m.group_id=g.id AND m.user_id=? WHERE g.code=?`,
      this.userId,
      c,
    ).first<Row>();
    if (!group) throw new HttpError(404, 'Group not found');
    return group;
  }

  async groups() {
    const r = await this.sql(
      `SELECT g.code, g.name, g.owner_id=? AS owner, (SELECT COUNT(*) FROM study_group_members WHERE group_id=g.id) AS members
       FROM study_groups g JOIN study_group_members m ON m.group_id=g.id WHERE m.user_id=? ORDER BY m.joined_at`,
      this.userId,
      this.userId,
    ).all<Row>();
    return r.results.map(g => ({ code: g.code, name: g.name, owner: !!g.owner, members: Number(g.members) }));
  }

  async createGroup(input: unknown) {
    const name = cleanName(parsed(text, input).name, 40);
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = newCode();
      try {
        await this.batch([
          this.guard('(SELECT COUNT(*) FROM study_groups WHERE owner_id=?)<?', this.userId, GROUPS_OWNED),
          this.guard('(SELECT COUNT(*) FROM study_group_members WHERE user_id=?)<?', this.userId, GROUPS_JOINED),
          this.sql('INSERT INTO study_groups(code,name,owner_id) VALUES (?,?,?)', code, name, this.userId),
          this.sql(
            'INSERT INTO study_group_members(group_id,user_id) SELECT id,? FROM study_groups WHERE code=?',
            this.userId,
            code,
          ),
        ]);
        return { code, name, owner: true, members: 1 };
      } catch (e) {
        if (isGuardError(e)) throw new HttpError(409, 'Too many groups');
        if (!String(e).includes('UNIQUE constraint')) throw e;
      }
    }
    throw new HttpError(503, 'Try again');
  }

  async join(input: unknown) {
    const code = groupCode(parsed(codeBody, input).code);
    const group = await this.sql('SELECT id, name FROM study_groups WHERE code=?', code).first<Row>();
    if (!group) throw new HttpError(404, 'Group not found');
    try {
      await this.batch([
        this.guard(
          'EXISTS(SELECT 1 FROM study_group_members WHERE group_id=? AND user_id=?) OR (SELECT COUNT(*) FROM study_group_members WHERE user_id=?)<?',
          group.id,
          this.userId,
          this.userId,
          GROUPS_JOINED,
        ),
        this.guard('(SELECT COUNT(*) FROM study_group_members WHERE group_id=?)<?', group.id, GROUP_SIZE),
        this.sql(
          'INSERT INTO study_group_members(group_id,user_id) VALUES (?,?) ON CONFLICT DO NOTHING',
          group.id,
          this.userId,
        ),
      ]);
    } catch (e) {
      if (isGuardError(e)) throw new HttpError(409, 'Group limit reached');
      throw e;
    }
    return { code, name: group.name };
  }

  /** Leaves a group; the last member leaving removes it. */
  async leave(input: unknown) {
    const code = groupCode(parsed(codeBody, input).code);
    await this.batch([
      this.sql(
        'DELETE FROM study_group_members WHERE user_id=? AND group_id=(SELECT id FROM study_groups WHERE code=?)',
        this.userId,
        code,
      ),
      this.sql(
        'DELETE FROM study_groups WHERE code=? AND NOT EXISTS(SELECT 1 FROM study_group_members WHERE group_id=study_groups.id)',
        code,
      ),
    ]);
    return { left: true };
  }

  /** The name others see on the leaderboards. */
  async setName(input: unknown) {
    const name = cleanName(parsed(text, input).name, 24);
    await this.batch([
      this.sql(
        "UPDATE users SET display_name=?, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
        name,
        this.userId,
      ),
    ]);
    return { name };
  }

  async name() {
    const r = await this.sql(`SELECT ${SHOWN_NAME} AS name FROM users u WHERE u.id=?`, this.userId).first<Row>();
    return { name: (r?.name as string | null) ?? null };
  }
}
