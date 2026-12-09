import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';

const bundle = await build({
  stdin: {
    contents: `
      export { lessons as a } from './src/app/data/minna/lessons01-05';
      export { lessons as b } from './src/app/data/minna/lessons06-10';
      export { lessons as c } from './src/app/data/minna/lessons11-15';
      export { lessons as d } from './src/app/data/minna/lessons16-20';
      export { lessons as e } from './src/app/data/minna/lessons21-25';
      export { lessons as f } from './src/app/data/minna/lessons26-30';
      export { lessons as g } from './src/app/data/minna/lessons31-35';
      export { lessons as h } from './src/app/data/minna/lessons36-40';
      export { lessons as i } from './src/app/data/minna/lessons41-45';
      export { lessons as j } from './src/app/data/minna/lessons46-50';
      export { minnaLessons } from './src/app/data/minna/index';
      export * from './src/app/data/minna/text';
      export { minnaVocabulary } from './src/app/data/minna/study';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
  external: ['react'],
});
const mod = { exports: {} };
new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
const { a, b, c, d, e, f, g, h, i, j, minnaLessons, kanaToRomaji, plainText, kanaText, minnaVocabulary } = mod.exports;
const lessons = [...a, ...b, ...c, ...d, ...e, ...f, ...g, ...h, ...i, ...j];

const japaneseOf = lesson => [
  ...lesson.grammar.flatMap(g => g.examples.map(([jp]) => jp)),
  ...lesson.kaiwa.lines.map(([, jp]) => jp),
  ...lesson.listening.lines.map(([, jp]) => jp),
];

test('50 lessons numbered 1–50 in order, each with a list entry', () => {
  assert.deepEqual(
    lessons.map(l => l.n),
    Array.from({ length: 50 }, (_, i) => i + 1),
  );
  assert.deepEqual(
    minnaLessons.map(m => m.n),
    lessons.map(l => l.n),
  );
});

test('every lesson has all five parts', () => {
  for (const l of lessons) {
    assert.ok(l.vocab.length >= 15, `bài ${l.n}: từ vựng`);
    assert.ok(l.grammar.length >= 3, `bài ${l.n}: ngữ pháp`);
    assert.ok(l.kaiwa.lines.length >= 6, `bài ${l.n}: hội thoại`);
    assert.ok(l.listening.lines.length >= 3 && l.listening.questions.length >= 2, `bài ${l.n}: nghe`);
    assert.ok(l.practice.length >= 5 && l.order.length >= 3, `bài ${l.n}: bài tập`);
  }
});

test('answers point at an existing option and options are distinct', () => {
  for (const l of lessons)
    for (const q of [...l.practice, ...l.listening.questions]) {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `bài ${l.n}: ${q.q}`);
      assert.equal(new Set(q.options).size, q.options.length, `bài ${l.n}: ${q.q}`);
      assert.ok(q.explain.trim(), `bài ${l.n}: ${q.q}`);
    }
});

test('sentence-order pieces are non-empty and not all identical', () => {
  for (const l of lessons)
    for (const o of l.order) {
      assert.ok(o.tokens.length >= 2 && o.tokens.every(t => t.trim()), `bài ${l.n}: ${o.vi}`);
      assert.ok(new Set(o.tokens).size > 1, `bài ${l.n}: ${o.vi}`);
    }
});

test('reading markup is well formed', () => {
  for (const l of lessons)
    for (const jp of japaneseOf(l)) {
      const plain = plainText(jp);
      assert.doesNotMatch(plain, /[{}|]/, `bài ${l.n}: ${jp}`);
      assert.doesNotMatch(kanaText(jp), /[{}|]/, `bài ${l.n}: ${jp}`);
    }
});

test('word ids are unique and romaji contains no leftover kana', () => {
  const ids = new Set();
  for (const l of lessons)
    for (const word of minnaVocabulary(l)) {
      assert.ok(!ids.has(word.id));
      ids.add(word.id);
      assert.doesNotMatch(word.romaji, /[぀-ヿ]/, `bài ${l.n}: ${word.japanese} → ${word.romaji}`);
    }
});

test('kana to romaji follows Hepburn', () => {
  assert.equal(kanaToRomaji('がっこう'), 'gakkou');
  assert.equal(kanaToRomaji('きっぷ'), 'kippu');
  assert.equal(kanaToRomaji('まっちゃ'), 'matcha');
  assert.equal(kanaToRomaji('しんぶん'), 'shinbun');
  assert.equal(kanaToRomaji('きんえん'), "kin'en");
  assert.equal(kanaToRomaji('コーヒー'), 'koohii');
  assert.equal(kanaToRomaji('じてんしゃ'), 'jitensha');
});
