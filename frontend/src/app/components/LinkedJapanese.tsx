import { useEffect, useState } from 'react';
import { contentApi } from '../services/api';
import { linkSegments } from '../utils/linkText';
import { Link, referencePath, wordPath } from '../screens/ReferencePage';

// Example sentences whose words and kanji open their own pages. The word lists are the edge-cached
// reference indexes: the page's level plus N5 and N4, where most everyday words are.
type Index = { words: Set<string>; kanji: Set<string> };
const indexes = new Map<string, Promise<Index>>();
function loadIndex(level: string) {
  const levels = [...new Set([level, 'N5', 'N4'])];
  const key = levels.join(',');
  if (!indexes.has(key))
    indexes.set(
      key,
      Promise.all([contentApi.getReference('kanji'), ...levels.map(l => contentApi.getVocabList(l))]).then(
        ([kanji, ...vocab]) => ({
          kanji: new Set((kanji.data as { name: string }[]).map(k => k.name)),
          words: new Set(vocab.flatMap(v => (v.data as { name: string }[]).map(w => w.name))),
        }),
        error => {
          indexes.delete(key);
          throw error;
        },
      ),
    );
  return indexes.get(key)!;
}

export function useLinkIndex(level: string | undefined) {
  const [index, setIndex] = useState<Index | null>(null);
  useEffect(() => {
    if (!level) return;
    let active = true;
    loadIndex(level).then(
      value => active && setIndex(value),
      () => {},
    );
    return () => {
      active = false;
    };
  }, [level]);
  return index;
}

/** The sentence as text until the index arrives, then with its links. `self` is not linked. */
export function LinkedJapanese({ text, index, self }: { text: string; index: Index | null; self?: string }) {
  if (!index) return <>{text}</>;
  return (
    <>
      {linkSegments(text, index.words, index.kanji, self).map((s, i) =>
        s.word || s.kanji ? (
          <Link
            key={i}
            href={s.word ? wordPath(s.text) : referencePath('kanji', { id: 0, name: s.text })}
            className="underline decoration-dotted decoration-foreground/30 underline-offset-4 hover:text-accent hover:decoration-accent"
          >
            {s.text}
          </Link>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}
