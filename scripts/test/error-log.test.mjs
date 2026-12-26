import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { getPlatformProxy } from 'wrangler';
import { migrate, load } from './learning-fixture.mjs';

let proxy, db, log, worker, Admin;
const lines = [];
const consoleError = console.error;
before(async () => {
  proxy = await getPlatformProxy({
    configPath: fileURLToPath(new URL('../../wrangler.local.jsonc', import.meta.url)),
    persist: false,
    remoteBindings: false,
    envFiles: [],
  });
  db = proxy.env.DB;
  await migrate(db);
  log = await load('error-log');
  worker = (await load('worker')).default;
  ({ Admin } = await load('admin'));
  console.error = line => lines.push(JSON.parse(line));
});
after(async () => {
  console.error = consoleError;
  await proxy?.dispose();
});
const rows = async () => (await db.prepare('SELECT * FROM error_logs ORDER BY id').all()).results;
const reset = async () => {
  lines.length = 0;
  await db.prepare('DELETE FROM error_logs').run();
};
// Calls the Worker the way Cloudflare does and waits for the work it left running after the answer.
async function call(path, options = {}, env = proxy.env) {
  const pending = [];
  const response = await worker.fetch(new Request('http://127.0.0.1:8787' + path, options), env, {
    waitUntil: promise => pending.push(promise),
  });
  await Promise.all(pending);
  return response;
}
/** The same database, except that statements containing `match` fail. */
const brokenDb = match => ({
  prepare(sql) {
    if (sql.includes(match)) throw new Error('D1_ERROR: no such table: ' + match);
    return db.prepare(sql);
  },
  batch: statements => db.batch(statements),
});

test('the same error is one row with a count, and coming back reopens it', async () => {
  await reset();
  const entry = { source: 'worker', method: 'GET', path: '/api/v1/modules/12/full' };
  await log.logError(db, { ...entry, error: new Error('Bad row 12'), requestId: 'first' });
  await db.prepare("UPDATE error_logs SET resolved_at='2026-01-01T00:00:00.000Z'").run();
  await log.logError(db, {
    ...entry,
    path: '/api/v1/modules/34/full',
    error: new Error('Bad row 34'),
    requestId: 'second',
  });
  await log.logError(db, { ...entry, method: 'POST', error: new Error('Bad row 34') });
  const [first, other, ...rest] = await rows();
  assert.equal(rest.length, 0);
  assert.equal(first.occurrences, 2);
  assert.equal(first.route, '/api/v1/modules/:id/full');
  assert.equal(first.request_id, 'second');
  assert.equal(first.resolved_at, null);
  assert.match(first.stack, /Bad row 34/);
  assert.equal(other.occurrences, 1);
  assert.equal(lines.length, 3, 'the console has every occurrence');
  assert.equal(lines[0].path, '/api/v1/modules/12/full');
});

test('addresses, tokens and queries never reach the log', () => {
  const text = log.redact(
    'learner@example.com sent Bearer abc.def to https://x.test/a?token=1 with eyJhbGci.eyJzdWIi.c2ln and 0123456789abcdef0123456789abcdef',
  );
  assert.equal(text, '[email] sent Bearer [redacted] to https://x.test/a with [redacted] and [redacted]');
  assert.equal(log.redact('UNIQUE constraint failed: users.email'), 'UNIQUE constraint failed: users.email');
  assert.equal(log.routeOf('/kanji/%E9%A3%9F'), '/kanji/*');
  assert.equal(log.routeOf('/'), '/');
  assert.equal(log.routeOf('auth-cleanup'), 'auth-cleanup');
});

test('a huge error text costs next to nothing to clean', async () => {
  await reset();
  // Unbounded patterns took minutes on text like this. The limit is generous: the point is not seconds.
  const error = new Error('a'.repeat(500_000));
  error.stack = 'b'.repeat(500_000);
  const started = performance.now();
  await log.logError(db, { source: 'worker', path: '/', error });
  assert.ok(performance.now() - started < 1000);
  const [row] = await rows();
  assert.equal(row.message.length, 500);
  assert.equal(row.stack.length, 4000);
});

test('a failed API request is logged after the answer, which carries the request id but no details', async () => {
  await reset();
  const response = await call('/api/v1/levels', {}, { ...proxy.env, DB: brokenDb('jlpt_levels') });
  assert.equal(response.status, 503);
  const text = await response.text();
  assert.doesNotMatch(text, /D1_ERROR|jlpt_levels/);
  // The write itself went through the same database: only the levels table was "broken".
  const [row] = await rows();
  assert.match(row.message, /no such table: jlpt_levels/);
  assert.equal(row.route, '/api/v1/levels');
  assert.equal(row.request_id, response.headers.get('X-Request-Id'));
});

test('an error no handler caught still gives a plain JSON answer and is logged', async () => {
  await reset();
  const response = await call('/api/v1/levels', {}, { ...proxy.env, FRONTEND_URL: 'not a url' });
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { success: false, message: 'Service temporarily unavailable' });
  assert.equal((await rows())[0].request_id, response.headers.get('X-Request-Id'));
});

test('expected refusals are not logged', async () => {
  await reset();
  for (const [path, status] of [
    ['/api/v1/progress/me', 401],
    ['/api/v1/modules/999', 404],
    ['/api/v1/modules/abc', 400],
  ]) {
    const response = await call(path);
    assert.equal(response.status, status, path);
    assert.equal(response.headers.get('X-Request-Id'), null);
  }
  assert.equal((await rows()).length, 0);
});

test('when D1 is down the learner still gets an answer and the console still has the error', async () => {
  await reset();
  const down = {
    prepare() {
      throw new Error('D1 is down');
    },
  };
  assert.equal((await call('/api/v1/levels', {}, { ...proxy.env, DB: down })).status, 503);
  assert.deepEqual(
    lines.map(l => l.event),
    ['error', 'error_log_write_failed'],
  );
  assert.equal(lines[0].message, 'D1 is down');
});

test('a failing cron task is logged under its name and does not stop the others', async () => {
  await reset();
  await db
    .prepare(
      "INSERT INTO auth_rate_limits(key,count,reset_at) VALUES ('old',1,'2020-01-01T00:00:00.000Z') ON CONFLICT DO NOTHING",
    )
    .run();
  const env = { ...proxy.env, DB: brokenDb('error_logs WHERE last_seen_at') };
  await assert.rejects(worker.scheduled({ cron: '17 * * * *', scheduledTime: Date.now() }, env));
  const [row, ...rest] = await rows();
  assert.equal(rest.length, 0);
  assert.equal(row.source, 'cron');
  assert.equal(row.route, 'error-log-cleanup');
  assert.equal((await db.prepare("SELECT count(*) n FROM auth_rate_limits WHERE key='old'").first()).n, 0);
});

test('cleanup drops errors unseen for 30 days and keeps the newest 500 of each source', async () => {
  await reset();
  const now = Date.parse('2026-06-30T00:00:00.000Z');
  const insert = db.prepare(
    "INSERT INTO error_logs(fingerprint,source,message,route,first_seen_at,last_seen_at) VALUES (?,?,'m','/',?,?)",
  );
  const at = days => new Date(now - days * 86400_000).toISOString();
  await db.batch([
    insert.bind('old', 'worker', at(60), at(31)),
    insert.bind('kept', 'worker', at(60), at(29)),
    ...Array.from({ length: 503 }, (_, i) => insert.bind('b' + i, 'browser', at(1), new Date(now - i).toISOString())),
  ]);
  await log.cleanupErrorLogs(db, now);
  const left = (await rows()).map(r => r.fingerprint);
  assert.ok(left.includes('kept') && !left.includes('old'), 'a flood of browser errors does not push out the server');
  assert.equal(left.filter(f => f.startsWith('b')).length, 500);
  assert.ok(left.includes('b0') && !left.includes('b502'));
});

test('browser reports: accepted from the app only, checked, limited, and without the address', async () => {
  await reset();
  await db.prepare('DELETE FROM auth_rate_limits').run();
  const send = (body, headers = {}) =>
    call('/api/v1/client-errors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SumaryJP',
        'User-Agent': 'TestBrowser/1',
        'CF-Connecting-IP': '203.0.113.7',
        ...headers,
      },
      body: JSON.stringify(body),
    });
  const report = { message: 'TypeError: x is undefined', stack: 'at f (/assets/a.js:1:2)', path: '/learning' };
  assert.equal((await call('/api/v1/client-errors')).status, 405);
  assert.equal((await send(report, { 'X-Requested-With': '' })).status, 403);
  assert.equal((await send({ ...report, path: '/learning?q=secret' })).status, 400);
  assert.equal((await send({ ...report, userId: 1 })).status, 400);
  assert.equal((await send({ ...report, stack: 'x'.repeat(9000) })).status, 413);
  assert.equal((await rows()).length, 0);
  assert.equal((await send(report)).status, 202);
  const [row] = await rows();
  assert.equal(row.source, 'browser');
  assert.equal(row.user_agent, 'TestBrowser/1');
  assert.doesNotMatch(JSON.stringify(row), /203\.0\.113\.7/);
  let last;
  for (let i = 0; i < 20; i++) last = await send(report);
  assert.equal(last.status, 429);
});

test('only administrators read and resolve errors, and resolving is in the activity log', async () => {
  await reset();
  await db.batch([
    db.prepare("INSERT INTO users(id,email,username,password_hash,role) VALUES (1,'a@test.invalid','a','x','ADMIN')"),
    db.prepare(
      "INSERT INTO users(id,email,username,password_hash,role) VALUES (2,'m@test.invalid','m','x','MODERATOR')",
    ),
  ]);
  await log.logError(db, { source: 'worker', method: 'GET', path: '/api/v1/levels', error: new Error('One') });
  await log.logError(db, { source: 'cron', path: 'reminders', error: new Error('Two') });
  const admin = new Admin(db, { id: 1, role: 'ADMIN' });
  const moderator = new Admin(db, { id: 2, role: 'MODERATOR' });
  const list = query => admin.errors(new URLSearchParams(query));
  await assert.rejects(moderator.errors(new URLSearchParams()), { status: 403 });
  await assert.rejects(moderator.resolveError(1, { resolved: true }), { status: 403 });
  await assert.rejects(list('status=closed'), { status: 400 });
  assert.equal((await list('')).pagination.total, 2);
  const [only] = (await list('source=cron')).errors;
  assert.equal(only.route, 'reminders');
  assert.ok((await admin.resolveError(only.id, { resolved: true })).resolvedAt);
  assert.equal((await list('')).pagination.total, 1);
  assert.equal((await list('status=resolved')).errors[0].id, only.id);
  assert.equal((await admin.resolveError(only.id, { resolved: false })).resolvedAt, null);
  await assert.rejects(admin.resolveError(9999, { resolved: true }), { status: 404 });
  const actions = (await db.prepare('SELECT action FROM activity_logs ORDER BY id').all()).results.map(r => r.action);
  assert.deepEqual(actions, ['RESOLVE_ERROR', 'REOPEN_ERROR']);
});
