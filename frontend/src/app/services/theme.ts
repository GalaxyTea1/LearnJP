import { useEffect, useState } from 'react';

// Light or dark. With no choice saved the page follows the device; public/theme.js applies it before paint.
const KEY = 'learnjp_theme';
type Theme = 'light' | 'dark';

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)');
const saved = (): Theme | null => {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
};

function apply(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#12161d' : '#f4f4ef');
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => saved() ?? (systemDark().matches ? 'dark' : 'light'));

  useEffect(() => apply(theme), [theme]);

  // Follow the device while the reader has not picked a theme.
  useEffect(() => {
    const media = systemDark();
    const follow = () => {
      if (!saved()) setTheme(media.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    try {
      // Picking what the device already uses goes back to following the device.
      if (next === (systemDark().matches ? 'dark' : 'light')) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
    setTheme(next);
  };
  return { theme, toggle };
}
