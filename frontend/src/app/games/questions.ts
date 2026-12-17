// Question making for the games. Everything here is plain logic over the reference lists the app
// already loads (kanji, grammar, and the N5/N4 word lists), so the games need no content of their own
// and the same seed or the same encoded link always gives the same questions.
import { hanVietOf } from '../utils/hanViet';
import { kanjiMeaning, vietnamese } from '../utils/referenceLinks';

export type Level = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export const LEVELS: Level[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
export type KanjiRef = { id: number; name: string; meaning: string; level: string };
export type GrammarRef = { id: number; name: string; meaning: string; level: string };
export type VocabRef = { id: number; name: string; reading: string; meaning: string };
export type Pool = { kanji: KanjiRef[]; grammar: GrammarRef[]; vocab: Partial<Record<Level, VocabRef[]>> };

/**
 * hv: a kanji, pick its Han-Viet reading. km: a kanji, pick its meaning. gm: a grammar pattern, pick its
 * meaning. vm: a word, pick its meaning. vr: a word written with kanji, pick its reading.
 */
export type Kind = 'hv' | 'km' | 'gm' | 'vm' | 'vr';
const KINDS: Kind[] = ['hv', 'km', 'gm', 'vm', 'vr'];
/** Words only for N5 and N4: the higher word lists are large, and kanji and grammar cover those levels. */
export const VOCAB_LEVELS: Level[] = ['N5', 'N4'];
export const kindsFor = (level: Level): Kind[] =>
  VOCAB_LEVELS.includes(level) ? KINDS : (['hv', 'km', 'gm'] as Kind[]);

/** What a question is, small enough to put in a link: the four items in the order shown, and the right one. */
export type Spec = { kind: Kind; level: Level; ids: number[]; answer: number };
export type Question = Spec & { prompt: string; ask: string; options: string[]; hint: string | null };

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
const pick = <T>(list: T[], rng: Rng) => list[Math.floor(rng() * list.length)];
function shuffle<T>(list: T[], rng: Rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const HAN = /[㐀-鿿]/;
const clean = (text: string) => text.trim().replace(/\s+/g, ' ');
const vocabMeaning = (v: VocabRef) => clean(vietnamese(v.meaning));
const grammarMeaning = (g: GrammarRef) => clean(g.meaning);

type Item = { id: number; prompt: string; answer: string; hint: string | null };
/** The items one kind of question can use at one level, each with its prompt and its right answer. */
function items(pool: Pool, kind: Kind, level: Level): Item[] {
  if (kind === 'hv' || kind === 'km')
    return pool.kanji
      .filter(k => k.level === level && hanVietOf(k.name))
      .map(k => {
        const reading = hanVietOf(k.name),
          meaning = clean(kanjiMeaning(k.meaning));
        return kind === 'hv'
          ? { id: k.id, prompt: k.name, answer: reading, hint: `Nghĩa: ${meaning}` }
          : { id: k.id, prompt: k.name, answer: meaning, hint: `Âm Hán Việt: ${reading}` };
      })
      .filter(i => i.answer);
  if (kind === 'gm')
    return pool.grammar
      .filter(g => g.level === level)
      .map(g => ({ id: g.id, prompt: clean(g.name), answer: grammarMeaning(g), hint: null }))
      .filter(i => i.answer);
  const words = pool.vocab[level] ?? [];
  if (kind === 'vm')
    return words
      .map(w => ({
        id: w.id,
        prompt: w.name,
        answer: vocabMeaning(w),
        hint: HAN.test(w.name) ? `Âm Hán Việt: ${hanVietOf(w.name)}` : `Cách đọc: ${w.reading}`,
      }))
      .filter(i => i.answer);
  return words
    .filter(w => HAN.test(w.name) && w.reading && w.reading !== w.name)
    .map(w => ({ id: w.id, prompt: w.name, answer: clean(w.reading), hint: `Nghĩa: ${vocabMeaning(w)}` }));
}

const ASK: Record<Kind, string> = {
  hv: 'Âm Hán Việt của chữ này là gì?',
  km: 'Chữ Hán này nghĩa là gì?',
  gm: 'Mẫu ngữ pháp này nghĩa là gì?',
  vm: 'Từ này nghĩa là gì?',
  vr: 'Từ này đọc là gì?',
};

// Item lists are rebuilt per pool, not per question.
const cache = new WeakMap<Pool, Map<string, { list: Item[]; byId: Map<number, Item> }>>();
function indexed(pool: Pool, kind: Kind, level: Level) {
  let perPool = cache.get(pool);
  if (!perPool) cache.set(pool, (perPool = new Map()));
  const key = kind + level;
  let entry = perPool.get(key);
  if (!entry) {
    const list = items(pool, kind, level);
    entry = { list, byId: new Map(list.map(i => [i.id, i])) };
    perPool.set(key, entry);
  }
  return entry;
}

/** A new question of this level, or null when the pool has too little for it. Avoids ids already used. */
export function makeQuestion(pool: Pool, level: Level, rng: Rng, used: Set<string> = new Set()): Spec | null {
  for (const kind of shuffle(kindsFor(level), rng)) {
    const { list } = indexed(pool, kind, level);
    if (list.length < 4) continue;
    for (let attempt = 0; attempt < 20; attempt++) {
      const target = pick(list, rng);
      if (used.has(kind + target.id)) continue;
      const wrong: Item[] = [];
      const texts = new Set([target.answer]);
      for (let tries = 0; wrong.length < 3 && tries < 60; tries++) {
        const other = pick(list, rng);
        if (texts.has(other.answer) || other.prompt === target.prompt) continue;
        texts.add(other.answer);
        wrong.push(other);
      }
      if (wrong.length < 3) continue;
      const order = shuffle([target, ...wrong], rng);
      used.add(kind + target.id);
      return { kind, level, ids: order.map(i => i.id), answer: order.indexOf(target) };
    }
  }
  return null;
}

/** The text of a question, or null when its items are no longer in the pool. */
export function resolve(pool: Pool, spec: Spec): Question | null {
  const { byId } = indexed(pool, spec.kind, spec.level);
  const shown = spec.ids.map(id => byId.get(id));
  if (shown.some(i => !i) || spec.answer < 0 || spec.answer >= shown.length) return null;
  const target = shown[spec.answer]!;
  return {
    ...spec,
    prompt: target.prompt,
    ask: ASK[spec.kind],
    options: shown.map(i => i!.answer),
    hint: target.hint,
  };
}

/** Two wrong options to hide for the 50:50 help, chosen the same way every time for one question. */
export function halve(question: Spec): number[] {
  const wrong = [0, 1, 2, 3].filter(i => i !== question.answer);
  const keep = wrong[(question.ids[question.answer] + question.ids.length) % wrong.length];
  return wrong.filter(i => i !== keep);
}

// —— The Fuji climb: 15 steps, harder every three, with two safe stations. ——
export const CLIMB_STEPS = 15;
export const SAFE_STEPS = [5, 10];
export const stepLevel = (step: number): Level => LEVELS[Math.min(4, Math.floor((step - 1) / 3))];
/** Where a climber ends after a wrong answer at `step`: the last safe station passed. */
export const fallTo = (step: number) => SAFE_STEPS.filter(s => s < step).pop() ?? 0;
/** A rough level from the steps climbed: each level is three steps. */
export function estimate(steps: number) {
  if (steps >= 15) return { level: 'N1', text: 'Bạn trả lời được cả câu N1: trình độ rất vững.' };
  if (steps >= 12) return { level: 'N2', text: 'Bạn qua được các câu N2: đủ sức luyện thi N2.' };
  if (steps >= 9) return { level: 'N3', text: 'Bạn qua được các câu N3: nền tảng trung cấp khá chắc.' };
  if (steps >= 6) return { level: 'N4', text: 'Bạn qua được các câu N4: hãy tiếp tục với N3.' };
  if (steps >= 3) return { level: 'N5', text: 'Bạn nắm được phần N5: hãy học tiếp N4.' };
  return { level: '', text: 'Hãy bắt đầu với bài 1 của N5, rồi quay lại leo tiếp.' };
}

// —— Challenge links: the questions and the challenger's result travel in the link itself. ——
export type Challenge = { name: string; score: number; seconds: number; level: Level; specs: Spec[] };
const KIND_CODE: Record<Kind, string> = { hv: 'h', km: 'k', gm: 'g', vm: 'm', vr: 'r' };
const CODE_KIND = Object.fromEntries(Object.entries(KIND_CODE).map(([k, c]) => [c, k])) as Record<string, Kind>;
export const DUEL_QUESTIONS = 10;

export function encodeChallenge(c: Challenge) {
  const questions = c.specs.map(s => KIND_CODE[s.kind] + s.ids.map(id => id.toString(36)).join('-') + s.answer);
  return ['1', c.level, c.score, c.seconds, questions.join('_'), c.name.slice(0, 24)].join('.');
}
export function decodeChallenge(text: string | null): Challenge | null {
  if (!text) return null;
  const [version, level, score, seconds, questions, ...rest] = text.split('.');
  const name = rest.join('.').trim().slice(0, 24);
  if (version !== '1' || !LEVELS.includes(level as Level) || !questions) return null;
  const specs: Spec[] = [];
  for (const q of questions.split('_')) {
    const m = q.match(/^([hkgmr])([0-9a-z]+(?:-[0-9a-z]+){3})([0-3])$/);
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

// —— Kanji of the day ——
const FIRST_DAY = Date.UTC(2026, 11, 19); // #1
/** The puzzle number for a moment, counted in Vietnam time so everyone gets the new kanji at midnight. */
export function dayNumber(now = Date.now()) {
  return Math.floor((now + 7 * 3600_000 - FIRST_DAY) / 86_400_000) + 1;
}
/** Kanji of N5–N3 that have a Han-Viet reading, in a fixed order; the day picks one of them. */
export function dailyCandidates(kanji: KanjiRef[]) {
  return kanji.filter(k => ['N5', 'N4', 'N3'].includes(k.level) && hanVietOf(k.name)).sort((a, b) => a.id - b.id);
}
export function kanjiOfDay(kanji: KanjiRef[], day: number) {
  const list = dailyCandidates(kanji);
  if (!list.length) return null;
  // A shuffled order, the same for everyone, walked one kanji a day: no repeats until the list ends.
  const round = Math.floor((day - 1) / list.length);
  return shuffle(list, random(0x4b414e4a + round))[(((day - 1) % list.length) + list.length) % list.length];
}
export const DAILY_TRIES = 6;
/** Lower case without Vietnamese marks, so "hoc", "Học" and "HỌC" are the same guess. */
export const plain = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
export function guessMatches(guess: string, char: string) {
  const g = guess.trim();
  if (!g) return false;
  return g === char || plain(g) === plain(hanVietOf(char));
}
/** The shareable result: one square per guess, without the answer. */
export function dailyShare(day: number, guesses: number, won: boolean) {
  const squares = Array.from({ length: guesses }, (_, i) => (won && i === guesses - 1 ? '🟩' : '🟥')).join('');
  return `Kanji mỗi ngày #${day} · ${won ? guesses : 'X'}/${DAILY_TRIES}\n${squares}`;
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
