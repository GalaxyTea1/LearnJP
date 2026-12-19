import columns from './columns.json';
import { signingKey } from './signing-key';
import { HttpError } from './http';
import { requireRole, type AuthUser } from './auth';
import { edgeCache, noCache, type PublicCache } from './content-cache';
export { HttpError } from './http';

type Row = Record<string, any>;
type Field = { name: string; column: string; type: string };
const schema: Record<string, Field[]> = columns;
const guest = () => ({ status: 'NOT_STARTED', progressPercent: 0 });
export async function quizRevision(id: number, questions: Row[], secret: string) {
  if (!secret || secret.length < 32) throw new HttpError(503, 'Quiz revision secret is not configured');
  const content = questions.map(q => [
    q.id,
    q.question,
    q.options,
    q.correctIndex,
    q.explanation,
    q.questionType,
    q.points,
  ]);
  const key = await signingKey(secret);
  const digest = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(JSON.stringify(['quiz-v1', id, content])),
  );
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export function decode(table: string, row: Row): Row {
  return Object.fromEntries(
    schema[table].map(f => [
      f.name,
      row[f.column] == null
        ? null
        : f.type === 'Json'
          ? JSON.parse(row[f.column])
          : f.type === 'Boolean'
            ? Boolean(row[f.column])
            : row[f.column],
    ]),
  );
}
export function positive(value: string | null, fallback?: number, max = 2147483647): number {
  if (value === null && fallback !== undefined) return fallback;
  if (
    !value ||
    !/^\d+$/.test(value) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) < 1 ||
    Number(value) > max
  )
    throw new HttpError(400, 'Invalid positive integer');
  return Number(value);
}
export interface ReferenceItem {
  id: number;
  name: string;
  meaning: string;
  level: string;
  moduleId: number;
  unitNumber: number;
}

/** A kanji's On and Kun readings as stored ("ニチ, ジツ", "ひ, -び, -か"). */
export interface KanjiReadings {
  id: number;
  name: string;
  onyomi: string | null;
  kunyomi: string | null;
}
/** One line of a dialogue, with its own recording (shadowing). */
export interface DialogueLine {
  id: number;
  speaker: string;
  japanese: string;
  hiragana: string | null;
  romaji: string | null;
  translation: string | null;
  audioUrl: string;
}
/** A lesson's dialogue whose every line has a recording: the material of the shadowing page. */
export interface Dialogue {
  id: number;
  title: string;
  context: string | null;
  level: string;
  moduleId: number;
  unitNumber: number;
  lessonTitle: string;
  lines: DialogueLine[];
}
/** One word of a level's vocabulary list. */
export interface VocabItem {
  id: number;
  name: string;
  reading: string | null;
  meaning: string;
  moduleId: number;
  unitNumber: number;
}
/** A word's page: every lesson that teaches it, first teaching first. */
export interface WordEntry {
  word: string;
  senses: {
    id: number;
    reading: string | null;
    romaji: string;
    meaning: string;
    type: string;
    exampleJp: string | null;
    exampleEn: string | null;
    level: string;
    moduleId: number;
    unitNumber: number;
    moduleTitle: string;
  }[];
  /** Kanji of the word that have a page of their own. */
  kanji: { name: string; meaning: string }[];
  /** The other words of the lesson that first teaches it, in lesson order. */
  lesson: string[];
}
/** A word that uses a given kanji: [word, reading, meaning, level]. */
export type KanjiWord = [string, string | null, string, string];
const WORDS_PER_KANJI = 8;
const LEVEL_ORDER = "instr('N5N4N3N2N1', l.level)";

const REFERENCE_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];

export class Content {
  private cached: PublicCache;
  constructor(
    private db: D1Database,
    private revisionKey: string,
    private userId?: number,
    private preview = false,
    cache: PublicCache = noCache,
  ) {
    // Preview shows drafts to staff; it must never populate or read the public cache.
    this.cached = preview ? noCache : cache;
  }
  // For a query that already joins learning_modules m and jlpt_levels l. A plain condition on the
  // joined rows reads a few rows per match; an IN (SELECT ...) list reads every module each time.
  private get publishedJoin() {
    return this.preview ? '1=1' : "m.content_status='PUBLISHED' AND l.level IN ('N5','N4','N3','N2','N1')";
  }
  private get modulesWhere() {
    return this.preview
      ? '1=1'
      : "content_status='PUBLISHED' AND level_id IN (SELECT id FROM jlpt_levels WHERE level IN ('N5','N4','N3','N2','N1'))";
  }
  async progress(moduleId: number) {
    if (!this.userId) return guest();
    const rows = await this.rows('user_module_progress', 'user_id=? AND module_id=?', [this.userId, moduleId]);
    return rows[0] || guest();
  }
  async rows(table: string, where = '1=1', values: any[] = [], order = 'id', limit?: [number, number]): Promise<Row[]> {
    if (!schema[table]) throw new Error('Unknown table');
    const sql = `SELECT * FROM "${table}" WHERE ${where} ORDER BY ${order}` + (limit ? ' LIMIT ? OFFSET ?' : '');
    const result = await this.db
      .prepare(sql)
      .bind(...values, ...(limit || []))
      .all();
    return result.results.map(row => decode(table, row));
  }
  async module(id: number): Promise<Row> {
    const [module] = await this.rows('learning_modules', `id=? AND ${this.modulesWhere}`, [id]);
    if (!module) throw new HttpError(404, 'Learning module not found');
    return module;
  }
  async counts(id: number) {
    // Trigger-maintained counts (migration 0008): one row instead of an index scan per type.
    const row = await this.db
      .prepare(
        `SELECT coalesce(c.vocabulary,0) AS vocabulary, coalesce(c.kanji,0) AS kanji,
      coalesce(c.grammar,0) AS grammarPatterns, coalesce(c.quiz,0) AS quizQuestions
      FROM (SELECT ? AS id) m LEFT JOIN module_content_counts c ON c.module_id=m.id`,
      )
      .bind(id)
      .first();
    return row;
  }
  async modules(params: URLSearchParams): Promise<Row[]> {
    let where = this.modulesWhere;
    const values: any[] = [];
    if (params.has('levelId')) {
      where += ' AND level_id=?';
      values.push(positive(params.get('levelId')));
    }
    if (params.has('level')) {
      where += ' AND level_id IN (SELECT id FROM jlpt_levels WHERE level=?)';
      values.push(params.get('level')!.toUpperCase());
    }
    const modules = await this.cached(
      `modules:${params.has('levelId') ? values[0] : ''}:${params.has('level') ? values.at(-1) : ''}`,
      async () => {
        const result = await this.db
          .prepare(
            `SELECT m.*,
        coalesce(c.vocabulary,0) AS count_vocabulary, coalesce(c.kanji,0) AS count_kanji,
        coalesce(c.grammar,0) AS count_grammar, coalesce(c.quiz,0) AS count_quiz
        FROM learning_modules m LEFT JOIN module_content_counts c ON c.module_id=m.id
        WHERE ${where} ORDER BY level_id,unit_number`,
          )
          .bind(...values)
          .all<Row>();
        const levels = await this.rows('jlpt_levels');
        return result.results.map((row): Row => {
          const m = decode('learning_modules', row);
          const l = levels.find(l => l.id === m.levelId)!;
          return {
            ...m,
            level: { level: l.level, title: l.title, color: l.color },
            _count: {
              vocabulary: row.count_vocabulary,
              kanji: row.count_kanji,
              grammarPatterns: row.count_grammar,
              quizQuestions: row.count_quiz,
            },
          };
        });
      },
    );
    const progresses = this.userId ? await this.rows('user_module_progress', 'user_id=?', [this.userId]) : [];
    return modules.map(m => {
      const p = progresses.find(p => p.moduleId === m.id) || guest();
      return { ...m, status: p.status, progressPercent: p.progressPercent };
    });
  }
  async levels(code?: string) {
    const levels = await this.cached(`levels:${code?.toUpperCase() ?? ''}`, () =>
      this.rows('jlpt_levels', code ? 'level=?' : '1=1', code ? [code.toUpperCase()] : [], 'sort_order'),
    );
    if (code) {
      if (!levels[0]) throw new HttpError(404, 'Level not found');
      const modules = await this.modules(new URLSearchParams({ levelId: String(levels[0].id) }));
      return { ...levels[0], modules: modules.map(({ level, ...m }) => m) };
    }
    const modules = await this.modules(new URLSearchParams());
    return levels.map(l => {
      const items = modules.filter(m => m.levelId === l.id);
      return {
        ...l,
        _count: { modules: items.length },
        userProgressPercent: items.length
          ? Math.round(items.reduce((sum, m) => sum + m.progressPercent, 0) / items.length)
          : 0,
      };
    });
  }
  async questions(id: number) {
    return this.cached(`quiz:${id}`, async () => {
      await this.module(id);
      const questions = await this.rows('quiz_questions', 'module_id=?', [id]);
      return this.publicQuiz(id, questions);
    });
  }
  private async publicQuiz(id: number, questions: Row[]) {
    // Whitelist the public fields. Never expose correctIndex or explanation.
    return {
      questions: this.preview
        ? questions
        : questions.map(q => ({
            id: q.id,
            moduleId: q.moduleId,
            question: q.question,
            options: q.options,
            questionType: q.questionType,
            points: q.points,
          })),
      quizRevision: await quizRevision(id, questions, this.revisionKey),
    };
  }
  async full(id: number, full: boolean) {
    // Only learner progress is personal; the lesson body is shared and cacheable.
    const lesson = await this.cached(`module:${id}:${full}`, () => this.lesson(id, full));
    return { ...lesson, userProgress: await this.progress(id) };
  }
  private async lesson(id: number, full: boolean) {
    const module = await this.module(id);
    const [level] = await this.rows('jlpt_levels', 'id=?', [module.levelId]);
    if (!full) return { ...module, level, _count: await this.counts(id) };
    // Each child query constrains its own ancestry; draft parents can never leak through IDs.
    const published = this.preview ? '1=1' : "status='PUBLISHED'";
    const sectionIds = `SELECT id FROM lesson_sections WHERE module_id=? AND ${published}`;
    const child = `section_id IN (${sectionIds}) AND ${published}`;
    const definitions = [
      ['lesson_sections', `module_id=? AND ${published}`, 'sort_order,id'],
      ['conversations', child, 'sort_order,id'],
      ['conversation_lines', `conversation_id IN (SELECT id FROM conversations WHERE ${child})`, 'sort_order,id'],
      ['listening_content', child, 'sort_order,id'],
      ['reading_passages', child, 'sort_order,id'],
      ['writing_tasks', child, 'sort_order,id'],
      [
        'lesson_exercises',
        `${child} AND (reading_passage_id IS NULL OR reading_passage_id IN (SELECT id FROM reading_passages WHERE ${published} AND section_id IN (${sectionIds}))) AND (listening_id IS NULL OR listening_id IN (SELECT id FROM listening_content WHERE ${published} AND section_id IN (${sectionIds})))`,
        'sort_order,id',
      ],
      ['vocabulary', 'module_id=?', 'id'],
      ['kanji', 'module_id=?', 'id'],
      ['grammar_patterns', 'module_id=?', 'id'],
      [
        'grammar_examples',
        'grammar_pattern_id IN (SELECT id FROM grammar_patterns WHERE module_id=?)',
        'sort_order,id',
      ],
      ['quiz_questions', 'module_id=?', 'id'],
    ];
    const results = await this.db.batch(
      definitions.map(([table, where, order]) =>
        this.db
          .prepare(`SELECT * FROM ${table} WHERE ${where} ORDER BY ${order}`)
          .bind(...Array((where.match(/\?/g) || []).length).fill(id)),
      ),
    );
    const data: Record<string, Row[]> = Object.fromEntries(
      definitions.map(([t], i) => [t, results[i].results.map(r => decode(t, r as Row))]),
    );
    const sections = data.lesson_sections.map(s => ({
      ...s,
      conversations: data.conversations
        .filter(c => c.sectionId === s.id)
        .map(c => ({ ...c, lines: data.conversation_lines.filter(l => l.conversationId === c.id) })),
      listeningContent: data.listening_content.filter(l => l.sectionId === s.id),
      readingPassages: data.reading_passages
        .filter(r => r.sectionId === s.id)
        .map(r => ({ ...r, exercises: data.lesson_exercises.filter(e => e.readingPassageId === r.id) })),
      writingTasks: data.writing_tasks.filter(w => w.sectionId === s.id),
      exercises: data.lesson_exercises.filter(e => e.sectionId === s.id),
    }));
    // The parent was already checked at entry; reuse the batched quiz rows.
    const quiz = await this.publicQuiz(id, data.quiz_questions);
    return {
      ...module,
      level,
      sections,
      vocabulary: data.vocabulary,
      kanji: data.kanji,
      grammarPatterns: data.grammar_patterns.map(g => ({
        ...g,
        examples: data.grammar_examples.filter(e => e.grammarPatternId === g.id),
      })),
      quizQuestions: quiz.questions.map(({ moduleId, ...q }) => q),
      quizRevision: quiz.quizRevision,
    };
  }
  async items(kind: string, params: URLSearchParams, id?: number, character?: string) {
    const query = [...params].filter(([k]) => k !== 'preview').sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return this.cached(`items:${kind}:${id ?? ''}:${character ?? ''}:${new URLSearchParams(query)}`, () =>
      this.itemRows(kind, params, id, character),
    );
  }
  private async itemRows(kind: string, params: URLSearchParams, id?: number, character?: string) {
    const table = { vocabulary: 'vocabulary', kanji: 'kanji', grammar: 'grammar_patterns' }[kind]!;
    const single = id !== undefined || character !== undefined;
    // One item checks its own module; a list keeps the module list, read once for every row.
    let where = this.preview
      ? '1=1'
      : single
        ? `EXISTS (SELECT 1 FROM learning_modules m JOIN jlpt_levels l ON l.id=m.level_id WHERE m.id="${table}".module_id AND ${this.publishedJoin})`
        : `module_id IN (SELECT id FROM learning_modules WHERE ${this.modulesWhere})`;
    const args: any[] = [];
    if (id !== undefined) {
      where += ' AND id=?';
      args.push(id);
    }
    if (character !== undefined) {
      where += ' AND character=?';
      args.push(character);
    }
    for (const [query, column] of [
      ['moduleId', 'module_id'],
      ['level', 'level'],
      ...(kind === 'vocabulary' ? [['type', 'type']] : []),
    ]) {
      if (params.has(query)) {
        where += ` AND ${column}=?`;
        args.push(query === 'moduleId' ? positive(params.get(query)) : params.get(query));
      }
    }
    const search = params.get('q') ?? params.get('search');
    if (search) {
      if (search.length > 100) throw new HttpError(400, 'Search is too long');
      where += ' AND id IN (SELECT item_id FROM content_search WHERE kind=? AND instr(search_text,?)>0)';
      args.push(kind, search.toLowerCase());
    }
    const page = positive(params.get('page'), 1, 100000),
      limit = positive(params.get('limit'), 20, 100);
    const rows = await this.rows(table, where, args, 'id', single ? [1, 0] : [limit, (page - 1) * limit]);
    if (single && !rows.length) throw new HttpError(404, 'Content not found');
    // Only the modules of these rows, not every published module.
    const moduleIds = [...new Set(rows.map(r => r.moduleId).filter(v => v != null))];
    const modules = moduleIds.length
      ? await this.rows(
          'learning_modules',
          `id IN (${moduleIds.map(() => '?').join(',')}) AND ${this.modulesWhere}`,
          moduleIds,
        )
      : [];
    const examples =
      kind === 'grammar' && rows.length
        ? await this.rows(
            'grammar_examples',
            `grammar_pattern_id IN (${rows.map(() => '?').join(',')})`,
            rows.map(r => r.id),
            'sort_order,id',
          )
        : [];
    const items = rows.map(r => {
      const m = modules.find(m => m.id === r.moduleId)!;
      return {
        ...r,
        module: !m ? null : single ? m : { id: m.id, title: m.title, unitNumber: m.unitNumber },
        ...(kind === 'grammar' ? { examples: examples.filter(e => e.grammarPatternId === r.id) } : {}),
      };
    });
    if (single) return { data: items[0] };
    const total = Number(
      (await this.db
        .prepare(`SELECT count(*) AS n FROM ${table} WHERE ${where}`)
        .bind(...args)
        .first<{ n: number }>())!.n,
    );
    return { data: items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
  /**
   * Every published grammar pattern or kanji once, in course order: the first lesson that teaches it
   * owns its page. Grammar repeated in review lessons and kanji taught again later are left out.
   */
  async reference(kind: 'grammar' | 'kanji'): Promise<ReferenceItem[]> {
    return this.durable(`reference:${kind}`, async () => {
      const table = kind === 'grammar' ? 'grammar_patterns' : 'kanji';
      const key = kind === 'grammar' ? 'pattern' : 'character';
      const { results } = await this.db
        .prepare(
          `SELECT t.id, t.${key} AS name, t.meaning, l.level, m.id AS moduleId, m.unit_number AS unitNumber
           FROM ${table} t JOIN learning_modules m ON m.id=t.module_id JOIN jlpt_levels l ON l.id=m.level_id
           WHERE ${this.publishedJoin}
           ORDER BY instr('N5N4N3N2N1', l.level), m.unit_number, t.id`,
        )
        .all<ReferenceItem>();
      const seen = new Set<string>();
      return results.filter(r => {
        const name = String(r.name).trim();
        if (!name || seen.has(name)) return false;
        seen.add(name);
        return true;
      });
    });
  }

  /** On and Kun readings of a level's kanji, for the games: the same kanji, in the same order, as reference('kanji'). */
  async kanjiReadings(level: string): Promise<KanjiReadings[]> {
    return this.durable(`reference:kanji-readings:${level}`, async () => {
      const own = new Set((await this.reference('kanji')).filter(k => k.level === level).map(k => Number(k.id)));
      const { results } = await this.db
        .prepare(
          `SELECT t.id, t.character AS name, t.onyomi, t.kunyomi
           FROM kanji t JOIN learning_modules m ON m.id=t.module_id JOIN jlpt_levels l ON l.id=m.level_id
           WHERE l.level=? AND ${this.publishedJoin}
           ORDER BY m.unit_number, t.id`,
        )
        .bind(level)
        .all<KanjiReadings>();
      return results.filter(r => own.has(Number(r.id)));
    });
  }

  /**
   * A level's published dialogues in lesson order, each with all its lines, for shadowing. Only
   * dialogues where every line has its own recording: shadowing is done one line at a time.
   */
  async dialogues(level: string): Promise<Dialogue[]> {
    return this.durable(`reference:dialogues:${level}`, async () => {
      const { results } = await this.db
        .prepare(
          `SELECT c.id, c.title, c.context, l.level, m.id AS moduleId, m.unit_number AS unitNumber, m.title AS lessonTitle,
             cl.id AS lineId, cl.speaker, cl.japanese, cl.hiragana, cl.romaji, cl.translation, cl.audio_url AS audioUrl
           FROM conversation_lines cl JOIN conversations c ON c.id=cl.conversation_id
           JOIN lesson_sections s ON s.id=c.section_id JOIN learning_modules m ON m.id=s.module_id
           JOIN jlpt_levels l ON l.id=m.level_id
           WHERE l.level=? AND c.status='PUBLISHED' AND s.status='PUBLISHED'
             AND ${this.publishedJoin}
           ORDER BY m.unit_number, s.sort_order, s.id, c.sort_order, c.id, cl.sort_order, cl.id`,
        )
        .bind(level)
        .all<Row>();
      const byId = new Map<number, Dialogue & { complete: boolean }>();
      for (const r of results) {
        const id = Number(r.id);
        let d = byId.get(id);
        if (!d)
          byId.set(
            id,
            (d = {
              id,
              title: String(r.title ?? ''),
              context: (r.context as string | null) ?? null,
              level: String(r.level),
              moduleId: Number(r.moduleId),
              unitNumber: Number(r.unitNumber),
              lessonTitle: String(r.lessonTitle ?? ''),
              lines: [],
              complete: true,
            }),
          );
        const audioUrl = String(r.audioUrl ?? '').trim();
        if (!/^\/audio\/[0-9a-f]{32}\.mp3$/.test(audioUrl)) d.complete = false;
        d.lines.push({
          id: Number(r.lineId),
          speaker: String(r.speaker ?? ''),
          japanese: String(r.japanese ?? ''),
          hiragana: (r.hiragana as string | null) ?? null,
          romaji: (r.romaji as string | null) ?? null,
          translation: (r.translation as string | null) ?? null,
          audioUrl,
        });
      }
      return [...byId.values()].filter(d => d.complete && d.lines.length).map(({ complete: _, ...d }) => d);
    });
  }
  /** One published dialogue with recordings, or null. */
  async dialogue(id: number): Promise<Dialogue | null> {
    const [row] = (
      await this.db
        .prepare(
          `SELECT l.level FROM conversations c JOIN lesson_sections s ON s.id=c.section_id
           JOIN learning_modules m ON m.id=s.module_id JOIN jlpt_levels l ON l.id=m.level_id WHERE c.id=?`,
        )
        .bind(id)
        .all<{ level: string }>()
    ).results;
    if (!row || !REFERENCE_LEVELS.includes(row.level)) return null;
    return (await this.dialogues(row.level)).find(d => d.id === id) ?? null;
  }

  /** Keeps a value built from public content (a rendered page, the sitemap) under the same cache rules. */
  remember<T>(key: string, compute: () => Promise<T>, durable = false): Promise<T> {
    return this.cached(key, compute, durable);
  }
  /** Large values built from many rows: also kept in D1, so a new data centre reads one row. */
  private durable<T>(key: string, compute: () => Promise<T>): Promise<T> {
    return this.cached(key, compute, true);
  }
  /** A level's published words, each once, in lesson order. */
  async vocabulary(level: string): Promise<VocabItem[]> {
    return this.durable(`reference:vocab:${level}`, async () => {
      const { results } = await this.db
        .prepare(
          `SELECT v.id, v.japanese AS name, v.hiragana AS reading, v.english AS meaning, m.id AS moduleId, m.unit_number AS unitNumber
           FROM vocabulary v JOIN learning_modules m ON m.id=v.module_id JOIN jlpt_levels l ON l.id=m.level_id
           WHERE l.level=? AND ${this.publishedJoin}
           ORDER BY m.unit_number, v.id`,
        )
        .bind(level)
        .all<VocabItem>();
      const seen = new Set<string>();
      return results.filter(r => {
        const name = String(r.name).trim();
        if (!name || seen.has(name)) return false;
        seen.add(name);
        return true;
      });
    });
  }
  /** A word's page data, or null when no published lesson teaches it. Looked up by migration 0010's index. */
  async word(text: string): Promise<WordEntry | null> {
    return this.cached(`word:${text}`, async () => {
      const { results } = await this.db
        .prepare(
          `SELECT v.id, v.hiragana AS reading, v.romaji, v.english AS meaning, v.type, v.example_jp AS exampleJp,
             v.example_en AS exampleEn, l.level, m.id AS moduleId, m.unit_number AS unitNumber, m.title AS moduleTitle
           FROM vocabulary v JOIN learning_modules m ON m.id=v.module_id JOIN jlpt_levels l ON l.id=m.level_id
           WHERE v.japanese=? AND ${this.publishedJoin}
           ORDER BY ${LEVEL_ORDER}, m.unit_number, v.id`,
        )
        .bind(text)
        .all<WordEntry['senses'][number]>();
      // The same reading and meaning taught again later adds nothing to the page.
      const seen = new Set<string>();
      const senses = results.filter(r => {
        const key = `${r.reading}|${r.meaning}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (!senses.length) return null;
      const [siblings, kanjiList] = await Promise.all([
        this.cached(`lesson-words:${senses[0].moduleId}`, async () =>
          (
            await this.db
              .prepare('SELECT japanese FROM vocabulary WHERE module_id=? ORDER BY id')
              .bind(senses[0].moduleId)
              .all<{ japanese: string }>()
          ).results.map(r => r.japanese),
        ),
        this.reference('kanji'),
      ]);
      const kanji = [...new Set([...text])].flatMap(c => {
        const k = kanjiList.find(r => r.name === c);
        return k ? [{ name: k.name, meaning: k.meaning }] : [];
      });
      const lesson = [...new Set(siblings.map(r => String(r).trim()))].filter(Boolean);
      return { word: text, senses, kanji, lesson };
    });
  }
  // Every published word once, and for each kanji the first words that use it, from one pass over
  // the vocabulary. Only read when a per-kanji entry or the sitemap misses the cache.
  private vocabIndex() {
    return this.durable('vocab-index', async () => {
      const { results } = await this.db
        .prepare(
          `SELECT v.japanese AS name, v.hiragana AS reading, v.english AS meaning, l.level
           FROM vocabulary v JOIN learning_modules m ON m.id=v.module_id JOIN jlpt_levels l ON l.id=m.level_id
           WHERE ${this.publishedJoin}
           ORDER BY ${LEVEL_ORDER}, m.unit_number, v.id`,
        )
        .all<{ name: string; reading: string | null; meaning: string; level: string }>();
      const words: string[] = [];
      const byKanji: Record<string, KanjiWord[]> = {};
      const seen = new Set<string>();
      for (const r of results) {
        const name = String(r.name).trim();
        if (!name || seen.has(name)) continue;
        seen.add(name);
        words.push(name);
        for (const c of new Set(name.match(/\p{Script=Han}/gu) ?? [])) {
          const list = (byKanji[c] ??= []);
          if (list.length < WORDS_PER_KANJI) list.push([name, r.reading, r.meaning, r.level]);
        }
      }
      return { words, byKanji };
    });
  }
  /** Every published word once, in course order. */
  async vocabWords(): Promise<string[]> {
    return (await this.vocabIndex()).words;
  }
  /** The first words of the course that use a kanji. */
  async kanjiWords(char: string): Promise<KanjiWord[]> {
    return this.cached(`kanji-words:${char}`, async () => (await this.vocabIndex()).byKanji[char] ?? []);
  }

  async templates(params: URLSearchParams, id?: number) {
    const args: any[] = [];
    let where = "is_published=1 AND level IN ('N5','N4','N3','N2','N1')";
    if (id !== undefined) {
      where += ' AND id=?';
      args.push(id);
    }
    if (params.has('level')) {
      where += ' AND level=?';
      args.push(params.get('level')!.toUpperCase());
    }
    const templates = await this.rows('test_templates', where, args, 'level DESC,id');
    if (id !== undefined && !templates.length) throw new HttpError(404, 'Published test template not found');
    const result = await Promise.all(
      templates.map(async t => {
        const sections = await this.rows('test_sections', 'template_id=?', [t.id], 'sort_order,id');
        // Preserve the legacy aggregate count; no learner identities or answers are returned.
        const attempts =
          id === undefined
            ? Number(
                (
                  await this.db
                    .prepare('SELECT count(*) n FROM user_test_attempts WHERE template_id=?')
                    .bind(t.id)
                    .first<{ n: number }>()
                )?.n || 0,
              )
            : 0;
        return {
          ...t,
          sections: await Promise.all(
            sections.map(async s => {
              if (id === undefined)
                return {
                  id: s.id,
                  sectionType: s.sectionType,
                  title: s.title,
                  durationMinutes: s.durationMinutes,
                  sortOrder: s.sortOrder,
                };
              const questions = await this.rows('test_questions', 'section_id=?', [s.id], 'sort_order,id');
              return {
                ...s,
                questions: questions.map(q => ({
                  id: q.id,
                  questionType: q.questionType,
                  passage: q.passage,
                  questionText: q.questionText,
                  options: q.options,
                  points: q.points,
                  sortOrder: q.sortOrder,
                })),
              };
            }),
          ),
          ...(id === undefined ? { _count: { attempts } } : {}),
        };
      }),
    );
    return id === undefined ? result : result[0];
  }
}

export async function readContent(
  request: Request,
  env: Env,
  user?: AuthUser,
  waitUntil?: (promise: Promise<unknown>) => void,
): Promise<{ data: unknown; meta?: unknown } | null> {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url),
    path = url.pathname.replace(/\/$/, ''),
    p = url.searchParams;
  const isContent =
    /^\/api\/v1\/(levels|modules|vocabulary|kanji|grammar|reference\/(grammar|kanji-words|kanji-readings|kanji|vocab|word|dialogues|dialogue)|quizzes\/module|tests\/templates|dictionary\/(search|jisho)|announcements\/(active|all))(\/|$)/.test(
      path,
    );
  if (!isContent) return null;
  if (p.get('preview') === 'true') {
    if (!user) throw new HttpError(403, 'Content preview requires administrator access');
    requireRole(user, ['ADMIN', 'MODERATOR']);
  }
  const content = new Content(
    env.DB,
    env.QUIZ_REVISION_SECRET,
    user?.id,
    p.get('preview') === 'true',
    edgeCache(env.DB, url.origin, waitUntil, env.CF_VERSION_METADATA?.id),
  );
  if (path === '/api/v1/announcements/all') {
    if (!user) throw new HttpError(401, 'Authentication required');
    requireRole(user, ['ADMIN', 'MODERATOR']);
    return { data: await content.rows('announcements', '1=1', [], 'created_at DESC,id') };
  }
  if (path === '/api/v1/announcements/active') {
    const rows = await content.rows(
      'announcements',
      'is_active=1 AND (expires_at IS NULL OR expires_at>?)',
      [new Date().toISOString()],
      'created_at DESC,id',
    );
    // Announcements are public: never return the author account.
    return { data: rows.map(r => ({ ...r, creator: null })) };
  }
  if (path === '/api/v1/dictionary/search' || path === '/api/v1/dictionary/jisho') {
    const query = p.get('q')?.trim();
    if (!query || query.length > 100) throw new HttpError(400, 'Search keyword must contain 1–100 characters');
    if (path.endsWith('/jisho')) return { data: await cachedJisho(query, url.origin, waitUntil) };
    const rows = await content.rows(
      'dictionary_entries',
      "level='N5' AND id IN (SELECT item_id FROM content_search WHERE kind='dictionary' AND instr(search_text,?)>0)",
      [query.toLowerCase()],
      'id',
      [positive(p.get('limit'), 20, 50), 0],
    );
    if (user)
      await env.DB.prepare(
        'INSERT INTO search_history(user_id,query,results_count) SELECT id,?,? FROM users WHERE id=? AND is_active=1',
      )
        .bind(query, rows.length, user.id)
        .run();
    return { data: rows };
  }
  if (path === '/api/v1/tests/templates') return { data: await content.templates(p) };
  let templateMatch = path.match(/^\/api\/v1\/tests\/templates\/([^/]+)$/);
  if (templateMatch) return { data: await content.templates(p, positive(templateMatch[1])) };
  if (path === '/api/v1/levels') return { data: await content.levels() };
  if (path === '/api/v1/reference/grammar' || path === '/api/v1/reference/kanji')
    return { data: await content.reference(path.endsWith('grammar') ? 'grammar' : 'kanji') };
  if (path === '/api/v1/reference/vocab') {
    const level = p.get('level') ?? '';
    if (!REFERENCE_LEVELS.includes(level)) throw new HttpError(400, 'Unknown level');
    return { data: await content.vocabulary(level) };
  }
  if (path === '/api/v1/reference/kanji-readings') {
    const level = p.get('level') ?? '';
    if (!REFERENCE_LEVELS.includes(level)) throw new HttpError(400, 'Unknown level');
    return { data: await content.kanjiReadings(level) };
  }
  if (path === '/api/v1/reference/dialogues') {
    const level = p.get('level') ?? '';
    if (!REFERENCE_LEVELS.includes(level)) throw new HttpError(400, 'Unknown level');
    return { data: await content.dialogues(level) };
  }
  if (path === '/api/v1/reference/dialogue') {
    const raw = p.get('id') ?? '';
    if (!/^[1-9]\d{0,9}$/.test(raw)) throw new HttpError(400, 'A dialogue id is required');
    const dialogue = await content.dialogue(Number(raw));
    if (!dialogue) throw new HttpError(404, 'Dialogue not found');
    return { data: dialogue };
  }
  if (path === '/api/v1/reference/word') {
    const word = p.get('w')?.trim() ?? '';
    if (!word || word.length > 40) throw new HttpError(400, 'A word of 1–40 characters is required');
    const entry = await content.word(word);
    if (!entry) throw new HttpError(404, 'Word not found');
    return { data: entry };
  }
  if (path === '/api/v1/reference/kanji-words') {
    const char = p.get('c') ?? '';
    if ([...char].length !== 1) throw new HttpError(400, 'One character is required');
    return { data: await content.kanjiWords(char) };
  }
  if (path === '/api/v1/modules') return { data: await content.modules(p) };
  let match = path.match(/^\/api\/v1\/levels\/([^/]+)$/);
  if (match) return { data: await content.levels(decodeURIComponent(match[1])) };
  match = path.match(/^\/api\/v1\/modules\/([^/]+)(\/full)?$/);
  if (match) return { data: await content.full(positive(match[1]), Boolean(match[2])) };
  match = path.match(/^\/api\/v1\/quizzes\/module\/([^/]+)$/);
  if (match) {
    const quiz = await content.questions(positive(match[1]));
    return { data: quiz.questions, meta: { quizRevision: quiz.quizRevision } };
  }
  match = path.match(/^\/api\/v1\/(vocabulary|kanji|grammar)(?:\/([^/]+))?$/);
  if (match) return content.items(match[1], p, match[2] ? positive(match[2]) : undefined);
  match = path.match(/^\/api\/v1\/kanji\/char\/([^/]+)$/);
  if (match) return content.items('kanji', p, undefined, decodeURIComponent(match[1]));
  return null;
}

// Jisho answers slowly (about a second) and sometimes not at all, and a word's entry rarely
// changes, so a successful lookup is kept at the edge for a day. Failures are never stored.
const JISHO_TTL_SECONDS = 86400;
export async function cachedJisho(
  query: string,
  origin: string,
  waitUntil?: (promise: Promise<unknown>) => void,
  search: (query: string) => Promise<unknown> = searchJisho,
  cache: Cache | undefined = (globalThis as { caches?: { default?: Cache } }).caches?.default,
) {
  if (!cache) return search(query);
  const key = new Request(`${origin}/__jisho-cache/v1/${encodeURIComponent(query.toLowerCase())}`);
  try {
    const hit = await cache.match(key);
    if (hit) return await hit.json();
  } catch {
    /* Treat an unreadable entry as a miss. */
  }
  const data = await search(query);
  const put = cache
    .put(
      key,
      new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${JISHO_TTL_SECONDS}` },
      }),
    )
    .catch(() => {});
  if (waitUntil) waitUntil(put);
  else await put;
  return data;
}

export async function searchJisho(query: string, fetcher: typeof fetch = fetch) {
  const url = new URL('https://jisho.org/api/v1/search/words');
  url.searchParams.set('keyword', query);
  const signal = AbortSignal.timeout(8000);
  try {
    const response = await fetcher(url, { signal, redirect: 'manual', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Upstream unavailable');
    const payload = (await response.json()) as any;
    if (!Array.isArray(payload?.data)) throw new Error('Invalid payload');
    return payload.data.slice(0, 15).map((item: any) => {
      if (
        !Array.isArray(item.japanese) ||
        !item.japanese.length ||
        !Array.isArray(item.senses) ||
        item.japanese.some(
          (j: any) =>
            !j ||
            (j.word !== undefined && typeof j.word !== 'string') ||
            (j.reading !== undefined && typeof j.reading !== 'string'),
        ) ||
        item.senses.some(
          (s: any) =>
            !Array.isArray(s?.english_definitions) || s.english_definitions.some((d: any) => typeof d !== 'string'),
        ) ||
        (item.jlpt !== undefined && (!Array.isArray(item.jlpt) || item.jlpt.some((l: any) => typeof l !== 'string')))
      )
        throw new Error('Invalid payload');
      return {
        jp: item.japanese[0].word || item.japanese[0].reading || query,
        rom: item.japanese[0].reading || '',
        en: item.senses[0]?.english_definitions.join(', ') || '',
        type: 'vocab',
        level: item.jlpt?.[0]?.replace('jlpt-', '').toUpperCase() || 'Jisho',
        example: '',
        exampleEn: '',
      };
    });
  } catch {
    throw new HttpError(signal.aborted ? 504 : 502, 'Dictionary service temporarily unavailable');
  }
}
