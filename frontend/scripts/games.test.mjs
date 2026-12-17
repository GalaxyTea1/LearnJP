import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const output = await build({
  entryPoints: [fileURLToPath(new URL('../src/app/games/questions.ts', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  write: false,
  logLevel: 'silent',
});
const g = await import(`data:text/javascript;base64,${Buffer.from(output.outputFiles[0].text).toString('base64')}`);

const kanjiChars = '日本人学生先語私月火水木金土山川田大小中上下口目耳手足力'.split('');
const pool = {
  kanji: [
    ...kanjiChars.map((name, i) => ({ id: i + 1, name, meaning: `${name.toUpperCase()} — nghĩa ${i}`, level: 'N5' })),
    ...'作心意話'.split('').map((name, i) => ({ id: 100 + i, name, meaning: `en / nghĩa ${name}`, level: 'N4' })),
    ...'順令緒柱'.split('').map((name, i) => ({ id: 200 + i, name, meaning: `en / nghĩa ${name}`, level: 'N3' })),
  ],
  grammar: ['N5', 'N4', 'N3', 'N2', 'N1'].flatMap((level, l) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: l * 10 + i + 1,
      name: `～${level}${i}`,
      meaning: `Mẫu ${level} số ${i}`,
      level,
    })),
  ),
  vocab: {
    N5: [
      { id: 1, name: '学生', reading: 'がくせい', meaning: 'student / học sinh' },
      { id: 2, name: '先生', reading: 'せんせい', meaning: 'giáo viên' },
      { id: 3, name: '日本', reading: 'にほん', meaning: 'Nhật Bản' },
      { id: 4, name: '本', reading: 'ほん', meaning: 'sách' },
      { id: 5, name: 'これ', reading: 'これ', meaning: 'cái này' },
    ],
  },
};

test('questions are the same for the same seed, with four different options and one right answer', () => {
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    const a = g.makeQuestion(pool, level, g.random(7));
    const b = g.makeQuestion(pool, level, g.random(7));
    assert.deepEqual(a, b);
    const q = g.resolve(pool, a);
    assert.ok(q, level);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.answer >= 0 && q.answer < 4);
    assert.ok(g.kindsFor(level).includes(q.kind));
  }
});

test('the right option matches the item: Han-Viet reading, meaning, word reading', () => {
  const seen = new Set();
  for (let seed = 1; seed < 400 && seen.size < 5; seed++) {
    const q = g.resolve(pool, g.makeQuestion(pool, 'N5', g.random(seed)));
    seen.add(q.kind);
    const right = q.options[q.answer];
    if (q.kind === 'hv') assert.equal(right, { 学: 'HỌC', 日: 'NHẬT', 本: 'BẢN' }[q.prompt] ?? right);
    if (q.kind === 'vr') assert.notEqual(right, q.prompt);
    if (q.kind === 'vm' && q.prompt === '学生') assert.equal(right, 'học sinh', 'English half dropped');
    if (q.kind === 'km') assert.doesNotMatch(right, /—/, 'Han-Viet prefix dropped from the meaning');
  }
  assert.equal(seen.size, 5, 'every kind of question appears at N5');
});

test('a round does not repeat an item, and higher levels use kanji and grammar only', () => {
  const used = new Set(),
    rng = g.random(3);
  const specs = Array.from({ length: 6 }, () => g.makeQuestion(pool, 'N2', rng, used));
  assert.ok(
    specs.every(s => s && s.kind === 'gm'),
    'N2 here has grammar only',
  );
  assert.equal(new Set(specs.map(s => s.ids[s.answer])).size, 6);
  assert.equal(g.makeQuestion(pool, 'N2', rng, used), null, 'all six used: no seventh');
});

test('50:50 hides two wrong options and keeps the right one', () => {
  const spec = g.makeQuestion(pool, 'N5', g.random(11));
  const hidden = g.halve(spec);
  assert.equal(hidden.length, 2);
  assert.ok(!hidden.includes(spec.answer));
  assert.deepEqual(g.halve(spec), hidden);
});

test('the climb: levels by step, safe stations, and the level estimate', () => {
  assert.deepEqual([1, 3, 4, 7, 10, 13, 15].map(g.stepLevel), ['N5', 'N5', 'N4', 'N3', 'N2', 'N1', 'N1']);
  assert.deepEqual([1, 5, 6, 10, 11, 15].map(g.fallTo), [0, 0, 5, 5, 10, 10]);
  assert.equal(g.estimate(0).level, '');
  assert.equal(g.estimate(7).level, 'N4');
  assert.equal(g.estimate(15).level, 'N1');
});

test('a challenge survives the link, and bad links are refused', () => {
  const rng = g.random(5),
    used = new Set();
  const specs = Array.from({ length: g.DUEL_QUESTIONS }, () => g.makeQuestion(pool, 'N5', rng, used));
  const challenge = { name: 'Lan.Anh', score: 7, seconds: 83, level: 'N5', specs };
  const text = g.encodeChallenge(challenge);
  assert.ok(text.length < 400, text.length);
  assert.deepEqual(g.decodeChallenge(text), challenge);
  assert.deepEqual(g.decodeChallenge(new URLSearchParams({ thach: text }).get('thach')), challenge);
  assert.equal(g.decodeChallenge(text.replace('.7.', '.11.')), null, 'score above the question count');
  assert.equal(g.decodeChallenge(text.replace('1.N5', '1.N9')), null);
  assert.equal(g.decodeChallenge('rubbish'), null);
  assert.equal(g.decodeChallenge(null), null);
  assert.equal(g.decodeChallenge(g.encodeChallenge({ ...challenge, name: '' })).name, 'Một người bạn');
});

test('kanji of the day: one per Vietnam date, the same for everyone, no repeats within a round', () => {
  const midnightVn = Date.UTC(2026, 11, 18, 17); // 00:00 on 19 December in Vietnam
  assert.equal(g.dayNumber(midnightVn), 1);
  assert.equal(g.dayNumber(midnightVn - 1), 0);
  assert.equal(g.dayNumber(midnightVn + 86_400_000), 2);
  const candidates = g.dailyCandidates(pool.kanji);
  assert.ok(candidates.length > 20);
  const picks = candidates.map((_, i) => g.kanjiOfDay(pool.kanji, i + 1).name);
  assert.equal(new Set(picks).size, candidates.length);
  assert.equal(
    g.kanjiOfDay(pool.kanji, 3),
    g.kanjiOfDay([...pool.kanji].reverse(), 3),
    'order of the list does not matter',
  );
});

test('guesses ignore case and Vietnamese marks; the share text hides the answer', () => {
  assert.ok(g.guessMatches('hoc', '学'));
  assert.ok(g.guessMatches(' HỌC ', '学'));
  assert.ok(g.guessMatches('学', '学'));
  assert.ok(!g.guessMatches('sinh', '学'));
  assert.ok(!g.guessMatches('', '学'));
  assert.ok(g.guessMatches('dai', '大'), 'đ is d');
  assert.equal(g.dailyShare(12, 3, true), 'Kanji mỗi ngày #12 · 3/6\n🟥🟥🟩');
  assert.equal(g.dailyShare(12, 6, false), 'Kanji mỗi ngày #12 · X/6\n🟥🟥🟥🟥🟥🟥');
});

test('clues hide the Han-Viet reading', () => {
  assert.equal(g.maskReading('Chủ nhật', '日'), 'Chủ …');
  assert.equal(g.maskReading('Nhất định', '日'), 'Nhất định', 'other marks are other words');
  assert.equal(g.meaningClue('heart / tâm', '心'), 'heart (tiếng Anh)');
  assert.equal(g.meaningClue('NHẬT — mặt trời, ngày', '日'), 'mặt trời, ngày');
  assert.equal(g.meaningClue('make / làm', '作'), 'làm');
  assert.equal(g.meaningClue('TÂM — tâm, trái tim', '心'), '…, trái tim');
});
