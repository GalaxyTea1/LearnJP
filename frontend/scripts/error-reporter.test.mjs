import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const { code } = await transform(
  await readFile(new URL('../src/app/services/errorReporter.ts', import.meta.url), 'utf8'),
  { loader: 'ts', format: 'esm' },
);
const { reportFor, createReporter } = await import(
  'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
);

test('a real bug is reported with its type, a short stack and the page', () => {
  const error = new TypeError('x is not a function');
  error.stack = 'TypeError: x\n' + 'at f\n'.repeat(2000);
  const report = reportFor(error, '/learning');
  assert.equal(report.message, 'TypeError: x is not a function');
  assert.equal(report.stack.length, 3000);
  assert.equal(report.path, '/learning');
  assert.equal(reportFor('plain text', '/').message, 'plain text');
  assert.equal(reportFor(undefined, '/').message, 'undefined');
});

test('dropped connections, cancelled requests, API answers and extensions are not our bugs', () => {
  const api = Object.assign(new Error('Service unavailable'), { status: 503 });
  const extension = Object.assign(new Error('boom'), { stack: 'at chrome-extension://abc/content.js:1:1' });
  for (const error of [
    new TypeError('Failed to fetch'),
    new TypeError('Load failed'),
    new DOMException('Cancelled', 'AbortError'),
    new DOMException('Too slow', 'TimeoutError'),
    'Script error.',
    'ResizeObserver loop completed with undelivered notifications.',
    api,
    extension,
  ])
    assert.equal(reportFor(error, '/'), null, String(error));
});

test('each error is sent once, five at most, and a failed send stays silent', async () => {
  const sent = [];
  const report = createReporter(async body => {
    sent.push(body.message);
    throw new Error('offline');
  });
  report(new Error('same'), '/');
  report(new Error('same'), '/');
  for (let i = 0; i < 10; i++) report(new Error('error ' + i), '/');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(sent, ['same', 'error 0', 'error 1', 'error 2', 'error 3']);
});
