// The Play Store app (android/, a Trusted Web Activity) opens the site with this referrer.
// It is only set on the first load, so remember it for reloads in the same session.
const APP_REFERRER = 'android-app://dev.learnjp.app';
const KEY = 'learnjp-android-app';

function detectAndroidApp() {
  if (typeof document === 'undefined') return false;
  const fromApp = document.referrer.startsWith(APP_REFERRER);
  try {
    if (fromApp) sessionStorage.setItem(KEY, '1');
    return fromApp || sessionStorage.getItem(KEY) === '1';
  } catch {
    return fromApp;
  }
}

export const isAndroidApp = detectAndroidApp();
