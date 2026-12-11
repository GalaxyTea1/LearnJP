import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const dist = new URL('../../frontend/dist/', import.meta.url);

// cache.addAll() rejects if any one file is missing, and then the offline app never installs.
test('every file the service worker precaches exists in the build', async () => {
  const source = await readFile(new URL('sw.js', dist), 'utf8');
  const files = JSON.parse(source.match(/const PRECACHE = (\[.*?\]);/s)[1]);
  assert.ok(files.length > 0);
  for (const file of files) await access(new URL('.' + file, dist));
});
