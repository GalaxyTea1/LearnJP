import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const { code } = await transform(await readFile(new URL('../src/app/utils/linkText.ts', import.meta.url), 'utf8'), {
  loader: 'ts',
  format: 'esm',
});
const { linkSegments } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const words = new Set(['学生', '学校', '先生', 'です', '日本語', '日本']);
const kanji = new Set(['私', '学', '生', '日', '本', '語', '行']);

test('longest known word first, then single kanji, kana never linked', () => {
  assert.deepEqual(linkSegments('私は日本語の学生です。', words, kanji), [
    { text: '私', kanji: true },
    { text: 'は' },
    { text: '日本語', word: true },
    { text: 'の' },
    { text: '学生', word: true },
    { text: 'です。' },
  ]);
});

test('the page itself is not linked, and unknown kanji stay text', () => {
  assert.deepEqual(linkSegments('学生が行く', words, kanji, '学生'), [
    { text: '学生が' },
    { text: '行', kanji: true },
    { text: 'く' },
  ]);
  assert.deepEqual(linkSegments('鬱だ', words, kanji), [{ text: '鬱だ' }]);
  // A name before a kanji title stays text; on the title's own page the title is not split either.
  const k = new Set(['田', '中', '先', '生', '人']);
  assert.deepEqual(linkSegments('田中先生は人', new Set(['先生']), k), [
    { text: '田中' },
    { text: '先生', word: true },
    { text: 'は' },
    { text: '人', kanji: true },
  ]);
  assert.deepEqual(linkSegments('田中先生は人', new Set(['先生']), k, '先生'), [
    { text: '田中先生は' },
    { text: '人', kanji: true },
  ]);
  // A name before さん stays whole and unlinked; the rest of the sentence still links.
  assert.deepEqual(linkSegments('日本さんは先生です', new Set(['先生', '日本']), kanji), [
    { text: '日本さんは' },
    { text: '先生', word: true },
    { text: 'です' },
  ]);
});
