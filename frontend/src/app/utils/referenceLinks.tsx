import { navigateUrl } from '../services/navigation';

// Paths and text helpers shared by the reference pages, the word pages and the search box. Kept apart
// from ReferencePage so the home page's search does not load the whole reference page (stroke
// animation and handwriting included) before it can draw.
export type ReferenceKind = 'grammar' | 'kanji';

export const referencePath = (kind: ReferenceKind, item: { id: number; name: string }) =>
  kind === 'grammar' ? `/ngu-phap?mau=${item.id}` : `/kanji?chu=${encodeURIComponent(item.name)}`;
export const wordPath = (word: string) => `/tu-vung?tu=${encodeURIComponent(word)}`;
// Stored meanings are sometimes "english / tiếng Việt" (a slash between Vietnamese alternatives stays);
// kanji meanings may start with the Han-Viet reading.
export const vietnamese = (text: string) => {
  const i = text.indexOf(' / ');
  return i !== -1 && /^[\x20-\x7e]+$/.test(text.slice(0, i)) && /[a-z]/i.test(text.slice(0, i))
    ? text.slice(i + 3)
    : text;
};
export const kanjiMeaning = (text: string) => vietnamese(text.replace(/^[^—]*—\s*/, ''));

/** An in-app link: a real href for new tabs and crawlers, client navigation on a plain click. */
export function Link({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        navigateUrl(href);
      }}
    >
      {children}
    </a>
  );
}
