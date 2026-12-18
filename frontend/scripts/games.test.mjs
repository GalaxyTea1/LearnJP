import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

async function load(file) {
  const output = await build({
    entryPoints: [fileURLToPath(new URL(`../src/app/games/${file}`, import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    jsx: 'automatic',
    write: false,
    logLevel: 'silent',
  });
  return import(`data:text/javascript;base64,${Buffer.from(output.outputFiles[0].text).toString('base64')}`);
}
const g = await load('questions.ts');

// A small level in course order, shaped like the reference lists.
const words = [
  ['飲みます', 'のみます', 'uống'],
  ['休みます', 'やすみます', 'nghỉ'],
  ['読みます', 'よみます', 'đọc'],
  ['住みます', 'すみます', 'sống'],
  ['書きます', 'かきます', 'viết'],
  ['少し', 'すこし', 'một chút'],
  ['少ない', 'すくない', 'ít'],
  ['冷たい', 'つめたい', 'lạnh'],
  ['新しい', 'あたらしい', 'mới'],
  ['大きい', 'おおきい', 'to'],
  ['学生', 'がくせい', 'student / học sinh'],
  ['先生', 'せんせい', 'giáo viên'],
  ['日本', 'にほん', 'Nhật Bản'],
  ['電車', 'でんしゃ', 'tàu điện'],
  ['お茶', 'おちゃ', 'trà'],
  ['お酒', 'おさけ', 'rượu'],
  ['お金', 'おかね', 'tiền'],
  ['お皿', 'おさら', 'cái đĩa'],
  ['七', 'なな/しち', 'bảy'],
  ['これ', 'これ', 'cái này'],
  ['十分', 'じゅうぶん', 'đủ (tính từ na)'],
  ['有名', 'ゆうめい', 'nổi tiếng (tính từ na)'],
  ['便利', 'べんり', 'tiện lợi (tính từ na)'],
  ['静か', 'しずか', 'yên tĩnh (tính từ na)'],
].map(([name, reading, meaning], i) => ({ id: i + 1, name, reading, meaning }));
const kanji = [
  ['日', 'ニチ, ジツ', 'ひ, -び, -か'],
  ['月', 'ゲツ、ガツ', 'つき'],
  ['火', 'カ', 'ひ'],
  ['水', 'スイ', 'みず'],
  ['木', 'ボク、モク', 'き'],
  ['金', 'キン、コン', 'かね'],
  ['食', 'ショク', 'た.べる、く.う'],
  ['飲', 'イン', 'の.む'],
  ['会', 'カイ、エ', 'あう'],
  ['買', 'バイ', 'かう'],
  ['言', 'ゲン、ゴン', 'いう、こと'],
  ['使', 'シ', 'つかう'],
  ['審', 'シン', ''],
].map(([name, onyomi, kunyomi], i) => ({ id: 100 + i, name, onyomi, kunyomi, meaning: `${name} — nghĩa ${i}` }));
const grammar = [
  ['A は B です', 'A là B'],
  ['N1 の N2', 'N2 của N1'],
  ['N（vật）を Vます', 'tân ngữ trực tiếp'],
  ['Vている：進行', 'đang làm'],
  ['Vてください', 'hãy làm V'],
  ['Vたいです', 'muốn làm V'],
  ['Tổng ôn trợ từ N5', 'ôn trợ từ N5'],
  ['Cách đếm đồ vật', 'cách đếm đồ vật'],
  ['Ôn 1: thể thường', 'N4-01・03: phân biệt'],
  ['Vます bỏ ます＋ながら', 'vừa làm A vừa làm B'],
  ['この/その/あの N', 'N này / N đó / N kia'],
  ['この / その / あの + N', 'N này / N đó / N kia (ôn)'],
  ['普通形・現在肯定', 'thể thông thường'],
  ['可能形：V（ら）れる', 'thể khả năng'],
].map(([name, meaning], i) => ({ id: 200 + i, name, meaning, level: 'N5' }));
const pool = { level: 'N5', words, kanji, grammar };

/** Many questions of every tier, to check rules that must hold for all of them. */
function many(n = 300) {
  const out = [];
  for (let seed = 1; seed <= n; seed++)
    for (const tier of [1, 2, 3]) {
      const spec = g.makeQuestion(pool, tier, g.random(seed));
      if (spec) out.push(g.resolve(pool, spec));
    }
  return out;
}
const all = many();
const of = kind => all.filter(q => q.kind === kind);

test('the same seed gives the same question, with four different options', () => {
  assert.deepEqual(g.makeQuestion(pool, 2, g.random(9)), g.makeQuestion(pool, 2, g.random(9)));
  for (const q of all) {
    assert.equal(new Set(q.options).size, 4, q.prompt);
    assert.equal(q.level, 'N5');
  }
  assert.deepEqual(new Set(all.map(q => q.kind)), new Set(['vm', 'vr', 'gm', 'ko', 'kk']));
});

test('kanji questions ask On or Kun only: all four options the same script, never another reading of the kanji', () => {
  for (const q of of('ko'))
    assert.ok(
      q.options.every(o => /^[ァ-ヶー]+$/.test(o)),
      q.options.join(),
    );
  for (const q of of('kk'))
    assert.ok(
      q.options.every(o => /^[ぁ-ゖー]+$/.test(o)),
      q.options.join(),
    );
  const day = of('kk').find(q => q.prompt === '日');
  if (day) assert.ok(!day.options.some((o, i) => i !== day.answer && ['ひ', 'び', 'か'].includes(o)));
  const eat = of('kk').find(q => q.prompt === '食');
  if (eat) assert.equal(eat.options[eat.answer], 'たべる', 'okurigana dot removed');
  assert.ok(!all.some(q => q.prompt === '審' && q.kind === 'kk'), 'no Kun reading, no Kun question');
  assert.equal(g.readings('ゲツ、ガツ').join(), 'ゲツ,ガツ');
  assert.equal(g.readings('ひ, -び, -か').join(), 'ひ,び,か');
});

test('a word reading keeps the word kana; the wrong readings are look-alikes of the word itself', () => {
  const drink = of('vr').find(q => q.prompt === '飲みます');
  assert.ok(drink, 'asked at least once');
  assert.equal(drink.options[drink.answer], 'のみます');
  assert.ok(
    drink.options.every(o => o.endsWith('みます')),
    drink.options.join(),
  );
  for (const q of of('vr').filter(q => q.prompt.startsWith('お')))
    assert.ok(
      q.options.every(o => o.startsWith('お')),
      q.options.join(),
    );
  for (const q of of('vr').filter(q => q.prompt === '少ない'))
    assert.ok(
      q.options.every(o => o.endsWith('ない')),
      q.options.join(),
    );
  assert.ok(!of('vr').some(q => q.prompt === '七'), 'a word with two stored readings is not asked');
  assert.ok(!of('vr').some(q => q.prompt === 'これ'), 'a kana word has no reading question');
  assert.deepEqual(g.frame('飲み物', 'のみもの').slots, ['の', 'もの']);
  assert.equal(g.frame('飲みます', 'たべます'), null, 'reading that does not fit the word');

  const alike = (name, reading) => g.lookAlikeReadings(pool, { name, reading });
  // Another reading of the same kanji first (金: キン, コン), then one sound changed.
  assert.deepEqual(alike('お金', 'おかね').slice(0, 2), ['おきん', 'おこん']);
  assert.ok(alike('お金', 'おかね').includes('おがね'), 'voiced');
  assert.ok(alike('学生', 'がくせい').includes('がくせ'), 'long vowel dropped');
  assert.ok(alike('学生', 'がくせい').includes('かくせい'), 'unvoiced');
  assert.deepEqual(alike('飲みます', 'たべます'), [], 'a reading that does not fit gives none');
  assert.ok(alike('飲みます', 'のみます').length >= 3, 'a short reading still gets three');
  assert.ok(alike('電車', 'でんしゃ').includes('でんしゃう') === false);
  // Before written kana only marked Kun stems count: 食 (た.べる) gives た, never ショク or たべる.
  const eat = alike('食べます', 'たべます');
  assert.ok(!eat.some(o => /しょくべ|たべるべ/.test(o)), eat.join());
  // A challenge stores the look-alikes by place, and gets the same text back.
  for (const q of of('vr')) assert.ok(q.options.every(o => !o.includes('undefined')));
});

test('meaning options are the same type of word, without grammar notes', () => {
  for (const q of of('vm').filter(q => q.prompt.endsWith('ます')))
    assert.ok(
      q.options.every(o => ['uống', 'nghỉ', 'đọc', 'sống', 'viết'].includes(o)),
      q.options.join(),
    );
  for (const q of of('vm').filter(q => q.prompt === '十分'))
    assert.deepEqual([...q.options].sort(), ['nổi tiếng', 'tiện lợi', 'yên tĩnh', 'đủ'].sort());
  assert.ok(!of('vm').some(q => q.options.some(o => /\((?:nhóm|tính từ|na|i)\b/.test(o))), 'no grammar notes');
  const student = of('vm').find(q => q.prompt === '学生');
  if (student) assert.equal(student.options[student.answer], 'học sinh', 'English half dropped');
});

test('grammar: the meaning is asked, the options are patterns as written, each once', () => {
  for (const q of of('gm')) {
    assert.ok(
      q.options.every(o => /[ぁ-んァ-ヶ一-龯]/.test(o)),
      q.options.join(),
    );
    assert.ok(!q.options.some(o => /：|ôn|bỏ|普通形・|可能形/.test(o)), q.options.join());
    assert.equal(new Set(q.options.map(o => o.replace(/[\s+＋]/g, ''))).size, 4, 'no pattern twice');
    assert.equal(q.japanesePrompt, false);
    assert.equal(q.japaneseOptions, true);
  }
  assert.equal(g.patternText('N（vật）を Vます'), 'N を Vます');
  assert.equal(g.patternText('Vている：進行'), 'Vている');
  assert.equal(g.patternText('可能形：V（ら）れる'), 'V（ら）れる');
  assert.equal(g.patternText('使役：許可（～させてあげる／させてくれる）'), '～させてあげる／させてくれる');
  assert.equal(g.patternText('～間（あいだ）'), '～間（あいだ）');
  for (const name of [
    'Tổng ôn trợ từ N5',
    'Vます bỏ ます＋ながら',
    '普通形・現在肯定',
    'と・たら・なら・ばの使い分け',
    '受身形：グループ1・2・3',
  ])
    assert.equal(g.patternText(name), null, name);
});

test('the climb gets harder: first stage meanings of early lessons, last stage Kun and late lessons', () => {
  assert.deepEqual([1, 5, 6, 10, 11, 15].map(g.stepTier), [1, 1, 2, 2, 3, 3]);
  const tier1 = new Set(),
    tier3 = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    tier1.add(g.makeQuestion(pool, 1, g.random(seed)).kind);
    tier3.add(g.makeQuestion(pool, 3, g.random(seed)).kind);
  }
  assert.deepEqual([...tier1].sort(), ['gm', 'vm']);
  assert.deepEqual([...tier3].sort(), ['gm', 'kk', 'vr']);
  // Stage 1 meanings come from the first half of the word list.
  for (let seed = 1; seed <= 100; seed++) {
    const spec = g.makeQuestion(pool, 1, g.random(seed));
    if (spec.kind === 'vm') assert.ok(spec.ids[spec.answer] <= 12, String(spec.ids[spec.answer]));
  }
});

test('a round does not repeat an item, and runs out instead of repeating', () => {
  const used = new Set(),
    rng = g.random(3);
  const specs = Array.from({ length: 15 }, (_, i) => g.makeQuestion(pool, g.stepTier(i + 1), rng, used));
  assert.ok(specs.every(Boolean));
  assert.equal(new Set(specs.map(s => s.kind + s.ids[s.answer])).size, 15);
});

test('safe stations, verdicts and 50:50', () => {
  assert.deepEqual([1, 5, 6, 10, 11, 15].map(g.fallTo), [0, 0, 5, 5, 10, 10]);
  assert.equal(g.verdict(15, 'N4').next, 'N3');
  assert.equal(g.verdict(15, 'N1').next, null);
  assert.equal(g.verdict(7, 'N4').next, null);
  const spec = g.makeQuestion(pool, 2, g.random(11));
  const hidden = g.halve(spec);
  assert.equal(hidden.length, 2);
  assert.ok(!hidden.includes(spec.answer));
});

test('a challenge survives the link; old and bad links are refused', () => {
  const rng = g.random(5),
    used = new Set();
  const specs = g.DUEL_TIERS.map(t => g.makeQuestion(pool, t, rng, used));
  const challenge = { name: 'Lan.Anh', score: 7, seconds: 83, level: 'N5', specs };
  const text = g.encodeChallenge(challenge);
  assert.ok(text.length < 400, text.length);
  assert.deepEqual(g.decodeChallenge(text), challenge);
  assert.ok(specs.every(s => g.resolve(pool, s)));
  assert.equal(g.decodeChallenge(text.replace(/^2\./, '1.')), null, 'version 1 links');
  assert.equal(g.decodeChallenge(text.replace('.7.', '.11.')), null);
  assert.equal(g.decodeChallenge('rubbish'), null);
  assert.equal(g.decodeChallenge(g.encodeChallenge({ ...challenge, name: '' })).name, 'Một người bạn');
  assert.equal(g.resolve({ ...pool, level: 'N4' }, specs[0]), null, 'a question of another level');
});
