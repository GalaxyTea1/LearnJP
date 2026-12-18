// Multiple-choice questions for the Fuji climb and challenges. Everything is plain logic over one level's
// reference lists (its words, kanji with their On/Kun readings, and grammar), so the same seed or the
// same encoded link always gives the same questions.
//
// Rules the options follow, so no option stands out:
// - every option of a question is the same kind of thing: four meanings, four word readings, four On
//   readings (katakana) or four Kun readings (hiragana);
// - a word reading keeps the word's own kana: for 飲みます every option is "…みます", for お茶 "お…";
// - a wrong option is never another valid reading of the same kanji.
import { hanVietOf } from '../utils/hanViet';
import { kanjiMeaning, vietnamese } from '../utils/referenceLinks';

export type Level = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export const LEVELS: Level[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
export type WordRef = { id: number; name: string; reading: string | null; meaning: string };
export type GrammarRef = { id: number; name: string; meaning: string; level: string };
export type KanjiReadingRef = {
  id: number;
  name: string;
  onyomi: string | null;
  kunyomi: string | null;
  meaning?: string;
};
/** One level's material, each list in course order (first lesson first). */
export type Pool = { level: Level; words: WordRef[]; kanji: KanjiReadingRef[]; grammar: GrammarRef[] };

/** vm: a word, pick its meaning. vr: a word, pick its reading. gm: a meaning, pick its grammar pattern.
 *  ko: a kanji, pick its On reading. kk: a kanji, pick its Kun reading. */
export type Kind = 'vm' | 'vr' | 'gm' | 'ko' | 'kk';
/** 1: the first lessons' meanings. 2: readings and On. 3: Kun, close look-alike readings, the last lessons. */
export type Tier = 1 | 2 | 3;
const TIER_KINDS: Record<Tier, Kind[]> = { 1: ['vm', 'gm'], 2: ['vr', 'ko', 'vm'], 3: ['kk', 'vr', 'gm'] };
/** Which part of the level's lessons a tier draws from, as fractions of each list. */
const TIER_RANGE: Record<Tier, [number, number]> = { 1: [0, 0.5], 2: [0, 1], 3: [0.4, 1] };

/** What a question is, small enough to put in a link: the four items in the order shown, and the right one. */
export type Spec = { kind: Kind; level: Level; ids: number[]; answer: number };
export type Question = Spec & {
  prompt: string;
  ask: string;
  options: string[];
  hint: string | null;
  /** Whether the prompt and the options are Japanese (for lang and type size). */
  japanesePrompt: boolean;
  japaneseOptions: boolean;
};

/** Deterministic random numbers in [0, 1) from a 32-bit seed (mulberry32). */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export type Rng = () => number;
export const newSeed = () => (Date.now() ^ (Math.random() * 2 ** 32)) >>> 0;
export function shuffle<T>(list: T[], rng: Rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// —— Text helpers ——
const KANJI = /[㐀-鿿々]/;
const KANJI_RUN = /[㐀-鿿々]+|[^㐀-鿿々]+/g;
const WORD_CHARS = /^[぀-ヿ㐀-鿿々ー]+$/;
const clean = (text: string) => text.trim().replace(/\s+/g, ' ');
/** Katakana to hiragana; everything else unchanged. */
export const hiragana = (text: string) =>
  text.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
/** Hiragana to katakana: On readings are always shown in katakana. */
export const katakana = (text: string) =>
  text.replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
/** The readings in a stored list ("ニチ, ジツ", "すべる、なめらか", "た.べる", "-び"), cleaned, in order. */
export function readings(text: string | null | undefined) {
  return [
    ...new Set(
      (text ?? '')
        .split(/[、,，;；\s]+/)
        .map(r => r.replace(/[.\-－‐（）()]/g, '').trim())
        .filter(r => r && /^[぀-ヿー]+$/.test(r)),
    ),
  ];
}
const moras = (text: string) => text.replace(/[ゃゅょャュョ]/g, '').length;

/**
 * A word split into its kanji and kana: 飲みます → [slot, "みます"], with the reading of each slot
 * ("の"). Null when the reading does not line up with the written word.
 */
export type Frame = { parts: (string | null)[]; slots: string[]; shape: string };
export function frame(name: string, reading: string | null): Frame | null {
  // One reading only: "なな/しち" and the like are left out.
  if (!reading || !/^[\u3040-\u30ffー]+$/.test(reading.trim()) || !WORD_CHARS.test(name) || !KANJI.test(name))
    return null;
  const pieces = name.match(KANJI_RUN)!;
  const parts = pieces.map(p => (KANJI.test(p) ? null : hiragana(p)));
  const pattern = parts.map(p => (p === null ? '(.+?)' : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('');
  const m = hiragana(reading.trim()).match(new RegExp(`^${pattern}$`));
  // The kana as written and one □ per kanji: 飲みます → □みます, 紅茶 → □□.
  const shape = pieces.map(p => (KANJI.test(p) ? '□'.repeat([...p].length) : hiragana(p))).join('');
  return m ? { parts, slots: m.slice(1), shape } : null;
}
/** The frame's kana with other kanji readings in its slots: the look-alike options of a reading question. */
export const fill = (f: Frame, slots: string[]) => {
  let i = 0;
  return f.parts.map(p => p ?? slots[i++]).join('');
};

// —— Items: what each kind of question asks about, with its right answer ——
type Item = {
  id: number;
  prompt: string;
  answer: string;
  hint: string | null;
  /** Options must match this to look alike (same kana around the kanji, same word type…). */
  shape: string;
  /** For readings: the other correct readings, which must never be wrong options. */
  also?: string[];
  frame?: Frame;
};

/** The last kana of a word decides its type well enough: ます verbs, い adjectives, nouns. */
/**
 * A grammar pattern as a learner writes it: notes in brackets and labels after a colon dropped
 * ("N（vật）を Vます" → "N を Vます", "Vている：進行" → "Vている"). Null for entries that are not one
 * pattern: reviews and topics with a Vietnamese name ("Tổng ôn…", "Cách đếm đồ vật").
 */
export function patternText(name: string) {
  const text = clean(name.replace(/[（(][^）)]*[）)]/g, ' ').replace(/[：:][^／/]*$/, ''));
  if (!/[\u3040-\u30ff\u3400-\u9fff]/.test(text) || /[A-Za-z\u00c0-\u1ef9]{2,}/.test(text)) return null;
  return text;
}
const patternShape = (text: string) => (/^[NVA]/.test(text) ? text[0] : /^[～〜]/.test(text) ? '～' : 'jp');

/**
 * A word's type, so its meaning options are the same type: the meaning's own note first ("(nhóm 1)",
 * "(tính từ i)", "(na)"), else the word's ending (ます verbs, い adjectives) or kanji/kana.
 */
function wordShape(name: string, meaning: string) {
  if (/\(nhóm \d\)/.test(meaning)) return 'verb';
  const adjective = meaning.match(/\((?:tính từ )?(i|na)\)/);
  if (adjective) return adjective[1];
  if (name.endsWith('ます')) return 'ます';
  return name.match(/[\u3040-\u309f]$/)?.[0] ?? (KANJI.test(name) ? 'kanji' : 'kana');
}

function items(pool: Pool, kind: Kind): Item[] {
  if (kind === 'vm')
    return pool.words
      .filter(w => clean(vietnamese(w.meaning)) && WORD_CHARS.test(w.name))
      .map(w => ({
        id: w.id,
        prompt: w.name,
        answer: clean(vietnamese(w.meaning)),
        hint: w.reading && w.reading !== w.name ? `Cách đọc: ${w.reading}` : null,
        shape: wordShape(w.name, w.meaning),
      }));
  if (kind === 'vr')
    return pool.words.flatMap(w => {
      const f = frame(w.name, w.reading);
      if (!f) return [];
      return [
        {
          id: w.id,
          prompt: w.name,
          answer: fill(f, f.slots),
          hint: `Nghĩa: ${clean(vietnamese(w.meaning))}`,
          shape: f.shape,
          frame: f,
        },
      ];
    });
  if (kind === 'gm')
    return pool.grammar.flatMap(g => {
      const pattern = patternText(g.name);
      const meaning = clean(g.meaning);
      if (!pattern || !meaning || /^N\d-\d/.test(meaning)) return [];
      return [{ id: g.id, prompt: meaning, answer: pattern, hint: null, shape: patternShape(pattern) }];
    });
  return pool.kanji.flatMap(k => {
    const list = readings(kind === 'ko' ? k.onyomi : k.kunyomi);
    if (!list.length) return [];
    const own = list.map(r => (kind === 'ko' ? katakana(r) : hiragana(r)));
    const reading = own[0];
    const hv = hanVietOf(k.name);
    const meaning = k.meaning ? clean(kanjiMeaning(k.meaning)) : '';
    return [
      {
        id: k.id,
        prompt: k.name,
        answer: reading,
        // Kun: what the kanji means; where the stored Vietnamese is only its Hán Việt, the English meaning.
        hint:
          kind === 'ko'
            ? hv
              ? `Âm Hán Việt: ${hv}`
              : null
            : meaning
              ? `Nghĩa: ${meaningClue(k.meaning!, k.name)}`
              : null,
        // Kun readings end like the word they make (…る, …う, …い): options end the same way.
        shape: kind === 'kk' ? reading.slice(-1) : '',
        also: own,
      },
    ];
  });
}

const ASK: Record<Kind, string> = {
  vm: 'Từ này nghĩa là gì?',
  vr: 'Từ này đọc là gì?',
  gm: 'Mẫu ngữ pháp nào mang nghĩa này?',
  ko: 'Âm On (âm đọc gốc Hán) của chữ này là gì?',
  kk: 'Âm Kun (âm đọc thuần Nhật) của chữ này là gì?',
};

// Item lists are built once per pool.
const cache = new WeakMap<Pool, Map<Kind, { list: Item[]; byId: Map<number, Item> }>>();
function indexed(pool: Pool, kind: Kind) {
  let perPool = cache.get(pool);
  if (!perPool) cache.set(pool, (perPool = new Map()));
  let entry = perPool.get(kind);
  if (!entry) {
    const list = items(pool, kind);
    entry = { list, byId: new Map(list.map(i => [i.id, i])) };
    perPool.set(kind, entry);
  }
  return entry;
}

/** What a wrong option shows: its own answer, or for a reading, this word's kana with its kanji readings. */
const optionText = (kind: Kind, target: Item, other: Item) =>
  kind === 'vr' ? fill(target.frame!, other.frame!.slots) : other.answer;
/** How close a wrong option looks to the right one; the hardest tier prefers the closest. */
function closeness(kind: Kind, target: Item, text: string) {
  if (kind === 'vm') return 0;
  return (text[0] === target.answer[0] ? 2 : 0) + (moras(text) === moras(target.answer) ? 1 : 0);
}

/** Three wrong options that look like the right one: same shape first, then (tier 3) the closest. */
function wrongOptions(kind: Kind, target: Item, list: Item[], tier: Tier, rng: Rng) {
  const avoid = new Set([target.answer, ...(target.also ?? [])]);
  const candidates = shuffle(list, rng)
    .filter(o => o.id !== target.id && o.prompt !== target.prompt)
    .map(o => {
      // A reading question swaps only the kanji readings; it needs a word with as many kanji groups.
      if (kind === 'vr' && o.frame!.slots.length !== target.frame!.slots.length) return null;
      const text = optionText(kind, target, o);
      return { item: o, text, same: o.shape === target.shape, close: closeness(kind, target, text) };
    })
    .filter((c): c is NonNullable<typeof c> => !!c && !avoid.has(c.text))
    // Stable sort: the shuffle decides among equals.
    .sort((a, b) => Number(b.same) - Number(a.same) || (tier === 3 ? b.close - a.close : 0));
  const picked: Item[] = [];
  const texts = new Set<string>();
  for (const c of candidates) {
    if (texts.has(c.text)) continue;
    texts.add(c.text);
    picked.push(c.item);
    if (picked.length === 3) return picked;
  }
  return null;
}

/** The part of the level's lessons a tier draws from (the whole list when that part is too small). */
function inRange(list: Item[], tier: Tier) {
  const [from, to] = TIER_RANGE[tier];
  const part = list.slice(Math.floor(list.length * from), Math.ceil(list.length * to));
  return part.length >= 8 ? part : list;
}

/** A new question for this tier, or null when the level has too little for it. Avoids items already used. */
export function makeQuestion(pool: Pool, tier: Tier, rng: Rng, used: Set<string> = new Set()): Spec | null {
  // The tier's own kinds first, in a random order; then any kind, so a thin level still gets a question.
  const kinds = [...shuffle(TIER_KINDS[tier], rng), ...shuffle(['vm', 'gm', 'vr', 'ko', 'kk'] as Kind[], rng)];
  for (const kind of kinds) {
    const { list } = indexed(pool, kind);
    if (list.length < 4) continue;
    const range = inRange(list, tier);
    for (let attempt = 0; attempt < 12; attempt++) {
      const target = range[Math.floor(rng() * range.length)];
      if (used.has(kind + target.id)) continue;
      const wrong = wrongOptions(kind, target, list, tier, rng);
      if (!wrong) continue;
      const order = shuffle([target, ...wrong], rng);
      used.add(kind + target.id);
      return { kind, level: pool.level, ids: order.map(i => i.id), answer: order.indexOf(target) };
    }
  }
  return null;
}

/** The text of a question, or null when its items are not in the pool (an old link, changed content). */
export function resolve(pool: Pool, spec: Spec): Question | null {
  if (spec.level !== pool.level || spec.ids.length !== 4 || spec.answer < 0 || spec.answer > 3) return null;
  const { byId } = indexed(pool, spec.kind);
  const shown = spec.ids.map(id => byId.get(id));
  if (shown.some(i => !i)) return null;
  const target = shown[spec.answer]!;
  if (spec.kind === 'vr' && shown.some(i => i!.frame!.slots.length !== target.frame!.slots.length)) return null;
  const options = shown.map(i => (i === target ? target.answer : optionText(spec.kind, target, i!)));
  if (new Set(options).size !== 4) return null;
  return {
    ...spec,
    prompt: target.prompt,
    ask: ASK[spec.kind],
    options,
    hint: target.hint,
    japanesePrompt: spec.kind !== 'gm',
    japaneseOptions: spec.kind !== 'vm',
  };
}

/** Two wrong options to hide for the 50:50 help, chosen the same way every time for one question. */
export function halve(question: Spec): number[] {
  const wrong = [0, 1, 2, 3].filter(i => i !== question.answer);
  const keep = wrong[question.ids[question.answer] % wrong.length];
  return wrong.filter(i => i !== keep);
}

// —— The Fuji climb: 15 steps in one level, three stages of rising difficulty, two safe stations. ——
export const CLIMB_STEPS = 15;
export const SAFE_STEPS = [5, 10];
export const stepTier = (step: number): Tier => (step <= 5 ? 1 : step <= 10 ? 2 : 3);
export const STAGES: Record<Tier, { name: string; text: string }> = {
  1: { name: 'Chặng 1', text: 'Nghĩa của từ và mẫu ngữ pháp ở các bài đầu' },
  2: { name: 'Chặng 2', text: 'Cách đọc của từ và âm On của chữ Hán' },
  3: { name: 'Chặng 3', text: 'Âm Kun, cách đọc dễ nhầm và ngữ pháp các bài cuối' },
};
/** Where a climber ends after a wrong answer at `step`: the last safe station passed. */
export const fallTo = (step: number) => SAFE_STEPS.filter(s => s < step).pop() ?? 0;
/** What the steps climbed say about the learner's hold on this level. */
export function verdict(steps: number, level: Level) {
  const next = LEVELS[LEVELS.indexOf(level) + 1] ?? null;
  if (steps >= 15)
    return {
      next,
      text: next ? `Bạn đã vững ${level}. Thử sức với ${next} nhé!` : `Bạn chinh phục cả ${level}: trình độ rất vững.`,
    };
  if (steps >= 10)
    return { next: null, text: `Bạn khá chắc ${level}. Ôn thêm âm Kun và ngữ pháp các bài cuối để lên đỉnh.` };
  if (steps >= 5)
    return { next: null, text: `Bạn nắm được phần cơ bản của ${level}. Luyện thêm cách đọc của từ và âm On.` };
  return { next: null, text: `Hãy ôn lại các bài đầu của ${level} rồi leo lại.` };
}

// —— Challenge links: the questions and the challenger's result travel in the link itself. ——
export type Challenge = { name: string; score: number; seconds: number; level: Level; specs: Spec[] };
const KIND_CODE: Record<Kind, string> = { vm: 'm', vr: 'r', gm: 'g', ko: 'o', kk: 'u' };
const CODE_KIND = Object.fromEntries(Object.entries(KIND_CODE).map(([k, c]) => [c, k])) as Record<string, Kind>;
export const DUEL_QUESTIONS = 10;
/** A challenge also gets harder as it goes. */
export const DUEL_TIERS: Tier[] = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
// Version 2: On/Kun and word-reading questions. Version 1 links (Han-Viet questions) are refused.
const VERSION = '2';

export function encodeChallenge(c: Challenge) {
  const questions = c.specs.map(s => KIND_CODE[s.kind] + s.ids.map(id => id.toString(36)).join('-') + s.answer);
  return [VERSION, c.level, c.score, c.seconds, questions.join('_'), c.name.slice(0, 24)].join('.');
}
export function decodeChallenge(text: string | null): Challenge | null {
  if (!text) return null;
  const [version, level, score, seconds, questions, ...rest] = text.split('.');
  const name = rest.join('.').trim().slice(0, 24);
  if (version !== VERSION || !LEVELS.includes(level as Level) || !questions) return null;
  const specs: Spec[] = [];
  for (const q of questions.split('_')) {
    const m = q.match(/^([mrgou])([0-9a-z]+(?:-[0-9a-z]+){3})([0-3])$/);
    if (!m) return null;
    specs.push({
      kind: CODE_KIND[m[1]],
      level: level as Level,
      ids: m[2].split('-').map(id => parseInt(id, 36)),
      answer: Number(m[3]),
    });
  }
  const s = Number(score),
    t = Number(seconds);
  if (specs.length !== DUEL_QUESTIONS || !Number.isInteger(s) || s < 0 || s > specs.length) return null;
  if (!Number.isInteger(t) || t < 0 || t > 3600) return null;
  return { name: name || 'Một người bạn', score: s, seconds: t, level: level as Level, specs };
}

/** Hides the Han-Viet reading wherever a clue would give it away ("tâm" in "heart / tâm"). */
export function maskReading(text: string, char: string) {
  const reading = hanVietOf(char).toLocaleLowerCase('vi');
  if (!reading) return text;
  return text.replace(/[\p{L}\p{M}]+/gu, word => (word.toLocaleLowerCase('vi') === reading ? '…' : word));
}
/** The meaning clue: the Vietnamese meaning, or the English one when the Vietnamese is just the reading. */
export function meaningClue(meaning: string, char: string) {
  const vn = kanjiMeaning(meaning);
  const masked = maskReading(vn, char);
  if (masked === vn) return vn;
  const slash = meaning.indexOf(' / ');
  const english = slash > 0 ? meaning.slice(0, slash).replace(/^[^—]*—\s*/, '') : '';
  return english && /[a-z]/i.test(english) && !/[^\x20-\x7e]/.test(english) ? `${english} (tiếng Anh)` : masked;
}
