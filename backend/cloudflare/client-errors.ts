import { body, consumeLimit, csrf, type AuthEnv } from './auth';
import { logError } from './error-log';
import { HttpError, json } from './http';
import { z } from './validate';

const report = z.strictObject({
  message: z.string().trim().min(1).max(500),
  stack: z.string().max(4000).optional(),
  path: z
    .string()
    .regex(/^\/[^?#]*$/)
    .max(300),
});

/**
 * POST /api/v1/client-errors: an error that happened in a learner's browser. Anyone can call it without
 * signing in, so everything in it is untrusted: small body, strict shape, few reports per address.
 */
export async function handleClientError(request: Request, env: AuthEnv, deployment?: string) {
  if (new URL(request.url).pathname.replace(/\/$/, '') !== '/api/v1/client-errors') return null;
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  csrf(request, env);
  const ip = env.APP_ENV === 'local' ? 'local' : request.headers.get('CF-Connecting-IP');
  if (!ip) throw new HttpError(503, 'Client address unavailable');
  const limit = await consumeLimit(env.DB, 'client-error:' + ip, 20);
  if (!limit.allowed) throw new HttpError(429, 'Too many reports');
  const parsed = report.safeParse(await body(request));
  if (!parsed.success) throw new HttpError(400, 'Invalid error report');
  const { message, stack, path } = parsed.data;
  await logError(env.DB, {
    source: 'browser',
    error: { message, stack },
    path,
    deployment,
    userAgent: request.headers.get('user-agent') ?? undefined,
  });
  return json({ success: true, message: 'Report received', data: null }, 202);
}
