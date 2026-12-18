// The rules of a shadowing session, kept apart from the page so they can be tested.

/** How much text a line shows: the usual path is to read less each time through. */
export const TEXT_STEPS = [
  { key: 'full', label: 'Chữ và cách đọc' },
  { key: 'kana', label: 'Chỉ hiragana' },
  { key: 'meaning', label: 'Chỉ nghĩa' },
  { key: 'none', label: 'Không chữ' },
] as const;
export type TextStep = (typeof TEXT_STEPS)[number]['key'];

export const SPEEDS = [0.75, 0.9, 1] as const;
export type Speed = (typeof SPEEDS)[number];

/** Listen and repeat (a pause after each line), or speak along with the recording. */
export type Mode = 'repeat' | 'overlap';

/** Every speaker, in the order they first talk. */
export function speakersOf(lines: { speaker: string }[]): string[] {
  return [...new Set(lines.map(l => l.speaker.trim()).filter(Boolean))];
}

/** Whether the learner speaks this line: every line, or only their role's. */
export function isMine(line: { speaker: string }, role: string | null) {
  return role === null || line.speaker.trim() === role;
}

/**
 * The pause left to say a line back, from how long the recording took to play at the chosen
 * speed: a little longer than the line itself, never under 1.5 s, at most 15 s.
 */
export function speakingGap(playedMs: number) {
  return Math.min(15000, Math.max(1500, Math.round(playedMs * 1.2) + 500));
}

/** The line to go to after `index`, or null at the end. A looped line plays again. */
export function nextLine(index: number, count: number, loop: boolean): number | null {
  if (loop) return index;
  return index + 1 < count ? index + 1 : null;
}

/** The text shown for a line at a text step. */
export function shownText(
  line: { japanese: string; hiragana: string | null; romaji: string | null; translation: string | null },
  step: TextStep,
) {
  const kana = line.hiragana?.trim() || '';
  return {
    japanese: step === 'full' ? line.japanese : step === 'kana' ? kana || line.japanese : null,
    reading: step === 'full' && kana && kana !== line.japanese ? kana : null,
    translation: step === 'full' || step === 'meaning' ? line.translation?.trim() || null : null,
  };
}

/** The recording format this browser can make: Opus in WebM where it can, MP4 on Safari. */
export function recordingType(isTypeSupported: (type: string) => boolean): string | undefined {
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(type => {
    try {
      return isTypeSupported(type);
    } catch {
      return false;
    }
  });
}

/** Dialogues practised to the end on this device, so the list can tick them. */
const DONE_KEY = 'learnjp_shadowing_done';
export function practised(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Set<number> {
  try {
    const value = JSON.parse(storage?.getItem(DONE_KEY) ?? '[]');
    return new Set(Array.isArray(value) ? value.filter(n => Number.isInteger(n)) : []);
  } catch {
    return new Set();
  }
}
export function markPractised(
  id: number,
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = globalThis.localStorage,
) {
  const done = practised(storage);
  done.add(id);
  try {
    storage?.setItem(DONE_KEY, JSON.stringify([...done].slice(-500)));
  } catch {
    // Private mode or full storage: the tick is a convenience only.
  }
}

/** The learner's chosen settings, kept between dialogues. */
const SETTINGS_KEY = 'learnjp_shadowing';
export interface Settings {
  mode: Mode;
  step: TextStep;
  speed: Speed;
  autoRecord: boolean;
}
export const DEFAULT_SETTINGS: Settings = { mode: 'repeat', step: 'full', speed: 0.9, autoRecord: false };
export function loadSettings(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Settings {
  try {
    const value = JSON.parse(storage?.getItem(SETTINGS_KEY) ?? '{}') ?? {};
    return {
      mode: value.mode === 'overlap' ? 'overlap' : 'repeat',
      step: TEXT_STEPS.some(s => s.key === value.step) ? value.step : DEFAULT_SETTINGS.step,
      speed: (SPEEDS as readonly number[]).includes(value.speed) ? value.speed : DEFAULT_SETTINGS.speed,
      autoRecord: value.autoRecord === true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
export function saveSettings(
  settings: Settings,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
) {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Not kept; the defaults come back next time.
  }
}
