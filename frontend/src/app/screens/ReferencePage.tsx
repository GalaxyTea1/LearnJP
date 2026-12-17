import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Loader2, Search } from 'lucide-react';
import { contentApi } from '../services/api';
import { navigateUrl, openStudyModule, useBrowserUrl } from '../services/navigation';
import { JLPT_LEVELS } from '../services/courseSummary';
import { hanVietOf } from '../utils/hanViet';
import StrokeAnimation, { useKanjiStrokes } from '../components/ui/StrokeAnimation';
import TracePractice from '../components/ui/TracePractice';
import { ReferenceSearch } from '../components/ReferenceSearch';
import { AddToReview } from '../components/AddToReview';
import { LinkedJapanese, useLinkIndex } from '../components/LinkedJapanese';

// Grammar patterns and kanji, each with a page of its own: /ngu-phap?mau=16, /kanji?chu=父.
// The lists come one level at a time: /ngu-phap is N5, /ngu-phap?cap=N4 the next level.
export type ReferenceKind = 'grammar' | 'kanji';
interface Item {
  id: number;
  name: string;
  meaning: string;
  level: string;
  moduleId: number;
  unitNumber: number;
}
interface Detail {
  meaning: string;
  explanation?: string;
  examples?: { id: number; japanese: string; romaji?: string; english: string }[];
  onyomi?: string;
  kunyomi?: string;
  strokeCount?: number;
  radical?: string;
  exampleWords?: { jp: string; en: string }[] | null;
  module?: { title: string } | null;
}

const KIND = {
  grammar: { root: '/ngu-phap', param: 'mau', label: 'Ngữ pháp', title: 'Ngữ pháp tiếng Nhật' },
  kanji: { root: '/kanji', param: 'chu', label: 'Kanji', title: 'Kanji' },
} as const;
const levelPath = (kind: ReferenceKind, level: string) =>
  level === 'N5' ? KIND[kind].root : `${KIND[kind].root}?cap=${level}`;
export const referencePath = (kind: ReferenceKind, item: Pick<Item, 'id' | 'name'>) =>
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

const lists: Partial<Record<ReferenceKind, Promise<Item[]>>> = {};
function loadList(kind: ReferenceKind) {
  lists[kind] ??= contentApi
    .getReference(kind)
    .then(res => res.data as Item[])
    .catch(error => {
      delete lists[kind];
      throw error;
    });
  return lists[kind]!;
}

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

// The three reference lists, one switch away from each other, under one search across all of them.
export function ReferenceTabs({ current }: { current: 'tu-vung' | 'kanji' | 'ngu-phap' }) {
  const tabs = [
    ['tu-vung', '/tu-vung', 'Từ vựng'],
    ['kanji', '/kanji', 'Kanji'],
    ['ngu-phap', '/ngu-phap', 'Ngữ pháp'],
  ] as const;
  return (
    <div className="flex flex-col gap-4">
      <ReferenceSearch />
      <nav className="flex gap-1 border-b border-border" aria-label="Tra cứu">
        {tabs.map(([key, href, label]) => (
          <Link
            key={key}
            href={href}
            className={`min-h-11 px-4 flex items-center text-sm -mb-px border-b-2 ${key === current ? 'border-accent text-foreground font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function ReferencePage({ kind }: { kind: ReferenceKind }) {
  const url = new URL(useBrowserUrl());
  const raw = url.searchParams.get(KIND[kind].param);
  const level = url.searchParams.get('cap') ?? 'N5';
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    loadList(kind).then(
      data => active && setItems(data),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [kind]);

  const entry = useMemo(() => {
    if (!items || raw === null) return undefined;
    return kind === 'grammar' ? items.find(i => String(i.id) === raw) : items.find(i => i.name === raw);
  }, [items, raw, kind]);

  if (failed)
    return (
      <section className="max-w-4xl mx-auto px-6 py-12">
        <p className="text-sm text-rose-700" role="alert">
          Không tải được dữ liệu. Hãy kiểm tra kết nối rồi tải lại trang.
        </p>
      </section>
    );
  if (!items)
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-accent" size={32} />
      </div>
    );
  if (raw !== null)
    return entry ? (
      <ItemView key={entry.id} kind={kind} entry={entry} items={items} />
    ) : kind === 'grammar' && /^[1-9]\d*$/.test(raw) ? (
      <RepeatedGrammar id={Number(raw)} items={items} />
    ) : (
      <NotFound kind={kind} />
    );
  if (!(JLPT_LEVELS as readonly string[]).includes(level)) return <NotFound kind={kind} />;
  return <ListView kind={kind} level={level} items={items} />;
}

function NotFound({ kind }: { kind: ReferenceKind }) {
  return (
    <section className="max-w-4xl mx-auto px-6 py-12 flex flex-col items-start gap-4">
      <h1 className="text-2xl font-semibold">Không tìm thấy trang này</h1>
      <Link href={KIND[kind].root} className="btn-outline px-5 py-3">
        Xem danh sách {KIND[kind].label.toLowerCase()}
      </Link>
    </section>
  );
}

// A pattern repeated in a review lesson: open the page of the lesson that teaches it first.
function RepeatedGrammar({ id, items }: { id: number; items: Item[] }) {
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let active = true;
    contentApi
      .getGrammarById(id)
      .then(res => {
        const first = items.find(i => i.name === String(res.data?.pattern ?? '').trim());
        if (!active) return;
        if (first) navigateUrl(referencePath('grammar', first), true);
        else setMissing(true);
      })
      .catch(() => active && setMissing(true));
    return () => {
      active = false;
    };
  }, [id, items]);
  return missing ? (
    <NotFound kind="grammar" />
  ) : (
    <div className="flex h-[50vh] items-center justify-center">
      <Loader2 className="animate-spin text-accent" size={32} />
    </div>
  );
}

function ListView({ kind, level, items }: { kind: ReferenceKind; level: string; items: Item[] }) {
  const [query, setQuery] = useState('');
  const inLevel = items.filter(i => i.level === level);
  const levels = JLPT_LEVELS.filter(l => items.some(i => i.level === l));
  const q = query.trim().toLocaleLowerCase('vi');
  const shown = q
    ? inLevel.filter(
        i =>
          i.name.toLocaleLowerCase('vi').includes(q) ||
          i.meaning.toLocaleLowerCase('vi').includes(q) ||
          (kind === 'kanji' && hanVietOf(i.name).toLocaleLowerCase('vi').includes(q)),
      )
    : inLevel;
  const units = [...new Set(shown.map(i => i.unitNumber))];
  const title = `${KIND[kind].title} ${level}`;
  useEffect(() => {
    document.title =
      kind === 'grammar'
        ? `${title}: ${inLevel.length} mẫu câu có giải thích và ví dụ — LearnJP`
        : `${title}: ${inLevel.length} chữ Hán với âm Hán Việt, cách đọc, ví dụ — LearnJP`;
  }, [title, inLevel.length, kind]);

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 flex flex-col gap-6">
      <ReferenceTabs current={kind === 'grammar' ? 'ngu-phap' : 'kanji'} />
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-medium">{title}</h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
          {kind === 'grammar'
            ? `${inLevel.length} mẫu ngữ pháp ${level} theo từng bài, mỗi mẫu có giải thích bằng tiếng Việt và câu ví dụ.`
            : `${inLevel.length} chữ Kanji ${level} theo từng bài, kèm âm Hán Việt, cách đọc và từ ví dụ.`}
        </p>
      </header>
      <div className="flex flex-wrap gap-2" aria-label="Chọn cấp độ">
        {levels.map(l => (
          <Link
            key={l}
            href={levelPath(kind, l)}
            className={`min-h-11 px-5 border text-sm font-semibold flex items-center ${l === level ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            {l}
          </Link>
        ))}
      </div>
      <label className="flex items-center gap-2 border border-border px-3 min-h-11 max-w-md">
        <Search size={16} className="text-muted-foreground" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={`Lọc danh sách ${level}…`}
          className="flex-1 bg-transparent outline-none text-sm py-2"
          aria-label={`Lọc danh sách ${level}`}
        />
      </label>
      {!shown.length && <p className="text-sm text-muted-foreground">Không có kết quả phù hợp.</p>}
      {units.map(unit => {
        const group = shown.filter(i => i.unitNumber === unit);
        return (
          <section key={unit} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              {level} Bài {unit}
            </h2>
            <ul className={`flex flex-wrap gap-2 ${kind === 'kanji' ? '' : 'flex-col'}`}>
              {group.map(i => (
                <li key={i.id}>
                  {kind === 'kanji' ? (
                    <Link
                      href={referencePath(kind, i)}
                      className="w-24 h-24 border border-border flex flex-col items-center justify-center gap-1 hover:border-foreground/40"
                    >
                      <span lang="ja" className="text-3xl">
                        {i.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{hanVietOf(i.name)}</span>
                    </Link>
                  ) : (
                    <Link
                      href={referencePath(kind, i)}
                      className="border border-border px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 hover:border-foreground/40"
                    >
                      <span lang="ja" className="font-medium">
                        {i.name}
                      </span>
                      <span className="text-sm text-muted-foreground">{vietnamese(i.meaning)}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

function ItemView({ kind, entry, items }: { kind: ReferenceKind; entry: Item; items: Item[] }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [failed, setFailed] = useState(false);
  const [words, setWords] = useState<[string, string | null, string, string][]>([]);
  const [wordsDone, setWordsDone] = useState(kind !== 'kanji');
  const siblings = items.filter(i => i.level === entry.level);
  const strokes = useKanjiStrokes(kind === 'kanji' ? entry.name : '');
  const ready = (!!detail || failed) && wordsDone && (kind !== 'kanji' || strokes !== null);
  const links = useLinkIndex(kind === 'grammar' && detail?.examples?.length ? entry.level : undefined);
  const sameLesson = items.filter(i => i.moduleId === entry.moduleId && i !== entry).slice(0, 20);
  const at = siblings.indexOf(entry);
  const [prev, next] = [siblings[at - 1], siblings[at + 1]];
  const hanViet = kind === 'kanji' ? hanVietOf(entry.name) : '';
  const meaning = kind === 'kanji' ? kanjiMeaning(entry.meaning) : vietnamese(entry.meaning);
  // Kanji read with the same Hán Việt sound: a help to Vietnamese learners, and the same list the
  // server page has.
  const sameSound = hanViet ? items.filter(i => i !== entry && hanVietOf(i.name) === hanViet).slice(0, 12) : [];

  useEffect(() => {
    let active = true;
    (kind === 'grammar' ? contentApi.getGrammarById(entry.id) : contentApi.getKanjiById(entry.id)).then(
      res => active && setDetail(res.data as Detail),
      () => active && setFailed(true),
    );
    setWords([]);
    setWordsDone(kind !== 'kanji');
    if (kind === 'kanji')
      contentApi.getKanjiWords(entry.name).then(
        res => {
          if (!active) return;
          setWords(res.data ?? []);
          setWordsDone(true);
        },
        () => active && setWordsDone(true),
      );
    document.title =
      kind === 'grammar'
        ? `Ngữ pháp ${entry.name} (${entry.level}): ${meaning} — cách dùng, ví dụ | LearnJP`
        : `Kanji ${entry.name}${hanViet ? ` (${hanViet})` : ''}: ${meaning} — cách đọc, ví dụ | LearnJP`;
    return () => {
      active = false;
    };
  }, [kind, entry.id]);

  return (
    <article className="max-w-3xl mx-auto px-6 py-10 flex flex-col gap-6">
      <Link href={levelPath(kind, entry.level)} className="text-sm text-muted-foreground hover:text-foreground">
        ← {KIND[kind].label} {entry.level}
      </Link>
      <header className="flex flex-col gap-2">
        {kind === 'kanji' ? (
          <div className="flex items-center gap-6">
            <span lang="ja" className="jp-display text-7xl">
              {entry.name}
            </span>
            <div className="flex flex-col gap-1">
              {hanViet && <span className="text-sm font-semibold tracking-wide text-accent">{hanViet}</span>}
              <h1 className="text-2xl font-medium">{meaning}</h1>
            </div>
          </div>
        ) : (
          <>
            <h1 lang="ja" className="text-3xl font-semibold jp-nowrap">
              {entry.name}
            </h1>
            <p className="text-lg">{meaning}</p>
          </>
        )}
        <p className="text-xs text-muted-foreground">
          JLPT {entry.level} · Bài {entry.unitNumber}
        </p>
      </header>
      {kind === 'kanji' && <AddToReview itemType="KANJI" itemId={entry.id} />}

      {failed ? (
        <p className="text-sm text-rose-700" role="alert">
          Không tải được chi tiết. Hãy thử tải lại trang.
        </p>
      ) : !detail ? (
        <Loader2 className="animate-spin text-accent" />
      ) : kind === 'grammar' ? (
        <>
          {detail.explanation && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Cách dùng</h2>
              <p className="leading-relaxed">{detail.explanation}</p>
            </section>
          )}
          {!!detail.examples?.length && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Ví dụ</h2>
              <ul className="flex flex-col gap-3">
                {detail.examples.map(e => (
                  <li key={e.id} className="border-l-2 border-accent/40 pl-4 flex flex-col">
                    <span lang="ja" className="text-lg">
                      <LinkedJapanese text={e.japanese} index={links} />
                    </span>
                    {e.romaji && <span className="text-xs text-muted-foreground">{e.romaji}</span>}
                    <span className="text-sm">{vietnamese(e.english)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <>
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            {(
              [
                ['Âm On', detail.onyomi],
                ['Âm Kun', detail.kunyomi],
                ['Số nét', detail.strokeCount],
                ['Bộ', detail.radical],
              ] as const
            )
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd lang="ja" className="text-lg">
                    {value}
                  </dd>
                </div>
              ))}
          </dl>
          {/* Same size as the two sections below while the stroke data loads, so nothing under them jumps. */}
          {kind === 'kanji' && strokes === null && (
            <>
              <section aria-hidden="true" className="flex flex-col gap-2">
                <span className="h-5 w-32 rounded bg-muted" />
                <span className="h-[262px] w-[240px] max-w-full rounded border border-border bg-muted/40" />
              </section>
              <section aria-hidden="true" className="flex flex-col gap-2">
                <span className="h-5 w-20 rounded bg-muted" />
                <span className="h-[256px] w-full rounded border border-border bg-muted/40" />
              </section>
            </>
          )}
          {!!strokes?.length && (
            <section className="flex flex-col items-start gap-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Thứ tự nét ({strokes.length} nét)</h2>
              <StrokeAnimation key={entry.name} char={entry.name} strokes={strokes.length} paths={strokes} autoPlay />
            </section>
          )}
          {!!strokes?.length && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Tập viết</h2>
              <TracePractice char={entry.name} strokes={strokes} />
            </section>
          )}
          {!!detail.exampleWords?.length && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Từ ví dụ</h2>
              <ul className="flex flex-col gap-2">
                {detail.exampleWords.map(w => (
                  <li key={w.jp}>
                    <span lang="ja">{w.jp}</span> — {w.en}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {!!words.length && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Từ vựng có chữ {entry.name}</h2>
          <ul className="flex flex-col gap-2">
            {words.map(([word, reading, wordMeaning, wordLevel]) => (
              <li key={word}>
                <Link href={wordPath(word)} className="flex flex-wrap items-baseline gap-x-2 hover:text-accent">
                  <span lang="ja" className="font-medium">
                    {word}
                  </span>
                  {reading && reading !== word && (
                    <span lang="ja" className="text-sm text-muted-foreground">
                      {reading}
                    </span>
                  )}
                  <span className="text-sm">{vietnamese(wordMeaning)}</span>
                  <span className="text-xs text-muted-foreground">{wordLevel}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ready &&
        (
          [
            [kind === 'grammar' ? 'Mẫu khác trong bài' : 'Kanji khác trong bài', sameLesson],
            [`Kanji cùng âm Hán Việt ${hanViet}`, sameSound],
          ] as const
        ).map(
          ([heading, list]) =>
            !!list.length && (
              <section key={heading} className="flex flex-col gap-2">
                <h2 className="text-sm font-semibold text-muted-foreground">{heading}</h2>
                <ul className="flex flex-col gap-2">
                  {list.map(i => (
                    <li key={i.id}>
                      <Link
                        href={referencePath(kind, i)}
                        className="flex flex-wrap items-baseline gap-x-3 hover:text-accent"
                      >
                        <span lang="ja" className="font-medium">
                          {i.name}
                        </span>
                        {kind === 'kanji' && <span className="text-xs text-muted-foreground">{hanVietOf(i.name)}</span>}
                        <span className="text-sm text-muted-foreground">
                          {kind === 'kanji' ? kanjiMeaning(i.meaning) : vietnamese(i.meaning)}
                        </span>
                        {kind === 'kanji' && i.level !== entry.level && (
                          <span className="text-xs text-muted-foreground">{i.level}</span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ),
        )}

      {/* Shown once everything above has loaded: appearing at the end moves nothing, while showing it
          first would push it down as the details, strokes and word list arrive. */}
      {ready && (
        <>
          <div className="border border-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm">
              Học {kind === 'grammar' ? 'mẫu này' : 'chữ này'} trong{' '}
              <strong>
                {entry.level} Bài {entry.unitNumber}
                {detail?.module?.title ? `: ${detail.module.title}` : ''}
              </strong>
              , kèm từ vựng, hội thoại và bài kiểm tra.
            </p>
            <button
              onClick={() => openStudyModule(entry.moduleId)}
              className="btn-solid min-h-11 px-5 text-sm shrink-0"
            >
              <BookOpen size={15} /> Vào bài học
            </button>
          </div>

          <nav className="flex justify-between gap-3 text-sm" aria-label={`${KIND[kind].label} khác`}>
            {prev ? (
              <Link href={referencePath(kind, prev)} className="flex items-center gap-2 hover:text-accent">
                <ArrowLeft size={15} /> <span lang="ja">{prev.name}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={referencePath(kind, next)} className="flex items-center gap-2 hover:text-accent">
                <span lang="ja">{next.name}</span> <ArrowRight size={15} />
              </Link>
            )}
          </nav>
        </>
      )}
    </article>
  );
}
