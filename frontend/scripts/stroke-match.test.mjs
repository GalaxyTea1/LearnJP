import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const { code } = await transform(await readFile(new URL('../src/app/utils/strokeMatch.ts', import.meta.url), 'utf8'), {
  loader: 'ts',
  format: 'esm',
});
const { strokeMatches, resample } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

const line = (x1, y1, x2, y2, n = 20) =>
  Array.from({ length: n }, (_, i) => [x1 + ((x2 - x1) * i) / (n - 1), y1 + ((y2 - y1) * i) / (n - 1)]);
const model = line(20, 50, 90, 50);

test('resample spaces points evenly and keeps the ends', () => {
  const r = resample(
    [
      [0, 0],
      [10, 0],
      [10, 10],
    ],
    5,
  );
  assert.equal(r.length, 5);
  assert.deepEqual(r[0], [0, 0]);
  assert.deepEqual(r[4], [10, 10]);
  assert.deepEqual(r[2], [10, 0]);
});

test('a wobbly stroke along the model passes', () => {
  const drawn = line(24, 54, 86, 46).map(([x, y], i) => [x, y + (i % 2 ? 3 : -3)]);
  assert.equal(strokeMatches(drawn, model), true);
});

test('the right line drawn backwards, elsewhere or too short fails', () => {
  assert.equal(strokeMatches(line(90, 50, 20, 50), model), false);
  assert.equal(strokeMatches(line(20, 90, 90, 90), model), false);
  assert.equal(strokeMatches(line(20, 50, 45, 50), model), false);
  assert.equal(strokeMatches([[20, 50]], model), false);
});

test('a dot only has to be in the right place', () => {
  const dot = line(50, 20, 55, 28);
  assert.equal(strokeMatches(line(48, 18, 52, 30), dot), true);
  assert.equal(strokeMatches(line(80, 80, 84, 90), dot), false);
});
