// What a guest studies is kept in this browser under "guest" keys. When someone signs in, that
// progress moves to their account so it is not lost: the finished parts and mastered words of each
// lesson are saved to the server (the save only adds, so sending them twice is harmless), the
// lesson's last open part is kept for the account, and the guest keys are cleared.

const STUDY_TABS = ['vocab', 'kanji', 'grammar', 'dialogue', 'exercise'];
const KEYS = [
  /^completed_tabs_mod_(\d+)_user_guest$/,
  /^study_mastered_vocab_(\d+)_user_guest$/,
  /^study_tab_v1_(\d+)_guest$/,
];
const tabsKey = (id: number) => `completed_tabs_mod_${id}_user_guest`;
const wordsKey = (id: number) => `study_mastered_vocab_${id}_user_guest`;
const positionKey = (id: number, who: string | number) => `study_tab_v1_${id}_${who}`;

export interface GuestLessonProgress {
  moduleId: number;
  completedTabs: string[];
  masteredVocabularyIds: number[];
  /** The last part opened, when the guest opened the lesson. */
  position: string | null;
}

const list = <T>(storage: Storage, key: string, keep: (value: unknown) => value is T): T[] => {
  try {
    const value = JSON.parse(storage.getItem(key) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter(keep))] : [];
  } catch {
    return [];
  }
};

/** Every lesson this browser holds guest progress for. */
export function guestLessons(storage: Storage): GuestLessonProgress[] {
  const ids = new Set<number>();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i) ?? '';
    for (const pattern of KEYS) {
      const match = pattern.exec(key);
      if (match && Number(match[1]) > 0) ids.add(Number(match[1]));
    }
  }
  return [...ids]
    .sort((a, b) => a - b)
    .map(moduleId => ({
      moduleId,
      completedTabs: list(storage, tabsKey(moduleId), (t): t is string => STUDY_TABS.includes(t as string)),
      masteredVocabularyIds: list(
        storage,
        wordsKey(moduleId),
        (id): id is number => Number.isInteger(id) && (id as number) > 0,
      ),
      position: storage.getItem(positionKey(moduleId, 'guest')),
    }));
}

type Patch = { completedTabs: string[]; vocabulary: { id: number; mastered: boolean }[] };
/** An error the save can report: a status of 400 or 404 means the server will never take it. */
type SaveError = { status?: number };

function clear(storage: Storage, lesson: GuestLessonProgress, userId: number) {
  const { moduleId, position } = lesson;
  // The account keeps the part it was on; the guest's only fills a gap.
  if (position !== null && storage.getItem(positionKey(moduleId, userId)) === null)
    storage.setItem(positionKey(moduleId, userId), position);
  storage.removeItem(tabsKey(moduleId));
  storage.removeItem(wordsKey(moduleId));
  storage.removeItem(positionKey(moduleId, 'guest'));
}

/**
 * Moves every guest lesson to the signed-in account. Returns how many lessons were saved; a lesson
 * that fails for a passing reason (offline, server error) stays as guest progress for the next try.
 */
export async function moveGuestProgress(
  storage: Storage,
  userId: number,
  save: (moduleId: number, patch: Patch) => Promise<unknown>,
): Promise<{ moved: number; kept: number }> {
  let moved = 0,
    kept = 0;
  for (const lesson of guestLessons(storage)) {
    const vocabulary = lesson.masteredVocabularyIds.map(id => ({ id, mastered: true }));
    const attempt = async (patch: Patch) => {
      try {
        await save(lesson.moduleId, patch);
        return 'saved' as const;
      } catch (error) {
        const status = (error as SaveError)?.status;
        return status === 400 ? ('invalid' as const) : status === 404 ? ('gone' as const) : ('failed' as const);
      }
    };
    // Even a lesson only opened is saved: the account then shows it as started.
    let result = await attempt({ completedTabs: lesson.completedTabs, vocabulary });
    // A word since removed from the lesson makes the whole save invalid: keep the parts at least.
    if (result === 'invalid' && vocabulary.length)
      result = await attempt({ completedTabs: lesson.completedTabs, vocabulary: [] });
    if (result === 'failed') {
      kept++;
      continue;
    }
    try {
      clear(storage, lesson, userId);
    } catch {
      kept++;
      continue;
    }
    if (result === 'saved') moved++;
  }
  return { moved, kept };
}
