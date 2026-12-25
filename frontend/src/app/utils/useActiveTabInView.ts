import { useEffect, useRef } from 'react';

/**
 * For a tab strip that scrolls sideways: keeps the chosen tab in the middle of the strip, so opening a
 * lesson at a late tab, or moving on with the "next" button, never leaves the chosen tab out of sight.
 * Only the strip scrolls; the page stays where it is.
 */
export function useActiveTabInView<T extends HTMLElement>(...active: unknown[]) {
  const strip = useRef<T>(null);
  useEffect(() => {
    const box = strip.current;
    const tab = box?.querySelector<HTMLElement>('[aria-current], [aria-selected="true"]');
    if (!box || !tab) return;
    const offset = tab.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    box.scrollTo({ left: offset - (box.clientWidth - tab.offsetWidth) / 2 });
  }, active);
  return strip;
}
