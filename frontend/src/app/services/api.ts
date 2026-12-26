import type { ErrorLog, ErrorLogPage, ErrorLogSource, ErrorLogStatus } from '../screens/admin/types';

// Refresh credentials are HttpOnly cookies. Access tokens are shared between
// tabs; a session revision prevents old requests from changing a new identity.
const BASE_URL = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api/v1`;
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  meta?: any;
}
/** One line of a dialogue with its own recording. */
export interface DialogueLine {
  id: number;
  speaker: string;
  japanese: string;
  hiragana: string | null;
  romaji: string | null;
  translation: string | null;
  audioUrl: string;
}
export interface Dialogue {
  id: number;
  title: string;
  context: string | null;
  level: string;
  moduleId: number;
  unitNumber: number;
  lessonTitle: string;
  lines: DialogueLine[];
}
export const SESSION_CHANGED = 'nihongo-session-changed';
const SESSION_REVISION = 'nihongo-session-revision';
export const STORAGE_UNAVAILABLE =
  'Trình duyệt đang chặn hoặc hết dung lượng lưu trữ. Hãy cho phép lưu dữ liệu trang web rồi tải lại để đăng nhập. Bạn vẫn có thể học mà không cần đăng nhập.';
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
let storageFailed = false;
let localRevision = 0;
function notifySession() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_CHANGED));
}
function storageFailure() {
  if (!storageFailed) {
    storageFailed = true;
    localRevision++;
    notifySession();
  }
}
export function readSessionValue(key: string): string | null {
  if (storageFailed) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    storageFailure();
    return null;
  }
}
export function cacheSessionUser(user: unknown) {
  if (storageFailed) return false;
  try {
    localStorage.setItem('user', JSON.stringify(user));
    return true;
  } catch {
    storageFailure();
    return false;
  }
}
function revision() {
  const saved = readSessionValue(SESSION_REVISION);
  return `${localRevision}:${saved ?? ''}`;
}
function requireSessionStorage() {
  if (storageFailed) throw new ApiError(STORAGE_UNAVAILABLE, 503);
  try {
    const key = `nihongo-storage-check-${crypto.randomUUID()}`;
    localStorage.setItem(key, '1');
    if (localStorage.getItem(key) !== '1') throw new Error('Storage write failed');
    localStorage.removeItem(key);
  } catch {
    storageFailure();
    throw new ApiError(STORAGE_UNAVAILABLE, 503);
  }
}
function clearSession() {
  localRevision++;
  try {
    localStorage.setItem(SESSION_REVISION, crypto.randomUUID());
  } catch {
    storageFailure();
  }
  for (const key of ['accessToken', 'refreshToken', 'user']) {
    try {
      localStorage.removeItem(key);
    } catch {
      storageFailure();
    }
  }
  notifySession();
}
function assertSession(expected: string) {
  if (revision() !== expected) throw new ApiError('Session changed; request cancelled', 409);
}
async function withAuthLock<T>(work: () => Promise<T>): Promise<T> {
  if (!globalThis.navigator?.locks) {
    return Promise.reject(new ApiError('Authentication requires a current browser and HTTPS (or localhost)', 503));
  }
  return await navigator.locks.request('sumaryjp-auth', { mode: 'exclusive' }, work);
}

// A deployment using cookies requires signing in again once. Remove credentials
// written by older builds without ever sending the old refresh token in JSON.
if (readSessionValue('refreshToken')) clearSession();

async function refreshTokens(expiredToken: string, expected: string, signal?: AbortSignal | null): Promise<void> {
  await withAuthLock(async () => {
    signal?.throwIfAborted();
    assertSession(expected);
    requireSessionStorage();
    if (readSessionValue('accessToken') !== expiredToken) return; // Another tab refreshed.
    try {
      const res = await apiFetch<{ accessToken: string }>(
        '/auth/refresh',
        {
          method: 'POST',
          body: '{}',
          signal: signal ?? AbortSignal.timeout(15000),
        },
        false,
      );
      assertSession(expected);
      try {
        localStorage.setItem('accessToken', res.data.accessToken);
      } catch {
        storageFailure();
        throw new ApiError(STORAGE_UNAVAILABLE, 503);
      }
    } catch (error) {
      // Network errors, 429 and server errors must not erase a valid session.
      if (error instanceof ApiError && error.status === 401 && revision() === expected) clearSession();
      throw error;
    }
  });
}

async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
  allowRefresh = true,
): Promise<ApiResponse<T>> {
  options.signal?.throwIfAborted();
  const expected = revision();
  const token = readSessionValue('accessToken');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'SumaryJP',
    // Lets the server count study days (streaks) in the learner's own time zone.
    'X-TZ-Offset': String(-new Date().getTimezoneOffset()),
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(15000),
    headers,
    credentials: 'include',
  });
  const data: ApiResponse<T> = await response.json().catch(() => ({
    success: false,
    message: `Invalid server response (${response.status})`,
    data: undefined as T,
  }));
  assertSession(expected);
  if (!response.ok || !data.success) {
    if (response.status === 401 && allowRefresh && token) {
      await refreshTokens(token, expected, options.signal);
      assertSession(expected);
      return apiFetch<T>(endpoint, options, false);
    }
    throw new ApiError(data.message || `HTTP error! status: ${response.status}`, response.status);
  }
  return data;
}

// Bound the whole operation, including waiting for a cross-tab auth refresh.
async function timedApiFetch<T = any>(endpoint: string, options: RequestInit = {}) {
  const signal = AbortSignal.timeout(15000);
  let onAbort: () => void = () => {};
  const timeout = new Promise<never>((_, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
  });
  try {
    return await Promise.race([apiFetch<T>(endpoint, { ...options, signal }), timeout]);
  } finally {
    signal.removeEventListener('abort', onAbort);
  }
}

async function establishSessionFrom(work: () => Promise<ApiResponse<{ user: any; accessToken: string }>>) {
  const expected = revision();
  return withAuthLock(async () => {
    assertSession(expected);
    requireSessionStorage();
    const res = await work();
    assertSession(expected);
    try {
      localStorage.setItem(SESSION_REVISION, crypto.randomUUID());
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      localStorage.removeItem('refreshToken');
    } catch {
      storageFailure();
      clearSession();
      // A cookie may already have arrived. Revoke it under the same auth lock.
      try {
        await apiFetch('/auth/logout', { method: 'POST', body: '{}', signal: AbortSignal.timeout(15000) }, false);
      } catch {
        /* Local identity remains blocked. */
      }
      throw new ApiError(STORAGE_UNAVAILABLE, 503);
    }
    notifySession();
    return res.data;
  });
}
async function googleFlow(popup: Window, signal: AbortSignal) {
  signal.throwIfAborted();
  const start = await apiFetch<{ url: string }>('/auth/google/start', { method: 'POST', body: '{}', signal }, false);
  signal.throwIfAborted();
  popup.location.href = start.data.url;
  const deadline = Date.now() + 300000;
  while (Date.now() < deadline) {
    await new Promise<void>((resolve, reject) => {
      const abort = () => {
        clearTimeout(timer);
        reject(new DOMException('Cancelled', 'AbortError'));
      };
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', abort);
        resolve();
      }, 3000);
      signal.addEventListener('abort', abort, { once: true });
      if (signal.aborted) abort();
    });
    signal.throwIfAborted();
    const result = await apiFetch<{ pending?: boolean; user: any; accessToken: string }>(
      '/auth/google/finish',
      { method: 'POST', body: '{}', signal },
      false,
    );
    if (!result.data.pending) return result;
  }
  throw new ApiError('Google sign-in expired', 401);
}
export const authApi = {
  emailConfig() {
    return apiFetch<{ enabled: boolean }>('/auth/email/config', {}, false);
  },
  emailLogin(email: string, password: string) {
    return establishSessionFrom(() =>
      apiFetch<{ user: any; accessToken: string }>(
        '/auth/email/login',
        { method: 'POST', body: JSON.stringify({ email, password }), signal: AbortSignal.timeout(30000) },
        false,
      ),
    );
  },
  emailAction(
    action: 'register' | 'confirm' | 'resend' | 'recover' | 'reset',
    payload: { email: string; password?: string; code?: string },
  ) {
    const expected = revision();
    return withAuthLock(async () => {
      assertSession(expected);
      const result = await apiFetch(
        `/auth/email/${action}`,
        { method: 'POST', body: JSON.stringify(payload), signal: AbortSignal.timeout(35000) },
        false,
      );
      assertSession(expected);
      if (action === 'reset') {
        const saved = JSON.parse(readSessionValue('user') || 'null');
        if (saved?.email?.toLowerCase() === payload.email.trim().toLowerCase()) clearSession();
      }
      return result;
    });
  },
  googleConfig() {
    return apiFetch<{ enabled: boolean }>('/auth/google/config', { signal: AbortSignal.timeout(10000) }, false);
  },
  google(popup: Window, signal: AbortSignal) {
    return establishSessionFrom(() => googleFlow(popup, signal));
  },
  // Full-page sign-in for browsers that block popups (Zalo/Messenger in-app browsers).
  // The server returns to /?google=success|failed; googleResume() then claims the session.
  async googleRedirect() {
    const start = await apiFetch<{ url: string }>(
      '/auth/google/start',
      { method: 'POST', body: JSON.stringify({ redirect: true }), signal: AbortSignal.timeout(15000) },
      false,
    );
    window.location.assign(start.data.url);
  },
  googleResume() {
    return establishSessionFrom(() =>
      apiFetch<{ user: any; accessToken: string }>(
        '/auth/google/finish',
        { method: 'POST', body: '{}', signal: AbortSignal.timeout(15000) },
        false,
      ),
    );
  },
  googleLinkStatus() {
    return apiFetch<{ linked: boolean; emailIdentity?: boolean }>('/auth/google/link/status', {
      signal: AbortSignal.timeout(10000),
    });
  },
  async logout() {
    // Invalidate immediately, then wait for in-flight Set-Cookie responses before
    // revoking the resulting cookie. No stale response can restore local tokens.
    clearSession();
    return withAuthLock(async () => {
      await apiFetch('/auth/logout', { method: 'POST', body: '{}', signal: AbortSignal.timeout(15000) }, false);
    });
  },
  getMe() {
    return apiFetch('/auth/me', { signal: AbortSignal.timeout(15000) });
  },
};

// ─── 2. Content API ──────────────────────────────────────────────────────────

export const contentApi = {
  // Public catalog must not depend on stored credentials or token refresh.
  async getPublicModules() {
    const response = await fetch(`${BASE_URL}/modules`, {
      credentials: 'omit',
      signal: AbortSignal.timeout(15000),
      headers: { Accept: 'application/json' },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.success || !Array.isArray(data.data)) {
      throw new ApiError('Không tải được danh sách bài học', response.status);
    }
    return data as ApiResponse;
  },
  async getLevels() {
    return apiFetch('/levels');
  },
  /** Every published grammar pattern or kanji once, in course order. */
  async getReference(kind: 'grammar' | 'kanji') {
    return apiFetch(`/reference/${kind}`);
  },
  /** On and Kun readings of a level's kanji (the games). */
  async getKanjiReadings(level: string) {
    return apiFetch(`/reference/kanji-readings?level=${encodeURIComponent(level)}`);
  },
  /** A level's dialogues whose every line has a recording (shadowing). */
  async getDialogues(level: string) {
    return apiFetch<Dialogue[]>(`/reference/dialogues?level=${encodeURIComponent(level)}`);
  },
  async getDialogue(id: number) {
    return apiFetch<Dialogue>(`/reference/dialogue?id=${id}`);
  },
  async getVocabList(level: string) {
    return apiFetch(`/reference/vocab?level=${encodeURIComponent(level)}`);
  },
  async getWord(word: string) {
    return apiFetch(`/reference/word?w=${encodeURIComponent(word)}`);
  },
  async getKanjiWords(char: string) {
    return apiFetch(`/reference/kanji-words?c=${encodeURIComponent(char)}`);
  },
  async getGrammarById(id: number) {
    return apiFetch(`/grammar/${id}`);
  },
  async getKanjiById(id: number) {
    return apiFetch(`/kanji/${id}`);
  },

  async getLevelByCode(levelCode: string) {
    return apiFetch(`/levels/${levelCode}`);
  },

  async getModules(levelCode?: string) {
    const query = levelCode ? `?level=${encodeURIComponent(levelCode)}` : '';
    return apiFetch(`/modules${query}`);
  },

  async getModuleById(id: number) {
    return apiFetch(`/modules/${id}`);
  },

  async getModuleFullContent(id: number) {
    return timedApiFetch(`/modules/${id}/full`);
  },

  async getVocabulary(params: { level?: string; moduleId?: number; q?: string; page?: number; limit?: number } = {}) {
    const searchParams = new URLSearchParams();
    if (params.level) searchParams.append('level', params.level);
    if (params.moduleId) searchParams.append('moduleId', String(params.moduleId));
    if (params.q) searchParams.append('q', params.q);
    if (params.page) searchParams.append('page', String(params.page));
    if (params.limit) searchParams.append('limit', String(params.limit));
    return apiFetch(`/vocabulary?${searchParams.toString()}`);
  },

  async getKanji(params: { level?: string; moduleId?: number; q?: string; page?: number; limit?: number } = {}) {
    const searchParams = new URLSearchParams();
    if (params.level) searchParams.append('level', params.level);
    if (params.moduleId) searchParams.append('moduleId', String(params.moduleId));
    if (params.q) searchParams.append('q', params.q);
    if (params.page) searchParams.append('page', String(params.page));
    if (params.limit) searchParams.append('limit', String(params.limit));
    return apiFetch(`/kanji?${searchParams.toString()}`);
  },

  async getGrammar(params: { level?: string; moduleId?: number; q?: string; page?: number; limit?: number } = {}) {
    const searchParams = new URLSearchParams();
    if (params.level) searchParams.append('level', params.level);
    if (params.moduleId) searchParams.append('moduleId', String(params.moduleId));
    if (params.q) searchParams.append('q', params.q);
    if (params.page) searchParams.append('page', String(params.page));
    if (params.limit) searchParams.append('limit', String(params.limit));
    return apiFetch(`/grammar?${searchParams.toString()}`);
  },
};

// ─── 3. Dictionary API ───────────────────────────────────────────────────────

export const dictionaryApi = {
  async searchRemote(query: string, signal: AbortSignal) {
    return apiFetch<
      Array<{ jp: string; rom: string; en: string; type: string; level: string; example: string; exampleEn: string }>
    >(`/dictionary/jisho?q=${encodeURIComponent(query)}`, { signal });
  },
  async search(query: string, limit = 20) {
    return apiFetch(`/dictionary/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  },
};

// ─── 4. Quiz & Progress API ──────────────────────────────────────────────────

export const progressApi = {
  async getStudyProgress(moduleId: number) {
    return apiFetch<{ completedTabs: string[]; masteredVocabularyIds: number[]; quizCompleted: boolean }>(
      `/progress/module/${moduleId}/study`,
      { signal: AbortSignal.timeout(15000) },
    );
  },
  async saveStudyProgress(
    moduleId: number,
    patch: { completedTabs: string[]; vocabulary: { id: number; mastered: boolean }[] },
  ) {
    return apiFetch<{ completedTabs: string[]; masteredVocabularyIds: number[]; quizCompleted: boolean }>(
      `/progress/module/${moduleId}/study`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
        signal: AbortSignal.timeout(15000),
      },
    );
  },
  async getMyProgress() {
    return apiFetch('/progress/me', { signal: AbortSignal.timeout(15000) });
  },

  async getReviewItems(limit: number = 20) {
    return apiFetch(`/progress/review-items?limit=${limit}`);
  },

  async updateModuleProgress(moduleId: number, status?: string, progressPercent?: number) {
    return apiFetch('/progress/module', {
      method: 'POST',
      body: JSON.stringify({ moduleId, status, progressPercent }),
    });
  },

  async getQuizQuestions(moduleId: number) {
    return timedApiFetch(`/quizzes/module/${moduleId}`);
  },

  async submitQuizAttempt(
    moduleId: number,
    answers: Array<{ questionId: number; selectedIndex: number }>,
    timeTaken?: number,
    quizRevision?: string,
    requestId?: string,
  ) {
    return timedApiFetch('/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify({ moduleId, answers, timeTaken, quizRevision, requestId }),
    });
  },
};

// ─── 4a. Daily review (spaced repetition) ───────────────────────────────────

export type ReviewItemType = 'VOCAB' | 'KANJI';
export interface ReviewCard {
  itemType: ReviewItemType;
  itemId: number;
  itemData: Record<string, any>;
}
export interface ReviewStats {
  dueCount: number;
  learning: number;
  reviewing: number;
  mastered: number;
  totalTracked: number;
  /** Absent from a server older than this app. */
  byType?: Record<'VOCAB' | 'KANJI', { tracked: number; mastered: number }>;
}
export interface LearnerStats {
  currentStreak: number;
  lastStudyDate: string | null;
  dailyXp: number;
}
const reviewTimeout = () => AbortSignal.timeout(15000);
export const reviewApi = {
  async stats() {
    return apiFetch<ReviewStats>('/flashcards/stats', { signal: reviewTimeout() });
  },
  async due(limit = 50) {
    return apiFetch<ReviewCard[]>(`/flashcards/due?limit=${limit}`, { signal: reviewTimeout() });
  },
  async fresh(limit = 10) {
    return apiFetch<ReviewCard[]>(`/flashcards/new?limit=${limit}`, { signal: reviewTimeout() });
  },
  async review(itemType: ReviewItemType, itemId: number, quality: number) {
    return apiFetch<{ xpEarned: number; interval: number }>('/flashcards/review', {
      method: 'POST',
      body: JSON.stringify({ itemType, itemId, quality }),
      signal: reviewTimeout(),
    });
  },
  async learner() {
    return apiFetch<LearnerStats>('/gamification/me', { signal: reviewTimeout() });
  },
  /** Counts today toward the streak (practice that saves nothing else, such as shadowing). */
  async checkin() {
    return apiFetch<{ streak: number; streakUpdated: boolean }>('/gamification/checkin', { method: 'POST' });
  },
  /** Whether a word or kanji is in the learner's deck. */
  async item(itemType: ReviewItemType, itemId: number) {
    return apiFetch<{ tracked: boolean; nextReview: string | null }>(
      `/flashcards/item?itemType=${itemType}&itemId=${itemId}`,
      { signal: reviewTimeout() },
    );
  },
  /** Puts it in the deck, due today. */
  async add(itemType: ReviewItemType, itemId: number) {
    return apiFetch<{ tracked: boolean; added: boolean }>('/flashcards/add', {
      method: 'POST',
      body: JSON.stringify({ itemType, itemId }),
      signal: reviewTimeout(),
    });
  },
};

// ─── 4b. Mock tests ──────────────────────────────────────────────────────────

interface MockTestQuestion {
  id: number;
  questionType: string;
  passage: string | null;
  questionText: string;
  options: string[];
  points: number;
  sortOrder: number;
}
interface MockTestSection {
  id: number;
  sectionType: 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING';
  title: string;
  durationMinutes: number | null;
  sortOrder: number;
  questions?: MockTestQuestion[];
}
export interface MockTestTemplate {
  id: number;
  title: string;
  level: string;
  description: string | null;
  durationMinutes: number;
  totalQuestions: number;
  sections: MockTestSection[];
}
export interface MockTestAttempt {
  id: number;
  templateId: number;
  startedAt: string;
  finishedAt: string | null;
  totalScore: number;
  maxScore: number;
  status: string;
}
export interface MockTestResult {
  /** Absent for guests: their attempt is graded but not stored. */
  attempt?: MockTestAttempt;
  totalScore: number;
  maxScore: number;
  xpEarned: number;
  results?: Array<{
    questionId: number;
    selected: number | null;
    isCorrect: boolean;
    correctAnswer: number;
    explanation: string;
  }>;
}

// Daily study reminders over Web Push; the server answers 404 while they are not set up.
export const pushApi = {
  key() {
    return apiFetch<{ publicKey: string }>('/push/key');
  },
  subscribe(endpoint: string, hourUtc: number) {
    return apiFetch('/push/subscribe', { method: 'POST', body: JSON.stringify({ endpoint, hourUtc }) });
  },
  unsubscribe(endpoint: string) {
    return apiFetch('/push/unsubscribe', { method: 'POST', body: JSON.stringify({ endpoint }) });
  },
};

export type GameType = 'FUJI' | 'KANJI_DAILY' | 'DUEL';
export type WeeklyEntry = { rank: number; name: string | null; points: number; days: number; me: boolean };
export type WeeklyBoard = {
  weekStart: string;
  group: { code: string; name: string; members: number } | null;
  entries: WeeklyEntry[];
  me: { rank: number; points: number } | null;
};
export type StudyGroup = { code: string; name: string; owner: boolean; members: number };
export const gamesApi = {
  /** Saves a finished round for the weekly board. `saved` is false when it no longer counts (a second kanji of the day). */
  score(gameType: GameType, score: number, details?: Record<string, unknown>) {
    return apiFetch<{ saved: boolean }>('/games/score', {
      method: 'POST',
      body: JSON.stringify({ gameType, score, ...(details ? { details } : {}) }),
    });
  },
  weekly(group?: string) {
    return apiFetch<WeeklyBoard>(`/games/weekly${group ? `?group=${encodeURIComponent(group)}` : ''}`);
  },
  name() {
    return apiFetch<{ name: string | null }>('/games/name');
  },
  setName(name: string) {
    return apiFetch<{ name: string }>('/games/name', { method: 'PUT', body: JSON.stringify({ name }) });
  },
  groups() {
    return apiFetch<StudyGroup[]>('/groups');
  },
  createGroup(name: string) {
    return apiFetch<StudyGroup>('/groups', { method: 'POST', body: JSON.stringify({ name }) });
  },
  join(code: string) {
    return apiFetch<{ code: string; name: string }>('/groups/join', { method: 'POST', body: JSON.stringify({ code }) });
  },
  leave(code: string) {
    return apiFetch<{ left: boolean }>('/groups/leave', { method: 'POST', body: JSON.stringify({ code }) });
  },
};

export const testsApi = {
  list(level?: string) {
    return timedApiFetch<MockTestTemplate[]>(`/tests/templates${level ? `?level=${encodeURIComponent(level)}` : ''}`);
  },
  get(id: number) {
    return timedApiFetch<MockTestTemplate>(`/tests/templates/${id}`);
  },
  start(templateId: number, requestId: string) {
    return timedApiFetch<MockTestAttempt>('/tests/attempts', {
      method: 'POST',
      body: JSON.stringify({ templateId, requestId }),
    });
  },
  submit(attemptId: number, answers: Array<{ questionId: number; selectedAnswer: number }>) {
    return timedApiFetch<MockTestResult>(`/tests/attempts/${attemptId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },
  grade(templateId: number, answers: Array<{ questionId: number; selectedAnswer: number }>) {
    return timedApiFetch<MockTestResult>(`/tests/templates/${templateId}/grade`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },
  history() {
    return timedApiFetch<Array<MockTestAttempt & { template: { id: number; title: string; level: string } }>>(
      '/tests/attempts',
    );
  },
};

// ─── 5. Admin Content API ────────────────────────────────────────────────────

export const adminApi = {
  /** Nhật ký lỗi, mỗi lỗi một dòng kèm số lần xảy ra (chỉ ADMIN) */
  async getErrors({ status, source, page }: { status: ErrorLogStatus; source: ErrorLogSource | ''; page: number }) {
    const query = new URLSearchParams({ status, page: String(page), ...(source ? { source } : {}) });
    return apiFetch<ErrorLogPage>(`/admin/errors?${query}`);
  },

  /** Đánh dấu một lỗi đã xử lý, hoặc mở lại */
  async resolveError(id: number, resolved: boolean) {
    return apiFetch<ErrorLog>(`/admin/errors/${id}/status`, { method: 'PUT', body: JSON.stringify({ resolved }) });
  },

  /** Lấy danh sách module (cần ADMIN/MODERATOR, xem cả bản nháp) */
  async getModules() {
    return apiFetch('/modules?preview=true');
  },

  /** Lấy thông tin chi tiết module */
  async getModuleById(id: number) {
    return apiFetch(`/modules/${id}?preview=true`);
  },

  /** Lấy nội dung đầy đủ module (sections, vocab, kanji, grammar, quiz) */
  async getModuleFullContent(id: number) {
    return apiFetch(`/modules/${id}/full?preview=true`);
  },

  /** Lấy quiz questions của module */
  async getQuizByModule(moduleId: number) {
    return apiFetch(`/quizzes/module/${moduleId}?preview=true`);
  },

  /** Cập nhật module (admin only - cần token) */
  async updateModule(id: number, data: Record<string, any>) {
    return apiFetch(`/modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};
