// Minna progress lives in this browser: which parts of a lesson are done, the best practice score,
// whether the lesson earned its stamp, and which words the learner marked as known.
import { useCallback, useSyncExternalStore } from 'react';
import { browserStorage } from '../../services/browserStorage';

export type MinnaSection = 'vocab' | 'grammar' | 'kaiwa' | 'listening' | 'practice';

export interface MinnaLessonProgress {
  sections: MinnaSection[];
  best: number;
  stamped: boolean;
}

interface MinnaProgress {
  lessons: Record<number, MinnaLessonProgress>;
  known: number[];
  last?: number;
}

const KEY = 'minna_progress_v1';
const EVENT = 'minna-progress';
export const PASS_PERCENT = 70;
const empty: MinnaProgress = { lessons: {}, known: [] };

let cachedRaw: string | null | undefined;
let cached: MinnaProgress = empty;

function read(): MinnaProgress {
  let raw: string | null = null;
  try {
    raw = browserStorage.getItem(KEY);
  } catch {
    /* Storage blocked: progress lasts until the page closes. */
    return cached;
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    const value = raw ? JSON.parse(raw) : null;
    cached =
      value && typeof value === 'object'
        ? {
            lessons: value.lessons && typeof value.lessons === 'object' ? value.lessons : {},
            known: Array.isArray(value.known) ? value.known.filter(Number.isInteger) : [],
            last: Number.isInteger(value.last) ? value.last : undefined,
          }
        : empty;
  } catch {
    cached = empty;
  }
  return cached;
}

let storageFailed = false;
function write(next: MinnaProgress) {
  cached = next;
  try {
    const raw = JSON.stringify(next);
    browserStorage.setItem(KEY, raw);
    cachedRaw = raw;
    storageFailed = false;
  } catch {
    storageFailed = true;
    cachedRaw = undefined;
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const lessonProgress = (progress: MinnaProgress, n: number): MinnaLessonProgress =>
  progress.lessons[n] ?? { sections: [], best: 0, stamped: false };

export function useMinnaProgress() {
  const progress = useSyncExternalStore(subscribe, read, () => empty);

  const update = useCallback((n: number, change: (lesson: MinnaLessonProgress) => MinnaLessonProgress) => {
    const current = read();
    write({ ...current, last: n, lessons: { ...current.lessons, [n]: change(lessonProgress(current, n)) } });
  }, []);

  const completeSection = useCallback(
    (n: number, section: MinnaSection) =>
      update(n, lesson =>
        lesson.sections.includes(section) ? lesson : { ...lesson, sections: [...lesson.sections, section] },
      ),
    [update],
  );

  const recordScore = useCallback(
    (n: number, percent: number) =>
      update(n, lesson => ({
        sections: lesson.sections.includes('practice') ? lesson.sections : [...lesson.sections, 'practice'],
        best: Math.max(lesson.best, percent),
        stamped: lesson.stamped || percent >= PASS_PERCENT,
      })),
    [update],
  );

  const setKnown = useCallback((id: number, known: boolean) => {
    const current = read();
    const set = new Set(current.known);
    if (known) set.add(id);
    else set.delete(id);
    write({ ...current, known: [...set] });
  }, []);

  const visit = useCallback((n: number) => {
    const current = read();
    if (current.last !== n) write({ ...current, last: n });
  }, []);

  return { progress, completeSection, recordScore, setKnown, visit, storageFailed };
}
