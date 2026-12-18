// Multiple-choice questions for the Fuji climb and challenges. Everything is plain logic over one level's
// reference lists (its words, kanji with their On/Kun readings, and grammar), so the same seed or the
// same encoded link always gives the same questions.
//
// Rules the options follow, so no option stands out:
// - every option of a question is the same kind of thing: four meanings, four word readings, four On
//   readings (katakana) or four Kun readings (hiragana);
// - a word reading keeps the word's own kana: for 飲みます every option is "…みます", for お茶 "お…";
//   the wrong ones are the look-alikes a reading test uses (another reading of the same kanji, a voiced
//   or unvoiced sound, a long vowel or small っ added or dropped), never pieces of unrelated words;
// - a wrong option is never another valid reading of the same kanji;
// - meanings lose grammar notes such as "(nhóm 3)" or "(na)", which would single out the answer;
// - grammar options are patterns as written, each once; names of forms and topics are left out.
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
export type Frame = { parts: (string | null)[]; slots: string[]; shape: string; kanji: string[] };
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
  return m ? { parts, slots: m.slice(1), shape, kanji: pieces.filter(p => KANJI.test(p)) } : null;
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
};

/** The last kana of a word decides its type well enough: ます verbs, い adjectives, nouns. */
/**
 * A grammar pattern as a learner writes it: notes in brackets and labels after a colon dropped
 * ("N（vật）を Vます" → "N を Vます", "Vている：進行" → "Vている"). Null for entries that are not one
 * pattern: reviews and topics with a Vietnamese name ("Tổng ôn…", "Cách đếm đồ vật").
 */
export function patternText(name: string) {
  let text = name;
  const colon = name.match(/^([^：:]+)[：:](.+)$/);
  if (colon) {
    const [, head, tail] = colon;
    // "Vている：進行" is the pattern and a label; "可能形：V（ら）れる" and "使役：強制（～に／を～させる）"
    // are a form's name and then the pattern.
    if (/形\s*$|^使役|^受身/.test(head)) text = tail.match(/[（(]([^）)]*[～〜][^）)]*)[）)]/)?.[1] ?? tail;
    else text = head;
  }
  // Notes in brackets go ("N（vật）を Vます"); kana in brackets is part of the pattern ("V（ら）れる").
  text = clean(
    text.replace(/[（(]([^）)]*)[）)]/g, (all, inner: string) => (/^[\u3041-\u3096]+$/.test(inner) ? all : ' ')),
  );
  if (!/[\u3040-\u30ff\u3400-\u9fff]/.test(text) || /[A-Za-z\u00c0-\u1ef9]{2,}/.test(text)) return null;
  // Names of forms and topics, not patterns: 普通形・現在肯定, 受身形：グループ…, …の使い分け, 尊敬語の特別な動詞.
  if (/・(?:現在|過去)|グループ|使い分け|特別な動詞|^使役(?:受身)?$/.test(text)) return null;
  return text;
}
/** Two ways of writing one pattern ("この/その/あの N", "この / その / あの + N") count as one. */
const patternKey = (text: string) => text.replace(/[\s+＋]/g, '');
const patternShape = (text: string) => (/^[NVA]/.test(text) ? text[0] : /^[～〜]/.test(text) ? '～' : 'jp');

/** Grammar notes on a meaning ("(nhóm 1)", "(tính từ i)", "(na)", "(thể từ điển)"). */
const NOTE = /\s*\((?:nhóm \d|tính từ (?:i|na)|i|na|thể từ điển)\)/g;
/** A word's meaning as an option shows it: Vietnamese, without grammar notes that would single it out. */
const meaningText = (meaning: string) => clean(vietnamese(meaning).replace(NOTE, ''));
/**
 * A word's type, so the four meanings are of the same type: verb, い or な adjective, katakana loanword,
 * kana-only word or expression, or noun. Read from the meaning's notes, else from how the word ends.
 */
function wordShape(name: string, meaning: string) {
  if (/\((?:nhóm \d|thể từ điển)\)/.test(meaning) || name.endsWith('ます')) return 'verb';
  const adjective = meaning.match(/\((?:tính từ )?(i|na)\)/);
  if (adjective) return adjective[1];
  if (/^[\u30a1-\u30fcー]+$/.test(name)) return 'katakana';
  if (!KANJI.test(name)) return 'kana';
  if (/[\u3400-\u9fff々][\u3041-\u3096]{0,3}い$/.test(name)) return 'i';
  // Counting words (八つ) end like a verb but are not one.
  if (/^[一二三四五六七八九十幾]つ$/.test(name)) return 'noun';
  if (/[\u3400-\u9fff々][\u3041-\u3096]{0,3}[うくぐすつぬぶむる]$/.test(name)) return 'verb';
  return 'noun';
}

function items(pool: Pool, kind: Kind): Item[] {
  if (kind === 'vm')
    return pool.words
      .filter(w => meaningText(w.meaning) && WORD_CHARS.test(w.name))
      .map(w => ({
        id: w.id,
        prompt: w.name,
        answer: meaningText(w.meaning),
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
          hint: `Nghĩa: ${meaningText(w.meaning)}`,
          shape: f.shape,
        },
      ];
    });
  if (kind === 'gm') {
    const seen = new Set<string>();
    return pool.grammar.flatMap(g => {
      const pattern = patternText(g.name);
      // "(入門)" in a name comes out as ": giới thiệu" at the end of its meaning.
      const meaning = clean(g.meaning).replace(/:\s*giới thiệu$/i, '');
      // Reviews ("N4-01・03: …") and a pattern taught twice are asked once.
      if (!pattern || !meaning || /^N\d-\d/.test(meaning) || seen.has(patternKey(pattern))) return [];
      seen.add(patternKey(pattern));
      return [{ id: g.id, prompt: meaning, answer: pattern, hint: null, shape: patternShape(pattern) }];
    });
  }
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
      const text = o.answer;
      return { item: o, text, same: o.shape === target.shape, close: closeness(kind, target, text) };
    })
    .filter(c => !avoid.has(c.text) && !(kind === 'gm' && patternKey(c.text) === patternKey(target.answer)))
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

// —— Look-alike readings of a word, made the way reading questions in the JLPT make them ——
/** Each kana and its voiced or unvoiced partner (か ↔ が, は ↔ ば, ぱ → ば). */
const VOICED: Record<string, string> = Object.fromEntries(
  [
    'かが',
    'きぎ',
    'くぐ',
    'けげ',
    'こご',
    'さざ',
    'しじ',
    'すず',
    'せぜ',
    'そぞ',
    'ただ',
    'てで',
    'とど',
    'はば',
    'ひび',
    'ふぶ',
    'へべ',
    'ほぼ',
  ]
    .flatMap(([a, b]) => [
      [a, b],
      [b, a],
    ])
    .concat(['ぱば', 'ぴび', 'ぷぶ', 'ぺべ', 'ぽぼ'].map(([a, b]) => [a, b])),
);
const O_U = /[おこそとのほもよろごぞどぼぽうくすつぬふむゆるぐずぶぷょゅ]$/;
const splitMoras = (text: string) => text.match(/.[ゃゅょぁぃぅぇぉ]?/g) ?? [];
/** Readings one sound away from `r`: voiced/unvoiced, a long vowel or a small っ added or dropped. */
function soundAlikes(r: string) {
  const m = splitMoras(r);
  const at = (i: number, put: string[]) => [...m.slice(0, i), ...put, ...m.slice(i + 1)].join('');
  const first: string[] = [],
    later: string[] = [];
  m.forEach((mora, i) => {
    const prev = m[i - 1] ?? '';
    if (VOICED[mora[0]]) (i === 0 ? first : later).push(at(i, [VOICED[mora[0]] + mora.slice(1)]));
    // A long vowel dropped (しゅう → しゅ, こう → こ, せい → せ) or added (こ → こう).
    if ((mora === 'う' && O_U.test(prev)) || (mora === 'い' && /[えけせてねへめれげぜでべぺ]$/.test(prev)))
      first.push(at(i, []));
    // Added only where a reading test would (しょ → しょう, a reading ending こ → こう), never before ん.
    else if (
      ((/[ょゅ]$/.test(mora) && !/^[くつんきち]/.test(m[i + 1] ?? '')) ||
        (/[おこそとのほもよろごぞどぼぽ]$/.test(mora) && i === m.length - 1)) &&
      m[i + 1] !== 'う'
    )
      later.push(at(i, [mora, 'う']));
    // A small っ dropped or put back as the sound it stands for (がっこう ↔ がくこう).
    if (mora === 'っ') first.push(at(i, ['く']), at(i, ['つ']));
    else if (
      /^[くつちき]$/.test(mora) &&
      i > 0 &&
      prev !== 'っ' &&
      /^[かきくけこさしすせそたちつてとぱぴぷぺぽ]/.test(m[i + 1] ?? '')
    )
      first.push(at(i, ['っ']));
  });
  return [...first, ...later];
}
/**
 * The On and Kun readings of a kanji in the pool, in hiragana, without okurigana (の.む → の). Before
 * written kana (押す, 落ち着く) only Kun stems with their okurigana marked count: an On reading or
 * an uncut Kun reading there (おさえるす, おちちゃくく) is no reading at all.
 */
function kanjiReadings(pool: Pool, char: string, beforeKana: boolean) {
  const k = pool.kanji.find(x => x.name === char);
  if (!k) return [];
  const kun = (k.kunyomi ?? '')
    .split(/[、,，;；\s]+/)
    .filter(r => !beforeKana || r.includes('.'))
    .map(r => r.split('.')[0]);
  // Forms used only before another sound (ガッ in 合併) are left out.
  return readings([...(beforeKana ? [] : readings(k.onyomi)), ...kun].join(','))
    .map(hiragana)
    .filter(r => !r.endsWith('っ'));
}
const lookAlikeCache = new WeakMap<Pool, Map<number, string[]>>();
/**
 * Wrong readings for a word, most convincing first and always the same for the same word: another
 * reading of one of its kanji, then one sound changed. The word's kana stays as written.
 */
export function lookAlikeReadings(pool: Pool, word: { name: string; reading: string | null }) {
  const f = frame(word.name, word.reading);
  if (!f) return [];
  const right = fill(f, f.slots);
  const out = new Set<string>();
  const put = (slot: number, text: string) => {
    if (!text) return;
    const option = fill(
      f,
      f.slots.map((s, i) => (i === slot ? text : s)),
    );
    if (option !== right) out.add(option);
  };
  const slotAt = f.parts.flatMap((p, at) => (p === null ? [at] : []));
  f.slots.forEach((_, i) => {
    if ([...f.kanji[i]].length !== 1) return;
    const beforeKana = typeof f.parts[slotAt[i] + 1] === 'string';
    for (const r of kanjiReadings(pool, f.kanji[i], beforeKana)) put(i, r);
  });
  f.slots.forEach((slot, i) => soundAlikes(slot).forEach(r => put(i, r)));
  // Short readings (飲みます: の) have few look-alikes: then the readings of words built the same way,
  // of about the same length (休みます: やす → やすみます).
  // Still short: two sounds changed (ばつめい → ばつめ).
  if (out.size < 3)
    for (const once of [...out]) {
      const of = frame(word.name, once);
      of?.slots.forEach((slot, i) =>
        soundAlikes(slot).forEach(r => {
          const option = fill(
            f,
            of.slots.map((s, j) => (j === i ? r : s)),
          );
          if (option !== right) out.add(option);
        }),
      );
    }
  if (out.size < 3) {
    const sizes = (x: Frame) => x.kanji.map(k => [...k].length).join();
    const others = pool.words.flatMap(w => {
      const o = w.name === word.name ? null : frame(w.name, w.reading);
      if (!o || sizes(o) !== sizes(f)) return [];
      return o.slots.some((slot, i) => Math.abs(moras(slot) - moras(f.slots[i])) > 1) ? [] : [o];
    });
    // Words with the same kana first (休みます for 飲みます), then any word with as many kanji.
    for (const o of [...others.filter(o => o.shape === f.shape), ...others]) {
      const option = fill(f, o.slots);
      if (option !== right) out.add(option);
      if (out.size >= 6) break;
    }
  }
  return [...out];
}
function lookAlikes(pool: Pool, item: Item) {
  let perPool = lookAlikeCache.get(pool);
  if (!perPool) lookAlikeCache.set(pool, (perPool = new Map()));
  if (!perPool.has(item.id)) {
    const word = pool.words.find(w => w.id === item.id)!;
    perPool.set(item.id, lookAlikeReadings(pool, word));
  }
  return perPool.get(item.id)!;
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
      if (kind === 'vr') {
        // A reading question's wrong options are look-alikes of the word itself: the link carries
        // their places in its look-alike list (the closest first, so the last stage draws from fewer).
        const alikes = lookAlikes(pool, target);
        if (alikes.length < 3) continue;
        const picks = shuffle(
          alikes.slice(0, tier === 3 ? 4 : 6).map((_, i) => i),
          rng,
        ).slice(0, 3);
        const order = shuffle([-1, ...picks], rng);
        used.add(kind + target.id);
        return { kind, level: pool.level, ids: order.map(i => (i < 0 ? target.id : i)), answer: order.indexOf(-1) };
      }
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
  const target = byId.get(spec.ids[spec.answer]);
  if (!target) return null;
  const alikes = spec.kind === 'vr' ? lookAlikes(pool, target) : [];
  const options = spec.ids.map((id, i) =>
    i === spec.answer ? target.answer : spec.kind === 'vr' ? alikes[id] : byId.get(id)?.answer,
  );
  if (options.some(o => !o) || new Set(options).size !== 4) return null;
  return {
    ...spec,
    prompt: target.prompt,
    ask: ASK[spec.kind],
    options: options as string[],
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
