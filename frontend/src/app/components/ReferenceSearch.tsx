import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { contentApi } from '../services/api';
import { navigateUrl } from '../services/navigation';
import { JLPT_LEVELS } from '../services/courseSummary';
import { hanVietOf } from '../utils/hanViet';
import { Link, kanjiMeaning, referencePath, vietnamese, wordPath } from '../screens/ReferencePage';

// One box for words, kanji and grammar. The lists are the edge-cached reference indexes, loaded on the
// first keystroke and searched in the browser: a search costs no database read.
interface Entry {
  id: number;
  name: string;
  reading?: string;
  meaning: string;
  level?: string;
}
type Kind = 'word' | 'kanji' | 'grammar';
interface Hit {
  kind: Kind;
  entry: Entry;
  level: string;
  score: number;
}

type Index = { kind: Kind; level?: string; items: Entry[] };
let indexes: Promise<Index[]> | undefined;
const loadIndexes = (): Promise<Index[]> =>
  (indexes ??= Promise.all<Index>([
    contentApi.getReference('kanji').then(r => ({ kind: 'kanji' as const, items: r.data as Entry[] })),
    contentApi.getReference('grammar').then(r => ({ kind: 'grammar' as const, items: r.data as Entry[] })),
    ...JLPT_LEVELS.map(level =>
      contentApi.getVocabList(level).then(r => ({ kind: 'word' as const, level, items: r.data as Entry[] })),
    ),
  ]).catch(error => {
    indexes = undefined;
    throw error;
  }));

/** Lower case without Vietnamese tone marks, so "hoc" finds "học" and "dong" finds "đông". */
export const fold = (text: string) =>
  text.toLocaleLowerCase('vi').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim();

/** 3 exact, 2 starts with, 1 contains, 0 no match; the best of the fields. */
export function matchScore(query: string, fields: (string | undefined)[]) {
  let best = 0;
  const latin = /[a-z]/.test(query);
  for (const field of fields) {
    if (!field) continue;
    for (const part of fold(field).split(/\s*[/,;、]\s*/)) {
      if (part === query) return 3;
      if (part.startsWith(query)) best = Math.max(best, 2);
      // Latin text matches from the start of a word ("hoc" finds "đại học", not "khóc"); Japanese anywhere.
      else if (latin ? (' ' + part).includes(' ' + query) : part.includes(query)) best = Math.max(best, 1);
    }
  }
  return best;
}

const PER_KIND = 5;
const LABEL: Record<Kind, string> = { word: 'Từ vựng', kanji: 'Kanji', grammar: 'Ngữ pháp' };

export function ReferenceSearch({ autoFocus = false }: { autoFocus?: boolean }) {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<Awaited<ReturnType<typeof loadIndexes>> | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const input = useRef<HTMLInputElement>(null);
  const load = () => {
    if (data || state === 'loading') return;
    setState('loading');
    loadIndexes().then(
      result => {
        setData(result);
        setState('idle');
      },
      () => setState('error'),
    );
  };
  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);

  const q = fold(query);
  const groups = useMemo(() => {
    if (!data || !q) return [];
    const hits: Record<Kind, Hit[]> = { word: [], kanji: [], grammar: [] };
    const seen = new Set<string>();
    for (const { kind, level, items } of data)
      for (const entry of items) {
        const fields =
          kind === 'kanji'
            ? [entry.name, hanVietOf(entry.name), kanjiMeaning(entry.meaning)]
            : kind === 'word'
              ? [entry.name, entry.reading, vietnamese(entry.meaning), entry.meaning]
              : [entry.name, entry.meaning];
        const score = matchScore(q, fields);
        if (!score || seen.has(kind + entry.name)) continue;
        seen.add(kind + entry.name);
        hits[kind].push({ kind, entry, level: level ?? entry.level ?? '', score });
      }
    // Best match first, then the easier level, then the shorter entry.
    const rank = (a: Hit, b: Hit) =>
      b.score - a.score ||
      JLPT_LEVELS.indexOf(a.level as never) - JLPT_LEVELS.indexOf(b.level as never) ||
      a.entry.name.length - b.entry.name.length;
    return (['word', 'kanji', 'grammar'] as const)
      .map(kind => ({ kind, total: hits[kind].length, hits: hits[kind].sort(rank).slice(0, PER_KIND) }))
      .filter(g => g.total);
  }, [data, q]);
  const first = groups[0]?.hits[0];
  const hrefOf = (hit: Hit) => (hit.kind === 'word' ? wordPath(hit.entry.name) : referencePath(hit.kind, hit.entry));

  return (
    <div className="flex flex-col gap-3" role="search">
      <form
        onSubmit={event => {
          event.preventDefault();
          if (first) navigateUrl(hrefOf(first));
        }}
        className="flex items-center gap-2 border border-border bg-card rounded-xl px-4 focus-within:border-foreground/50"
      >
        {state === 'loading' ? (
          <Loader2 size={18} className="animate-spin text-muted-foreground shrink-0" />
        ) : (
          <Search size={18} className="text-muted-foreground shrink-0" />
        )}
        <input
          ref={input}
          type="search"
          value={query}
          onFocus={load}
          onChange={event => {
            setQuery(event.target.value);
            load();
          }}
          placeholder="Tra từ, chữ Hán, âm Hán Việt, mẫu ngữ pháp hoặc nghĩa tiếng Việt…"
          aria-label="Tra cứu từ vựng, Kanji và ngữ pháp"
          className="flex-1 min-w-0 min-h-12 bg-transparent outline-none text-base"
          maxLength={50}
        />
      </form>
      {state === 'error' && (
        <p className="text-sm text-destructive" role="alert">
          Không tải được dữ liệu tra cứu.{' '}
          <button onClick={load} className="link-underline font-semibold">
            Thử lại
          </button>
        </p>
      )}
      {q && data && (
        <div className="flex flex-col md:flex-row gap-4" aria-live="polite">
          {groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">Không thấy kết quả cho “{query.trim()}”.</p>
          ) : (
            groups.map(group => (
              <section key={group.kind} className="flex-1 min-w-0 flex flex-col gap-1">
                <h3 className="text-xs font-semibold text-muted-foreground px-1">
                  {LABEL[group.kind]} · {group.total}
                </h3>
                <ul className="flex flex-col border border-border rounded-lg bg-card overflow-hidden">
                  {group.hits.map(hit => (
                    <li key={hit.kind + hit.entry.id} className="border-b border-border last:border-b-0">
                      <Link href={hrefOf(hit)} className="flex items-baseline gap-3 px-3 min-h-12 py-2 hover:bg-muted">
                        <span lang="ja" className="font-medium shrink-0">
                          {hit.entry.name}
                        </span>
                        <span className="flex-1 min-w-0 text-sm text-muted-foreground truncate">
                          {hit.kind === 'word' && hit.entry.reading && hit.entry.reading !== hit.entry.name && (
                            <span lang="ja">{hit.entry.reading} · </span>
                          )}
                          {hit.kind === 'kanji'
                            ? `${hanVietOf(hit.entry.name)} — ${kanjiMeaning(hit.entry.meaning)}`
                            : vietnamese(hit.entry.meaning)}
                        </span>
                        <span className="text-xs text-muted-foreground shrink-0">{hit.level}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
