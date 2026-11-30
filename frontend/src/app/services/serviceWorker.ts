import { SESSION_CHANGED } from './api';

// Production only. Cached lessons include user progress, so clear them on session change.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Registration can fail (e.g. blocked storage); the site still works online.
    });
  });
  window.addEventListener(SESSION_CHANGED, () => {
    navigator.serviceWorker.controller?.postMessage({ type: 'clear-user-data' });
  });
}
