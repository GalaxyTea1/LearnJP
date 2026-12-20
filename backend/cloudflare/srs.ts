import { z } from './validate';
import { decode } from './content';
import { LearningDB, publishedModule, utcNow, isGuardError, type Row } from './learning-db';
import { HttpError } from './http';

export const itemTypes = z.enum(['VOCAB', 'KANJI', 'GRAMMAR']);
const tables = { VOCAB: 'vocabulary', KANJI: 'kanji', GRAMMAR: 'grammar_patterns' } as const;
// A card counts only while its item is in a public lesson. Looked up card by card (a few rows each):
// an IN list of every published word, kanji and pattern read about 10,000 rows per call.
const card = 'user_flashcard_progress';
const publicSrs = publishedModule(
  `CASE ${card}.item_type WHEN 'VOCAB' THEN (SELECT module_id FROM vocabulary WHERE id=${card}.item_id) WHEN 'KANJI' THEN (SELECT module_id FROM kanji WHERE id=${card}.item_id) WHEN 'GRAMMAR' THEN (SELECT module_id FROM grammar_patterns WHERE id=${card}.item_id) END`,
);
function sm2(quality: number, previous: Row | null, stamp: string) {
  let repetitions = previous?.repetitions || 0,
    interval = previous?.interval || 0,
    ease = previous?.ease_factor || 2.5;
  if (quality >= 3) {
    interval = repetitions === 0 ? 1 : repetitions === 1 ? 6 : Math.round(interval * ease);
    repetitions++;
  } else {
    repetitions = 0;
    interval = 1;
  }
  ease = Number(Math.max(1.3, ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)).toFixed(2));
  const next = new Date(stamp);
  next.setUTCDate(next.getUTCDate() + interval);
  return {
    repetitions,
    interval,
    ease,
    next: next.toISOString(),
    status: repetitions > 5 && interval >= 21 ? 'MASTERED' : repetitions > 1 ? 'REVIEWING' : 'LEARNING',
  };
}
export class Srs extends LearningDB {
  async review(input: unknown) {
    const p = z
      .object({ itemType: itemTypes, itemId: z.number().int().positive(), quality: z.number().int().min(0).max(5) })
      .strict()
      .safeParse(input);
    if (!p.success) throw new HttpError(400, 'Invalid SRS review');
    const d = p.data;
    const condition = `EXISTS(SELECT 1 FROM ${tables[d.itemType]} t WHERE t.id=? AND ${publishedModule('t.module_id')})`;
    if (!(await this.sql(`SELECT 1 WHERE ${condition}`, d.itemId).first()))
      throw new HttpError(404, 'Review item not found');
    const select = () =>
      this.sql(
        'SELECT * FROM user_flashcard_progress WHERE user_id=? AND item_type=? AND item_id=?',
        this.userId,
        d.itemType,
        d.itemId,
      ).first<Row>();
    const previous = await select(),
      stamp = utcNow();
    if (previous && previous.next_review > stamp)
      return { ...decode('user_flashcard_progress', previous), xpEarned: 0 };
    const next = sm2(d.quality, previous, stamp),
      version = previous?.version ?? -1,
      operation = crypto.randomUUID();
    try {
      const r = await this.batch([
        this.guard(condition, d.itemId),
        this.guard(
          'coalesce((SELECT version FROM user_flashcard_progress WHERE user_id=? AND item_type=? AND item_id=?),-1)=?',
          this.userId,
          d.itemType,
          d.itemId,
          version,
        ),
        this.sql(
          `INSERT INTO user_flashcard_progress(user_id,item_type,item_id,repetitions,interval,ease_factor,next_review,last_review,status,version) VALUES (?,?,?,?,?,?,?,?,?,0)
          ON CONFLICT(user_id,item_type,item_id) DO UPDATE SET repetitions=excluded.repetitions,interval=excluded.interval,ease_factor=excluded.ease_factor,next_review=excluded.next_review,last_review=excluded.last_review,status=excluded.status,version=version+1,updated_at=excluded.last_review RETURNING *`,
          this.userId,
          d.itemType,
          d.itemId,
          next.repetitions,
          next.interval,
          next.ease,
          next.next,
          stamp,
          next.status,
        ),
        this.xp(`srs:${this.userId}:${d.itemType}:${d.itemId}:${version + 1}`, operation, 2, 'srs'),
      ]);
      return { ...decode('user_flashcard_progress', r[3].results[0]), xpEarned: 2 };
    } catch (e) {
      if (isGuardError(e)) {
        const current = await select();
        if (current && current.next_review > utcNow())
          return { ...decode('user_flashcard_progress', current), xpEarned: 0 };
        throw new HttpError(409, 'Review changed; reload');
      }
      throw e;
    }
  }
  // A word, kanji or grammar pattern the learner picks from its reference page: it joins the deck due
  // now, so it shows in today's review. Picking one already in the deck changes nothing.
  async add(input: unknown) {
    const p = z.object({ itemType: itemTypes, itemId: z.number().int().positive() }).strict().safeParse(input);
    if (!p.success) throw new HttpError(400, 'Invalid review item');
    const d = p.data;
    const condition = `EXISTS(SELECT 1 FROM ${tables[d.itemType]} t WHERE t.id=? AND ${publishedModule('t.module_id')})`;
    const r = await this.sql(
      `INSERT INTO user_flashcard_progress(user_id,item_type,item_id,next_review,version) SELECT ?,?,?,?,0 WHERE ${condition}
      ON CONFLICT(user_id,item_type,item_id) DO NOTHING RETURNING id`,
      this.userId,
      d.itemType,
      d.itemId,
      utcNow(),
      d.itemId,
    ).first();
    if (r) return { tracked: true, added: true };
    if (!(await this.tracked(d.itemType, d.itemId)).tracked) throw new HttpError(404, 'Review item not found');
    return { tracked: true, added: false };
  }
  async tracked(itemType: string, itemId: number) {
    const row = await this.sql(
      'SELECT next_review FROM user_flashcard_progress WHERE user_id=? AND item_type=? AND item_id=?',
      this.userId,
      itemType,
      itemId,
    ).first<Row>();
    return { tracked: !!row, nextReview: row?.next_review ?? null };
  }
  async due(type: string | undefined, limit: number) {
    const rows = (
      await this.sql(
        `SELECT * FROM user_flashcard_progress WHERE user_id=? AND next_review<=? AND ${publicSrs}${type ? ' AND item_type=?' : ''} ORDER BY next_review,id LIMIT ?`,
        this.userId,
        utcNow(),
        ...(type ? [type] : []),
        limit,
      ).all<Row>()
    ).results;
    const items = await this.items(rows.map(r => ({ type: r.item_type, id: r.item_id })));
    return rows
      .filter(r => items.has(`${r.item_type}:${r.item_id}`))
      .map(r => ({ ...decode('user_flashcard_progress', r), itemData: items.get(`${r.item_type}:${r.item_id}`) }));
  }
  // Vocabulary and kanji from lessons the learner has opened that are not yet in their review deck,
  // in course order, so a daily session can introduce a few new cards after the due ones.
  async fresh(limit: number) {
    const started = `SELECT p.module_id FROM user_module_progress p WHERE p.user_id=? AND ${publishedModule('p.module_id')}`;
    const untracked = (type: string) =>
      `NOT EXISTS(SELECT 1 FROM user_flashcard_progress f WHERE f.user_id=? AND f.item_type='${type}' AND f.item_id=t.id)`;
    const rows = (
      await this.sql(
        `SELECT q.type,q.id FROM (
          SELECT 'VOCAB' type,t.id,t.module_id FROM vocabulary t WHERE t.module_id IN (${started}) AND ${untracked('VOCAB')}
          UNION ALL
          SELECT 'KANJI' type,t.id,t.module_id FROM kanji t WHERE t.module_id IN (${started}) AND ${untracked('KANJI')}
        ) q JOIN learning_modules m ON m.id=q.module_id ORDER BY m.sort_order,m.id,q.type DESC,q.id LIMIT ?`,
        this.userId,
        this.userId,
        this.userId,
        this.userId,
        limit,
      ).all<Row>()
    ).results;
    const items = await this.items(rows.map(r => ({ type: r.type, id: r.id })));
    return rows
      .filter(r => items.has(`${r.type}:${r.id}`))
      .map(r => ({ itemType: r.type, itemId: r.id, itemData: items.get(`${r.type}:${r.id}`) }));
  }
  // One query per item type instead of one per card.
  private async items(refs: { type: string; id: number }[]) {
    const out = new Map<string, Row>();
    for (const type of ['VOCAB', 'KANJI', 'GRAMMAR'] as const) {
      const ids = refs.filter(r => r.type === type).map(r => r.id);
      if (!ids.length) continue;
      const rows = (
        await this.sql(
          `SELECT * FROM ${tables[type]} WHERE id IN (SELECT value FROM json_each(?))`,
          JSON.stringify(ids),
        ).all<Row>()
      ).results;
      for (const row of rows) out.set(`${type}:${row.id}`, decode(tables[type], row));
    }
    return out;
  }
  async stats() {
    const rows = (
      await this.sql(
        `SELECT item_type,status,count(*) n,sum(CASE WHEN next_review<=? THEN 1 ELSE 0 END) due FROM user_flashcard_progress WHERE user_id=? AND ${publicSrs} GROUP BY item_type,status`,
        utcNow(),
        this.userId,
      ).all()
    ).results;
    const count = (keep: (r: Row) => boolean) => rows.filter(keep).reduce((n, r) => n + Number(r.n), 0);
    // Words and kanji counted apart, for the learner's progress panel.
    const byType = (type: string) => ({
      tracked: count(r => r.item_type === type),
      mastered: count(r => r.item_type === type && r.status === 'MASTERED'),
    });
    return {
      dueCount: rows.reduce((n, r) => n + Number(r.due), 0),
      learning: count(r => r.status === 'LEARNING'),
      reviewing: count(r => r.status === 'REVIEWING'),
      mastered: count(r => r.status === 'MASTERED'),
      totalTracked: count(() => true),
      byType: { VOCAB: byType('VOCAB'), KANJI: byType('KANJI') },
    };
  }
}
