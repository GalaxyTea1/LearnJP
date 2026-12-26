// Records unexpected errors in two places:
//  1. console.error as one JSON line: Workers Logs in the Cloudflare dashboard, `wrangler tail`, or the
//     terminal in local development. It has every occurrence, is kept for days only, and works without D1.
//  2. the D1 table error_logs, one row per distinct error with a count, for the admin page.
//
// Handlers answer a failed request themselves, so the error would be lost there. They call noteError(),
// which only remembers it; the Worker entry logs it once the response is ready. A learner never waits
// for logging, and a failure while logging never reaches them.
export type ErrorSource = 'worker' | 'cron' | 'browser';
export type ErrorEntry = {
  source: ErrorSource;
  error: unknown;
  /** URL path, or the cron task's name. Without the query string: it can hold what someone typed. */
  path: string;
  method?: string;
  requestId?: string;
  deployment?: string;
  userAgent?: string;
};

const RETENTION_DAYS = 30;
const MAX_ROWS_PER_SOURCE = 500;

/** 4xx answers are the caller's mistake and expected; everything else means something broke. */
export function isUnexpected(error: unknown) {
  const status = (error as { status?: unknown } | null)?.status; // HttpError has one, other errors do not
  return typeof status !== 'number' || status >= 500;
}

const noted = new WeakMap<Request, unknown>();
/** Remembers the first unexpected error of a request for the Worker entry to log. */
export function noteError(request: Request, error: unknown) {
  if (isUnexpected(error) && !noted.has(request)) noted.set(request, error);
}
export const notedError = (request: Request) => noted.get(request);

/**
 * Error text can quote its input, so anything that looks like an address, token or query is cut out.
 * The lengths are bounded on purpose: with a plain `+`, one long word makes the email pattern retry from
 * every character, and the time grows with the square of the length.
 */
export function redact(text: string) {
  return text
    .replace(/[^\s"'<>@]{1,64}@[^\s"'<>@]{1,255}\.[a-z]{2,24}/gi, '[email]')
    .replace(/(https?:\/\/[^\s?)]+)\?[^\s)]*/gi, '$1')
    .replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/\beyJ[\w-]+(\.[\w-]+)*/g, '[redacted]')
    .replace(/(?<![\w-])(?=[\w-]*\d)[\w-]{32,}/g, '[redacted]');
}

/** /api/v1/modules/12/full → /api/v1/modules/:id/full, and /kanji/食 → /kanji/*, so one bug is one row. */
export function routeOf(path: string) {
  if (!path.startsWith('/')) return path; // a cron task
  const parts = path.split('/').slice(1);
  if (parts[0] !== 'api') return '/' + parts[0] + (parts[1] ? '/*' : '');
  return '/' + parts.map(part => (/^\d+$|^[0-9a-f-]{36}$/i.test(part) ? ':id' : part)).join('/');
}

function describe(error: unknown) {
  const { name, message, stack } = (
    error && typeof error === 'object' ? error : { message: String(error) }
  ) as Partial<Error>;
  const text = String(message || 'Unknown error');
  // Cut before the patterns run, so their cost has a ceiling, and again to the stored size.
  const clean = (value: string, max: number) => redact(value.slice(0, max + 1000)).slice(0, max);
  return {
    message: clean(name && name !== 'Error' ? `${name}: ${text}` : text, 500),
    stack: stack ? clean(String(stack), 4000) : null,
  };
}

async function fingerprintOf(parts: string[]) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(parts.join('\n')));
  return [...new Uint8Array(bytes).slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Never throws: when D1 itself is what failed, the console line is all that is left. */
export async function logError(db: D1Database, entry: ErrorEntry) {
  const { message, stack } = describe(entry.error);
  const route = routeOf(entry.path).slice(0, 200);
  const { source, method = null, requestId = null, deployment = null } = entry;
  const userAgent = entry.userAgent?.slice(0, 300) ?? null;
  console.error(JSON.stringify({ event: 'error', source, message, method, path: entry.path, requestId, stack }));
  try {
    // Numbers in a message (ids, positions) vary between occurrences of the same error.
    const fingerprint = await fingerprintOf([source, method ?? '', route, message.replace(/\d+/g, '#')]);
    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO error_logs(fingerprint,source,message,stack,method,route,request_id,deployment,user_agent,first_seen_at,last_seen_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(fingerprint) DO UPDATE SET occurrences=occurrences+1,message=excluded.message,stack=excluded.stack,
        request_id=excluded.request_id,deployment=excluded.deployment,user_agent=excluded.user_agent,
        last_seen_at=excluded.last_seen_at,resolved_at=NULL`,
      )
      .bind(fingerprint, source, message, stack, method, route, requestId, deployment, userAgent, now, now)
      .run();
  } catch (error) {
    console.error(JSON.stringify({ event: 'error_log_write_failed', message: describe(error).message }));
  }
}

/**
 * Hourly: drops errors not seen for 30 days, then the oldest above the limit. The limit is per source, so
 * someone flooding the public browser endpoint cannot push the Worker's own errors out.
 */
export async function cleanupErrorLogs(db: D1Database, now = Date.now()) {
  await db.batch([
    db
      .prepare('DELETE FROM error_logs WHERE last_seen_at<?')
      .bind(new Date(now - RETENTION_DAYS * 86400_000).toISOString()),
    ...(['worker', 'cron', 'browser'] satisfies ErrorSource[]).map(source =>
      db
        .prepare(
          'DELETE FROM error_logs WHERE id IN (SELECT id FROM error_logs WHERE source=? ORDER BY last_seen_at DESC,id DESC LIMIT -1 OFFSET ?)',
        )
        .bind(source, MAX_ROWS_PER_SOURCE),
    ),
  ]);
}
