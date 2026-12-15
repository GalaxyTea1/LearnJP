// What the daily reminder can say about this learner, kept where the service worker can read it: the
// push itself carries no payload (backend/cloudflare/push.ts). Only this browser holds it; the service
// worker drops it when the session changes.
const CACHE = 'learnjp-reminder-v1';
const KEY = '/__reminder-state';

export interface ReminderState {
  /** The lesson in progress, or null when there is none. */
  lesson?: { label: string; url: string; percent: number } | null;
  /** Cards in the review deck. */
  deck?: number;
  /** Days in a row. */
  streak?: number;
}

export async function saveReminderState(patch: ReminderState) {
  try {
    if (!('caches' in window)) return;
    const cache = await caches.open(CACHE);
    const old = (await (await cache.match(KEY))?.json().catch(() => null)) ?? {};
    await cache.put(
      KEY,
      new Response(JSON.stringify({ ...old, ...patch, at: Date.now() }), {
        headers: { 'content-type': 'application/json' },
      }),
    );
  } catch {
    /* Storage blocked: the reminder keeps its general text. */
  }
}
