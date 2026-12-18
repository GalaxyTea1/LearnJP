import { useSyncExternalStore } from 'react';
import type { Page } from '../data/basicData';

const navigationEvent = 'sumary:navigation';
const pages: Page[] = [
  'home',
  'learning',
  'minna',
  'review',
  'tests',
  'translate',
  'dictionary',
  'writing',
  'tro-choi',
  'shadowing',
  'admin',
  'about',
  'privacy',
  'ngu-phap',
  'kanji',
  'tu-vung',
];
const currentUrl = () => window.location.href;
// The home page lives at the site root; every other page at /<page>.
export const pathFor = (page: Page) => (page === 'home' ? '/' : `/${page}`);
export function subscribeNavigation(listener: () => void) {
  window.addEventListener(navigationEvent, listener);
  window.addEventListener('popstate', listener);
  window.addEventListener('hashchange', listener);
  return () => {
    window.removeEventListener(navigationEvent, listener);
    window.removeEventListener('popstate', listener);
    window.removeEventListener('hashchange', listener);
  };
}
export function useBrowserUrl() {
  return useSyncExternalStore(subscribeNavigation, currentUrl, currentUrl);
}
export function pageFromUrl(href: string): Page {
  const url = new URL(href);
  const path = url.pathname.slice(1).split('/')[0] as Page;
  if (pages.includes(path)) return path;
  const hash = url.hash.slice(1).split('?')[0] as Page;
  return pages.includes(hash) ? hash : 'home';
}
export function moduleFromUrl(href: string): number | null {
  if (pageFromUrl(href) !== 'learning') return null;
  const value = new URL(href).searchParams.get('moduleId');
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
/** Minna lesson number (1–50) from /minna?bai=N. */
export function minnaLessonFromUrl(href: string): number | null {
  if (pageFromUrl(href) !== 'minna') return null;
  const value = new URL(href).searchParams.get('bai') || '';
  if (!/^[1-9]\d?$/.test(value)) return null;
  const lesson = Number(value);
  return lesson <= 50 ? lesson : null;
}
/** Mock test id from a shared link, /tests?de=N. */
export function testFromUrl(href: string): number | null {
  if (pageFromUrl(href) !== 'tests') return null;
  const value = new URL(href).searchParams.get('de') || '';
  if (!/^[1-9]\d{0,9}$/.test(value)) return null;
  return Number(value);
}
/** Which Minna book the lesson list shows: /minna?quyen=2 is Shokyu II. */
export function minnaBookFromUrl(href: string): 1 | 2 {
  return new URL(href).searchParams.get('quyen') === '2' ? 2 : 1;
}
export function navigateUrl(target: string, replace = false) {
  const next = new URL(target, currentUrl());
  if (next.href === currentUrl()) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', next.href);
  window.dispatchEvent(new Event(navigationEvent));
}
export function openStudyModule(id: number) {
  navigateUrl(`/learning?moduleId=${id}`);
}
