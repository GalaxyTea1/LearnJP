// Built to /sw.js by vite.config.ts, which fills in the placeholders below.
const BUILD = '__BUILD_VERSION__';
const PRECACHE = __PRECACHE_FILES__;

const SHELL_CACHE = `learnjp-shell-${BUILD}`;
// Lesson data and audio survive deploys.
const API_CACHE = 'learnjp-api-v1';
const AUDIO_CACHE = 'learnjp-audio-v1';
// What the daily reminder can say, written by the app (src/app/services/reminderState.ts).
const REMINDER_CACHE = 'learnjp-reminder-v1';
const REMINDER_KEY = '/__reminder-state';
const KEEP = [SHELL_CACHE, API_CACHE, AUDIO_CACHE, REMINDER_CACHE];
const AUDIO_LIMIT = 400;
const API_LIMIT = 300;

// Public course content available offline; other API calls always hit the network.
const OFFLINE_API =
  /^\/api\/v1\/(levels(\/[^/]+)?|modules(\/[^/]+(\/full)?)?|quizzes\/module\/[^/]+|tests\/templates(\/[^/]+)?|(vocabulary|kanji|grammar)(\/[^/]+)?|kanji\/char\/[^/]+)$/;
const AUDIO = /^\/audio\/[0-9a-f]{32}\.mp3$/;

self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(['/', ...PRECACHE].map(url => new Request(url, { cache: 'reload' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('learnjp-') && !KEEP.includes(key)) await caches.delete(key);
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

// Cached lessons include user progress, so drop them when the session changes.
self.addEventListener('message', event => {
  if (event.data?.type === 'clear-user-data')
    event.waitUntil(Promise.all([caches.delete(API_CACHE), caches.delete(REMINDER_CACHE)]));
});

// Daily study reminder. The push has no payload (backend/cloudflare/push.ts): the text comes from what
// the app last saved in this browser, or a general one.
const REMINDER_STALE_MS = 30 * 24 * 3600 * 1000;
function reminderMessage(state, now) {
  const fresh = state && typeof state.at === 'number' && now - state.at < REMINDER_STALE_MS;
  const streak = fresh && state.streak > 0 ? state.streak : 0;
  const deck = fresh && state.deck > 0 ? state.deck : 0;
  const keep = streak ? ` Giữ chuỗi ${streak} ngày học của bạn.` : '';
  if (fresh && state.lesson && typeof state.lesson.url === 'string' && state.lesson.url.startsWith('/learning'))
    return {
      title: `Học tiếp ${state.lesson.label}`,
      body:
        (state.lesson.percent > 0
          ? `Bạn đã xong ${state.lesson.percent}% bài này. Thêm 10 phút nữa nhé.`
          : 'Bài đang chờ bạn. Chỉ cần 10 phút.') + keep,
      url: state.lesson.url,
    };
  if (deck)
    return {
      title: streak ? `Giữ chuỗi ${streak} ngày học` : 'Đến giờ ôn thẻ rồi',
      body: `Bộ ôn tập của bạn có ${deck} thẻ từ vựng và Kanji. Ôn vài phút để nhớ lâu hơn.`,
      url: '/review',
    };
  return {
    title: 'Đến giờ học tiếng Nhật rồi',
    body: 'Ôn lại thẻ hôm nay hoặc học tiếp bài đang dở. Chỉ cần 10 phút.',
    url: '/review',
  };
}

self.addEventListener('push', event => {
  event.waitUntil(
    (async () => {
      let state = null;
      try {
        state = await (await (await caches.open(REMINDER_CACHE)).match(REMINDER_KEY))?.json();
      } catch {
        /* No saved state: the general text. */
      }
      const message = reminderMessage(state, Date.now());
      await self.registration.showNotification(message.title, {
        body: message.body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'daily-reminder',
        lang: 'vi',
        data: { url: message.url },
      });
    })(),
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windows => {
      const open = windows.find(w => new URL(w.url).origin === self.location.origin);
      if (open) return open.focus().then(w => w?.navigate?.(url) ?? w);
      return self.clients.openWindow(url);
    }),
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') return event.respondWith(page(event));
  if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(request, SHELL_CACHE));
  if (AUDIO.test(url.pathname)) return event.respondWith(audio(request));
  if (OFFLINE_API.test(url.pathname)) return event.respondWith(networkFirst(event));
});

// Network first (pages are rendered at the edge); offline, fall back to the app shell.
async function page(event) {
  try {
    const response = (await event.preloadResponse) || (await fetch(event.request));
    return response;
  } catch (error) {
    const cache = await caches.open(SHELL_CACHE);
    const shell = await cache.match('/');
    if (shell) return shell;
    throw error;
  }
}

async function cacheFirst(request, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

// Serve the cached copy if the network fails or is slower than SLOW_NETWORK_MS.
const SLOW_NETWORK_MS = 4000;
async function networkFirst(event) {
  const request = event.request;
  const cache = await caches.open(API_CACHE);
  const network = fetch(request).then(async response => {
    if (response.ok) {
      await cache.put(request.url, response.clone());
      await trim(cache, API_LIMIT);
    }
    return response;
  });
  event.waitUntil(network.catch(() => {}));
  const hit = await cache.match(request.url);
  if (!hit) return network;
  const slow = new Promise(resolve => setTimeout(() => resolve(hit), SLOW_NETWORK_MS));
  return Promise.race([network.catch(() => hit), slow]);
}

// Audio names are content hashes, so cache forever; cache whole files and serve ranges from them.
async function audio(request) {
  const cache = await caches.open(AUDIO_CACHE);
  let full = await cache.match(request.url);
  if (!full) {
    const range = request.headers.get('range');
    if (range && !/^bytes=0-$/.test(range)) return fetch(request);
    const response = await fetch(request.url);
    if (response.status !== 200) return response;
    await cache.put(request.url, response.clone());
    trim(cache, AUDIO_LIMIT);
    full = response;
  }
  return sliceRange(request, full);
}

async function sliceRange(request, response) {
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!range) return response;
  const blob = await response.blob();
  const start = Number(range[1]);
  const end = range[2] ? Math.min(Number(range[2]), blob.size - 1) : blob.size - 1;
  if (start >= blob.size || start > end)
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

// Cache.keys() is in insertion order, so this drops the oldest entries.
async function trim(cache, limit) {
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - limit))) await cache.delete(key);
}
