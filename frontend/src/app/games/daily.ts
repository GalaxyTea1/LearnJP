// Kanji of the day (KanjiDaily.tsx): which kanji a day gets, how a guess is checked, and the clues.
import { hanVietOf } from '../utils/hanViet';
import { random, shuffle } from './questions';

export { maskReading, meaningClue } from './questions';

export type KanjiRef = { id: number; name: string; meaning: string; level: string };

const FIRST_DAY = Date.UTC(2026, 11, 19); // #1
/** The puzzle number for a moment, counted in Vietnam time so everyone gets the new kanji at midnight. */
export function dayNumber(now = Date.now()) {
  return Math.floor((now + 7 * 3600_000 - FIRST_DAY) / 86_400_000) + 1;
}
/** Kanji of N5–N3 that have a Han-Viet reading, in a fixed order; the day picks one of them. */
export function dailyCandidates(kanji: KanjiRef[]) {
  return kanji.filter(k => ['N5', 'N4', 'N3'].includes(k.level) && hanVietOf(k.name)).sort((a, b) => a.id - b.id);
}
export function kanjiOfDay(kanji: KanjiRef[], day: number) {
  const list = dailyCandidates(kanji);
  if (!list.length) return null;
  // A shuffled order, the same for everyone, walked one kanji a day: no repeats until the list ends.
  const round = Math.floor((day - 1) / list.length);
  return shuffle(list, random(0x4b414e4a + round))[(((day - 1) % list.length) + list.length) % list.length];
}
export const DAILY_TRIES = 6;
/** Lower case without Vietnamese marks, so "hoc", "Học" and "HỌC" are the same guess. */
export const plain = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
export function guessMatches(guess: string, char: string) {
  const g = guess.trim();
  if (!g) return false;
  return g === char || plain(g) === plain(hanVietOf(char));
}
/** The shareable result: one square per guess, without the answer. */
export function dailyShare(day: number, guesses: number, won: boolean) {
  const squares = Array.from({ length: guesses }, (_, i) => (won && i === guesses - 1 ? '🟩' : '🟥')).join('');
  return `Kanji mỗi ngày #${day} · ${won ? guesses : 'X'}/${DAILY_TRIES}\n${squares}`;
}
