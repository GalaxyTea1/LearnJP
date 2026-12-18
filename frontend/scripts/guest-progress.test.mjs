import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const output = await build({
  entryPoints: [fileURLToPath(new URL('../src/app/services/guestProgress.ts', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'silent',
});
const g = await import(`data:text/javascript;base64,${Buffer.from(output.outputFiles[0].text).toString('base64')}`);

function memory(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    get length() {
      return data.size;
    },
    key: i => [...data.keys()][i] ?? null,
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: k => data.delete(k),
    clear: () => data.clear(),
    data,
  };
}
const fail = status => Object.assign(new Error('x'), { status });

test('guest lessons are read from every guest key, ignoring bad values and other accounts', () => {
  const storage = memory({
    completed_tabs_mod_7_user_guest: '["vocab","kanji","bogus","vocab"]',
    study_mastered_vocab_7_user_guest: '[11,12,-1,"x",11]',
    study_tab_v1_9_guest: 'grammar',
    completed_tabs_mod_8_user_42: '["vocab"]',
    study_mastered_vocab_10_user_guest: 'not json',
  });
  assert.deepEqual(g.guestLessons(storage), [
    { moduleId: 7, completedTabs: ['vocab', 'kanji'], masteredVocabularyIds: [11, 12], position: null },
    { moduleId: 9, completedTabs: [], masteredVocabularyIds: [], position: 'grammar' },
    { moduleId: 10, completedTabs: [], masteredVocabularyIds: [], position: null },
  ]);
});

test('signing in saves each guest lesson to the account and clears the guest keys', async () => {
  const storage = memory({
    completed_tabs_mod_7_user_guest: '["vocab","kanji"]',
    study_mastered_vocab_7_user_guest: '[11,12]',
    study_tab_v1_7_guest: 'kanji',
    study_tab_v1_9_guest: 'grammar',
    study_tab_v1_9_42: 'dialogue',
    study_tab_v1_7_99: 'quiz',
  });
  const saved = [];
  const result = await g.moveGuestProgress(storage, 42, async (id, patch) => saved.push([id, patch]));
  assert.deepEqual(result, { moved: 2, kept: 0 });
  assert.deepEqual(saved, [
    [
      7,
      {
        completedTabs: ['vocab', 'kanji'],
        vocabulary: [
          { id: 11, mastered: true },
          { id: 12, mastered: true },
        ],
      },
    ],
    [9, { completedTabs: [], vocabulary: [] }],
  ]);
  assert.equal(storage.getItem('study_tab_v1_7_42'), 'kanji', 'the guest part is kept where the account had none');
  assert.equal(storage.getItem('study_tab_v1_9_42'), 'dialogue', "the account's own part wins");
  assert.equal(storage.getItem('study_tab_v1_7_99'), 'quiz', 'other accounts are untouched');
  assert.deepEqual(g.guestLessons(storage), [], 'nothing is left to move');
});

test('a passing failure keeps the guest progress; a removed word or lesson does not block the rest', async () => {
  const storage = memory({
    completed_tabs_mod_1_user_guest: '["vocab"]',
    study_mastered_vocab_1_user_guest: '[5]',
    completed_tabs_mod_2_user_guest: '["kanji"]',
    completed_tabs_mod_3_user_guest: '["grammar"]',
  });
  const calls = [];
  const result = await g.moveGuestProgress(storage, 42, async (id, patch) => {
    calls.push([id, patch.vocabulary.length]);
    if (id === 1 && patch.vocabulary.length) throw fail(400);
    if (id === 2) throw fail(503);
    if (id === 3) throw fail(404);
  });
  assert.deepEqual(calls, [
    [1, 1],
    [1, 0],
    [2, 0],
    [3, 0],
  ]);
  assert.deepEqual(result, { moved: 1, kept: 1 });
  assert.deepEqual(
    g.guestLessons(storage).map(l => l.moduleId),
    [2],
    'only the lesson that failed for now stays, for the next sign-in',
  );
});
