import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const output = await build({
  entryPoints: [fileURLToPath(new URL('../src/app/shadowing/practice.ts', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'silent',
});
const s = await import(`data:text/javascript;base64,${Buffer.from(output.outputFiles[0].text).toString('base64')}`);

const memory = () => {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
};
const line = {
  japanese: 'この人は誰ですか。',
  hiragana: 'このひとはだれですか。',
  romaji: null,
  translation: 'Người này là ai?',
};

test('each text step shows less of a line', () => {
  assert.deepEqual(s.shownText(line, 'full'), {
    japanese: 'この人は誰ですか。',
    reading: 'このひとはだれですか。',
    translation: 'Người này là ai?',
  });
  assert.deepEqual(s.shownText(line, 'kana'), { japanese: 'このひとはだれですか。', reading: null, translation: null });
  assert.deepEqual(s.shownText(line, 'meaning'), { japanese: null, reading: null, translation: 'Người này là ai?' });
  assert.deepEqual(s.shownText(line, 'none'), { japanese: null, reading: null, translation: null });
  const kanaOnly = { ...line, japanese: 'はい。', hiragana: 'はい。' };
  assert.equal(s.shownText(kanaOnly, 'full').reading, null, 'no reading repeated under kana');
  assert.equal(s.shownText({ ...line, hiragana: null }, 'kana').japanese, line.japanese, 'no kana: the text itself');
});

test('the pause to speak follows the line length, within limits', () => {
  assert.equal(s.speakingGap(0), 1500);
  assert.equal(s.speakingGap(2000), 2900);
  assert.equal(s.speakingGap(60000), 15000);
});

test('roles, the next line and looping', () => {
  const lines = [{ speaker: 'A' }, { speaker: 'B ' }, { speaker: 'A' }, { speaker: '' }];
  assert.deepEqual(s.speakersOf(lines), ['A', 'B']);
  assert.equal(s.isMine(lines[1], 'B'), true);
  assert.equal(s.isMine(lines[0], 'B'), false);
  assert.equal(s.isMine(lines[0], null), true, 'no role: every line');
  assert.equal(s.nextLine(0, 3, false), 1);
  assert.equal(s.nextLine(2, 3, false), null);
  assert.equal(s.nextLine(2, 3, true), 2);
});

test('the recording format falls back to what the browser supports', () => {
  assert.equal(
    s.recordingType(() => true),
    'audio/webm;codecs=opus',
  );
  assert.equal(
    s.recordingType(t => t === 'audio/mp4'),
    'audio/mp4',
    'Safari',
  );
  assert.equal(
    s.recordingType(() => false),
    undefined,
  );
  assert.equal(
    s.recordingType(() => {
      throw new Error('no');
    }),
    undefined,
  );
});

test('settings and finished dialogues are kept, and bad stored values are ignored', () => {
  const store = memory();
  assert.deepEqual(s.loadSettings(store), s.DEFAULT_SETTINGS);
  s.saveSettings({ mode: 'overlap', step: 'none', speed: 0.75, autoRecord: true }, store);
  assert.deepEqual(s.loadSettings(store), { mode: 'overlap', step: 'none', speed: 0.75, autoRecord: true });
  store.setItem('learnjp_shadowing', '{"mode":"x","step":"y","speed":3}');
  assert.deepEqual(s.loadSettings(store), s.DEFAULT_SETTINGS);
  store.setItem('learnjp_shadowing', 'not json');
  assert.deepEqual(s.loadSettings(store), s.DEFAULT_SETTINGS);

  assert.equal(s.practised(store).size, 0);
  s.markPractised(601, store);
  s.markPractised(601, store);
  s.markPractised(7, store);
  assert.deepEqual([...s.practised(store)], [601, 7]);
  store.setItem('learnjp_shadowing_done', '[1,"x",2.5]');
  assert.deepEqual([...s.practised(store)], [1]);
});
