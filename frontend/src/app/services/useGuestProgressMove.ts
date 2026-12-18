import { useEffect, useState } from 'react';
import { progressApi } from './api';
import { browserStorage } from './browserStorage';
import { guestLessons, moveGuestProgress } from './guestProgress';

/** Fired once guest progress is saved to the account, so open lessons and lists read it again. */
export const GUEST_PROGRESS_MOVED = 'guest-progress-moved';

/**
 * On sign-in, moves what was studied as a guest in this browser to the account. Returns how many
 * lessons were moved, for a short notice; 0 when there was nothing to move.
 */
export function useGuestProgressMove(userId: number | undefined, checking: boolean) {
  const [moved, setMoved] = useState(0);
  useEffect(() => {
    if (checking || userId === undefined) return;
    let hasGuest = false;
    try {
      hasGuest = guestLessons(browserStorage).length > 0;
    } catch {
      return;
    }
    if (!hasGuest) return;
    let active = true;
    const run = async () => {
      const result = await moveGuestProgress(browserStorage, userId, (moduleId, patch) =>
        progressApi.saveStudyProgress(moduleId, patch),
      );
      if (result.moved > 0) {
        window.dispatchEvent(new Event(GUEST_PROGRESS_MOVED));
        window.dispatchEvent(new Event('study-progress-saved'));
        if (active) setMoved(result.moved);
      }
    };
    // One tab moves it; another tab waiting on the lock then finds nothing left to move.
    const locks = globalThis.navigator?.locks;
    const work = locks ? locks.request('guest-progress-move', { mode: 'exclusive' }, run) : run();
    work.catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userId, checking]);
  return { moved, dismiss: () => setMoved(0) };
}
