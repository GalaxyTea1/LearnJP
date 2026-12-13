import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getPlatformProxy } from 'wrangler';
import { migrate, load } from './learning-fixture.mjs';

let proxy, db, push, keys;
const origin = 'https://learnjp.dev';
const fcm = 'https://fcm.googleapis.com/fcm/send/abc';
const mozilla = 'https://updates.push.services.mozilla.com/wpush/v2/def';

before(async () => {
  proxy = await getPlatformProxy({
    configPath: fileURLToPath(new URL('../../wrangler.local.jsonc', import.meta.url)),
    persist: false,
    remoteBindings: false,
    envFiles: [],
  });
  db = proxy.env.DB;
  await migrate(db);
  push = await load('push');
  const pair = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  keys = {
    pair,
    VAPID_PUBLIC_KEY: Buffer.from(await webcrypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url'),
    VAPID_PRIVATE_KEY: (await webcrypto.subtle.exportKey('jwk', pair.privateKey)).d,
  };
});
after(async () => {
  await proxy?.dispose();
});

const env = (extra = {}) => ({ DB: db, FRONTEND_URL: origin, ...keys, ...extra });
const post = (path, body, headers = { 'X-Requested-With': 'SumaryJP', Origin: origin }) =>
  new Request(origin + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
const status = async promise => {
  try {
    return (await promise).status;
  } catch (error) {
    return error.status;
  }
};

test('only the browsers’ push services are accepted', () => {
  for (const ok of [
    fcm,
    mozilla,
    'https://web.push.apple.com/abc',
    'https://wns2-par02p.notify.windows.com/w/?token=x',
  ])
    assert.equal(push.validEndpoint(ok), new URL(ok).href);
  for (const bad of [
    'http://fcm.googleapis.com/x',
    'https://evil.example/x',
    'https://fcm.googleapis.com:8443/x',
    'nope',
    42,
  ])
    assert.throws(() => push.validEndpoint(bad), /endpoint|push service/);
});

test('without keys the routes answer 404 and the cron sends nothing', async () => {
  const off = env({ VAPID_PUBLIC_KEY: undefined, VAPID_PRIVATE_KEY: undefined });
  assert.equal(await status(push.handlePush(new Request(origin + '/api/v1/push/key'), off)), 404);
  assert.deepEqual(await push.sendReminders(off, Date.now(), () => assert.fail('no request')), { sent: 0, removed: 0 });
  assert.equal(await push.handlePush(new Request(origin + '/api/v1/other'), off), null);
});

test('subscribing stores the endpoint and hour; untrusted requests are refused', async () => {
  const key = await push.handlePush(new Request(origin + '/api/v1/push/key'), env());
  assert.equal((await key.json()).data.publicKey, keys.VAPID_PUBLIC_KEY);
  assert.equal(
    (await push.handlePush(post('/api/v1/push/subscribe', { endpoint: fcm, hourUtc: 13 }), env())).status,
    200,
  );
  // Changing the hour updates the same row.
  await push.handlePush(post('/api/v1/push/subscribe', { endpoint: fcm, hourUtc: 12 }), env());
  await push.handlePush(post('/api/v1/push/subscribe', { endpoint: mozilla, hourUtc: 12 }), env());
  const rows = (await db.prepare('SELECT endpoint, hour_utc FROM push_subscriptions ORDER BY endpoint').all()).results;
  assert.deepEqual(rows, [
    { endpoint: fcm, hour_utc: 12 },
    { endpoint: mozilla, hour_utc: 12 },
  ]);
  assert.equal(
    await status(push.handlePush(post('/api/v1/push/subscribe', { endpoint: fcm, hourUtc: 24 }), env())),
    400,
  );
  assert.equal(
    await status(push.handlePush(post('/api/v1/push/subscribe', { endpoint: fcm, hourUtc: 1 }, {}), env())),
    403,
  );
  assert.equal(
    await status(
      push.handlePush(
        post(
          '/api/v1/push/subscribe',
          { endpoint: fcm, hourUtc: 1 },
          { 'X-Requested-With': 'SumaryJP', Origin: 'https://evil.example' },
        ),
        env(),
      ),
    ),
    403,
  );
});

test('the reminder cron sends signed pushes once a day and drops gone subscriptions', async () => {
  const at = Date.UTC(2026, 11, 13, 12, 17);
  const requests = [];
  const fetcher = async (url, init) => {
    requests.push({ url, init });
    return new Response(null, { status: url === mozilla ? 410 : 201 });
  };
  assert.deepEqual(await push.sendReminders(env(), at, fetcher), { sent: 1, removed: 1 });
  assert.equal(requests.length, 2);
  const { init } = requests.find(r => r.url === fcm);
  assert.equal(init.method, 'POST');
  assert.equal(init.body, undefined, 'no payload');
  const [, token, publicKey] = init.headers.Authorization.match(/^vapid t=([^,]+), k=(.+)$/);
  assert.equal(publicKey, keys.VAPID_PUBLIC_KEY);
  const [header, claims, signature] = token.split('.');
  assert.deepEqual(JSON.parse(Buffer.from(claims, 'base64url')), {
    aud: 'https://fcm.googleapis.com',
    exp: Math.floor(at / 1000) + 12 * 3600,
    sub: origin,
  });
  const valid = await webcrypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    keys.pair.publicKey,
    Buffer.from(signature, 'base64url'),
    new TextEncoder().encode(`${header}.${claims}`),
  );
  assert.ok(valid, 'the VAPID token is signed with the private key');

  const rows = (await db.prepare('SELECT endpoint, last_sent_at FROM push_subscriptions').all()).results;
  assert.deepEqual(rows, [{ endpoint: fcm, last_sent_at: new Date(at).toISOString() }]);
  // The same hour again (a retried cron) sends nothing; other hours never send.
  assert.deepEqual(await push.sendReminders(env(), at + 60_000, fetcher), { sent: 0, removed: 0 });
  assert.deepEqual(await push.sendReminders(env(), at + 3600_000, fetcher), { sent: 0, removed: 0 });
  // The next day it sends again.
  assert.deepEqual(await push.sendReminders(env(), at + 24 * 3600_000, fetcher), { sent: 1, removed: 0 });
});

test('a subscription that keeps failing is dropped after a week', async () => {
  const day = 24 * 3600_000;
  const start = Date.UTC(2026, 11, 20, 12, 17);
  const failing = async () => new Response(null, { status: 500 });
  for (let i = 0; i < 6; i++) await push.sendReminders(env(), start + i * day, failing);
  assert.equal((await db.prepare('SELECT failures FROM push_subscriptions').first()).failures, 6);
  await push.sendReminders(env(), start + 6 * day, failing);
  assert.equal((await db.prepare('SELECT count(*) AS n FROM push_subscriptions').first()).n, 0);
});

test('unsubscribing removes the endpoint', async () => {
  await push.handlePush(post('/api/v1/push/subscribe', { endpoint: fcm, hourUtc: 5 }), env());
  await push.handlePush(post('/api/v1/push/unsubscribe', { endpoint: fcm }), env());
  assert.equal((await db.prepare('SELECT count(*) AS n FROM push_subscriptions').first()).n, 0);
});

test('a run sends at most 45, within the free plan limit of 50 requests; the next run sends the rest', async () => {
  await db.prepare('DELETE FROM push_subscriptions').run();
  const insert = db.prepare('INSERT INTO push_subscriptions(endpoint,hour_utc) VALUES (?,7)');
  await db.batch(Array.from({ length: 60 }, (_, i) => insert.bind(`${fcm}${i}`)));
  const at = Date.UTC(2026, 11, 28, 7, 0);
  let calls = 0;
  const fetcher = async () => (calls++, new Response(null, { status: 201 }));
  assert.deepEqual(await push.sendReminders(env(), at, fetcher), { sent: 45, removed: 0 });
  assert.equal(calls, 45);
  assert.deepEqual(await push.sendReminders(env(), at + 5 * 60_000, fetcher), { sent: 15, removed: 0 });
  assert.deepEqual(await push.sendReminders(env(), at + 10 * 60_000, fetcher), { sent: 0, removed: 0 });
  const failed = await db.prepare('SELECT count(*) AS n FROM push_subscriptions WHERE failures>0').first();
  assert.equal(failed.n, 0);
});
