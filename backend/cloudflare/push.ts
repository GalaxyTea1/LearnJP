// Daily study reminders over Web Push. Off until both VAPID keys are set as Worker secrets
// (scripts/tools/vapid-keys.mjs makes a pair); without them every route answers 404 and the cron
// does nothing.
//
// A subscription is only a push endpoint and the UTC hour to remind at: no account, no name. The
// push carries no payload, so nothing has to be encrypted; the service worker shows a fixed text.
import { HttpError, json } from './http';
import { readJsonBody } from './learning-routes';

export type PushEnv = { VAPID_PUBLIC_KEY?: string; VAPID_PRIVATE_KEY?: string };

// Only the browsers' own push services: the Worker never sends requests to other addresses.
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^(web\.push|[a-z0-9-]+\.push)\.apple\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/,
];
const MAX_SUBSCRIPTIONS = 50000;
// One run sends at most this many: the Workers free plan allows 50 outgoing requests per run, and a
// reminder is one each. The reminder cron runs every five minutes, so an hour sends up to 12 × 45.
const BATCH = 45;

const enabled = (env: PushEnv) => !!env.VAPID_PUBLIC_KEY && !!env.VAPID_PRIVATE_KEY;

export function validEndpoint(value: unknown): string {
  if (typeof value !== 'string' || value.length > 1000) throw new HttpError(400, 'Invalid endpoint');
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new HttpError(400, 'Invalid endpoint');
  }
  if (url.protocol !== 'https:' || url.port || !PUSH_HOSTS.some(host => host.test(url.hostname)))
    throw new HttpError(400, 'Unsupported push service');
  return url.href;
}

export async function handlePush(request: Request, env: Env & PushEnv): Promise<Response | null> {
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  if (!path.startsWith('/api/v1/push/')) return null;
  if (!enabled(env)) throw new HttpError(404, 'Reminders are not available');
  if (path === '/api/v1/push/key' && request.method === 'GET')
    return json({ success: true, data: { publicKey: env.VAPID_PUBLIC_KEY } });
  if (path !== '/api/v1/push/subscribe' && path !== '/api/v1/push/unsubscribe') return null;
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  if (
    request.headers.get('X-Requested-With') !== 'SumaryJP' ||
    (request.headers.has('Origin') && request.headers.get('Origin') !== env.FRONTEND_URL) ||
    request.headers.get('Sec-Fetch-Site') === 'cross-site'
  )
    throw new HttpError(403, 'Untrusted request');
  const input = (await readJsonBody(request)) as { endpoint?: unknown; hourUtc?: unknown };
  const endpoint = validEndpoint(input?.endpoint);
  if (path.endsWith('/unsubscribe')) {
    await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint=?').bind(endpoint).run();
    return json({ success: true, data: null });
  }
  const hour = Number(input?.hourUtc);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new HttpError(400, 'Invalid hour');
  const count = await env.DB.prepare('SELECT count(*) AS n FROM push_subscriptions').first<{ n: number }>();
  const known = await env.DB.prepare('SELECT 1 FROM push_subscriptions WHERE endpoint=?').bind(endpoint).first();
  if (!known && Number(count?.n) >= MAX_SUBSCRIPTIONS) throw new HttpError(503, 'Reminders are full');
  await env.DB.prepare(
    `INSERT INTO push_subscriptions(endpoint,hour_utc) VALUES (?,?)
     ON CONFLICT(endpoint) DO UPDATE SET hour_utc=excluded.hour_utc, failures=0`,
  )
    .bind(endpoint, hour)
    .run();
  return json({ success: true, data: { hourUtc: hour } });
}

const b64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const fromB64url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

// The VAPID signing key, from the uncompressed public point (65 bytes) and the private scalar.
async function signingKey(env: PushEnv) {
  const point = fromB64url(env.VAPID_PUBLIC_KEY!);
  if (point.length !== 65 || point[0] !== 4) throw new Error('VAPID_PUBLIC_KEY is not a P-256 public key');
  return crypto.subtle.importKey(
    'jwk',
    {
      kty: 'EC',
      crv: 'P-256',
      x: b64url(point.slice(1, 33)),
      y: b64url(point.slice(33)),
      d: env.VAPID_PRIVATE_KEY!,
      ext: true,
    },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
}

export async function vapidToken(key: CryptoKey, audience: string, subject: string, now = Date.now()) {
  const encode = (value: object) => b64url(new TextEncoder().encode(JSON.stringify(value)));
  const unsigned = `${encode({ typ: 'JWT', alg: 'ES256' })}.${encode({
    aud: audience,
    exp: Math.floor(now / 1000) + 12 * 3600,
    sub: subject,
  })}`;
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    new TextEncoder().encode(unsigned),
  );
  return `${unsigned}.${b64url(signature)}`;
}

/** Sends this hour's reminders. Gone subscriptions are removed; one sent per day at most. */
export async function sendReminders(env: Env & PushEnv, scheduledTime: number, fetcher: typeof fetch = fetch) {
  if (!enabled(env)) return { sent: 0, removed: 0 };
  const hour = new Date(scheduledTime).getUTCHours();
  const { results } = await env.DB.prepare(
    `SELECT endpoint FROM push_subscriptions
     WHERE hour_utc=? AND (last_sent_at IS NULL OR last_sent_at < ?) ORDER BY endpoint LIMIT ?`,
  )
    .bind(hour, new Date(scheduledTime - 20 * 3600 * 1000).toISOString(), BATCH)
    .all<{ endpoint: string }>();
  if (!results.length) return { sent: 0, removed: 0 };
  const key = await signingKey(env);
  const subject = new URL(env.FRONTEND_URL).origin;
  const tokens = new Map<string, string>();
  const gone: string[] = [];
  const failed: string[] = [];
  const sent: string[] = [];
  await Promise.all(
    results.map(async ({ endpoint }) => {
      const audience = new URL(endpoint).origin;
      if (!tokens.has(audience)) tokens.set(audience, await vapidToken(key, audience, subject, scheduledTime));
      try {
        const response = await fetcher(endpoint, {
          method: 'POST',
          headers: {
            TTL: String(4 * 3600),
            Urgency: 'normal',
            Topic: 'daily-reminder',
            Authorization: `vapid t=${tokens.get(audience)}, k=${env.VAPID_PUBLIC_KEY}`,
          },
          signal: AbortSignal.timeout(10000),
        });
        if (response.status === 404 || response.status === 410) gone.push(endpoint);
        else if (response.ok) sent.push(endpoint);
        else failed.push(endpoint);
      } catch {
        failed.push(endpoint);
      }
    }),
  );
  const now = new Date(scheduledTime).toISOString();
  const statements = [
    ...gone.map(e => env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint=?').bind(e)),
    ...sent.map(e =>
      env.DB.prepare('UPDATE push_subscriptions SET last_sent_at=?, failures=0 WHERE endpoint=?').bind(now, e),
    ),
    // A subscription that keeps failing for a week is dropped.
    ...failed.map(e =>
      env.DB.prepare('UPDATE push_subscriptions SET failures=failures+1, last_sent_at=? WHERE endpoint=?').bind(now, e),
    ),
    env.DB.prepare('DELETE FROM push_subscriptions WHERE failures >= 7'),
  ];
  await env.DB.batch(statements);
  return { sent: sent.length, removed: gone.length };
}
