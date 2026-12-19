// Public (non-user, non-preview) content is identical for every viewer, so it is cached
// at the edge under the D1 content version. Any content write bumps the version through
// triggers, which moves every key at once; no purge list is needed. Keys also carry the
// Worker deployment id, so a deploy never serves results cached by the previous code.
//
// The edge cache is per data centre, so crawlers spread over many of them rebuild the same large
// value again and again. A `durable` value is also kept in D1 (migration 0012), gzipped, so a miss
// at the edge reads one row instead of recomputing it from thousands.
export type PublicCache = <T>(key: string, compute: () => Promise<T>, durable?: boolean) => Promise<T>;
export const noCache: PublicCache = (_key, compute) => compute();
const TTL_SECONDS = 86400;

export function edgeCache(
  db: D1Database,
  origin: string,
  waitUntil?: (promise: Promise<unknown>) => void,
  deployment = '',
): PublicCache {
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (!cache) return noCache;
  let version: Promise<number | null> | undefined;
  return async (key, compute, durable = false) => {
    // A missing table (migration not yet applied) or D1 error disables caching, never the API.
    version ??= db
      .prepare('SELECT version FROM content_cache_version WHERE id=1')
      .first<{ version: number }>()
      .then(
        row => (Number.isSafeInteger(row?.version) ? row!.version : null),
        () => null,
      );
    const current = await version;
    if (current === null) return compute();
    const request = new Request(
      `${origin}/__content-cache/${encodeURIComponent(deployment)}/v${current}/${encodeURIComponent(key)}`,
    );
    try {
      const hit = await cache.match(request);
      if (hit) return await hit.json();
    } catch {
      /* Treat an unreadable entry as a miss. */
    }
    const snapshotKey = `${deployment}/v${current}/${key}`;
    if (durable) {
      const stored = await readSnapshot(db, snapshotKey);
      if (stored !== undefined) {
        const put = cache.put(request, edgeResponse(stored)).catch(() => {});
        if (waitUntil) waitUntil(put);
        return JSON.parse(stored);
      }
    }
    const value = await compute();
    const text = JSON.stringify(value);
    if (durable) {
      const write = writeSnapshot(db, snapshotKey, deployment, current, text);
      if (waitUntil) waitUntil(write);
      else await write;
    }
    const put = cache.put(request, edgeResponse(text)).catch(() => {});
    if (waitUntil) waitUntil(put);
    else await put;
    return value;
  };
}

const edgeResponse = (text: string) =>
  new Response(text, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${TTL_SECONDS}` },
  });

const pipe = (data: BodyInit, stream: CompressionStream | DecompressionStream) =>
  new Response(new Response(data).body!.pipeThrough(stream));

// A missing table, a row over D1's size limit or any D1 error only skips the durable copy.
async function readSnapshot(db: D1Database, key: string): Promise<string | undefined> {
  try {
    const row = await db.prepare('SELECT body FROM content_snapshots WHERE key=?').bind(key).first<{ body: unknown }>();
    if (!row?.body) return undefined;
    const bytes = row.body instanceof ArrayBuffer ? new Uint8Array(row.body) : Uint8Array.from(row.body as number[]);
    return await pipe(bytes, new DecompressionStream('gzip')).text();
  } catch {
    return undefined;
  }
}
async function writeSnapshot(db: D1Database, key: string, deployment: string, version: number, text: string) {
  try {
    const body = await pipe(text, new CompressionStream('gzip')).arrayBuffer();
    await db
      .prepare('INSERT OR REPLACE INTO content_snapshots(key,deployment,version,body) VALUES (?,?,?,?)')
      .bind(key, deployment, version, body)
      .run();
  } catch {
    /* Kept at the edge only. */
  }
}
/** Hourly: drops durable copies of an older content version or another deployment. */
export async function cleanupSnapshots(db: D1Database, deployment = '') {
  await db
    .prepare(
      'DELETE FROM content_snapshots WHERE deployment<>? OR version<>(SELECT version FROM content_cache_version WHERE id=1)',
    )
    .bind(deployment)
    .run()
    .catch(() => {});
}
