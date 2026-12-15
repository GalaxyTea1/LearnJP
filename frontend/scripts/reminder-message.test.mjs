import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

// The service worker's message picker, cut out of the file and run on its own.
const source = await readFile(new URL('../sw/service-worker.js', import.meta.url), 'utf8');
const start = source.indexOf('const REMINDER_STALE_MS');
const body = source.slice(start, source.indexOf("self.addEventListener('push'", start));
const reminderMessage = new Function(`${body}; return reminderMessage;`)();
const now = Date.parse('2026-12-15T12:00:00Z');

test('names the lesson in progress, with its progress and the streak', () => {
  const m = reminderMessage(
    {
      at: now - 3600e3,
      lesson: { label: 'N5 Bài 2: Gia đình', url: '/learning?moduleId=6', percent: 50 },
      deck: 12,
      streak: 4,
    },
    now,
  );
  assert.equal(m.title, 'Học tiếp N5 Bài 2: Gia đình');
  assert.match(m.body, /50%/);
  assert.match(m.body, /chuỗi 4 ngày/);
  assert.equal(m.url, '/learning?moduleId=6');
});

test('without a lesson, points to the review deck', () => {
  const m = reminderMessage({ at: now, lesson: null, deck: 12, streak: 0 }, now);
  assert.equal(m.title, 'Đến giờ ôn thẻ rồi');
  assert.match(m.body, /12 thẻ/);
  assert.equal(m.url, '/review');
});

test('stale, missing or odd state falls back to the general text', () => {
  const general = reminderMessage(null, now);
  assert.equal(general.title, 'Đến giờ học tiếng Nhật rồi');
  assert.deepEqual(reminderMessage({ at: now - 40 * 864e5, deck: 9 }, now), general);
  assert.deepEqual(reminderMessage({ at: now, lesson: { label: 'x', url: 'https://evil.example/' } }, now), general);
});
