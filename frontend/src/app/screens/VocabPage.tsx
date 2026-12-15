import { useEffect, useState } from 'react';
import { AddToReview } from '../components/AddToReview';
import { LinkedJapanese, useLinkIndex } from '../components/LinkedJapanese';
import { ArrowLeft, ArrowRight, BookOpen, Loader2, Search } from 'lucide-react';
import { ApiError, contentApi } from '../services/api';
import { openStudyModule, useBrowserUrl } from '../services/navigation';
import { JLPT_LEVELS } from '../services/courseSummary';
import { hanVietOf } from '../utils/hanViet';
import { Link, ReferenceTabs, kanjiMeaning, referencePath, vietnamese, wordPath } from './ReferencePage';

// Every word of the course, with a page of its own: /tu-vung?tu=勉強. The lists come one level at a
// time: /tu-vung is N5, /tu-vung?cap=N4 the next level.
interface Item {
  id: number;
  name: string;
  reading: string | null;
  meaning: string;
  moduleId: number;
  unitNumber: number;
}
interface Sense {
  id: number;
  reading: string | null;
  romaji: string;
  meaning: string;
  type: string;
  exampleJp: string | null;
  exampleEn: string | null;
  level: string;
  moduleId: number;
  unitNumber: number;
  moduleTitle: string;
}
interface Word {
  word: string;
  senses: Sense[];
  kanji: { name: string; meaning: string }[];
  lesson: string[];
}

const ROOT = '/tu-vung';
const levelPath = (level: string) => (level === 'N5' ? ROOT : `${ROOT}?cap=${level}`);
const WORD_TYPES: Record<string, string> = {
  NOUN: 'Danh từ',
  VERB: 'Động từ',
  ADJECTIVE: 'Tính từ',
  ADVERB: 'Trạng từ',
  PARTICLE: 'Trợ từ',
  PRONOUN: 'Đại từ',
  PHRASE: 'Cụm từ',
  EXPRESSION: 'Cách nói',
};

const lists: Record<string, Promise<Item[]>> = {};
function loadList(level: string) {
  lists[level] ??= contentApi
    .getVocabList(level)
    .then(res => res.data as Item[])
    .catch(error => {
      delete lists[level];
      throw error;
    });
  return lists[level];
}

function Spinner() {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <Loader2 className="animate-spin text-accent" size={32} />
    </div>
  );
}

function Failed() {
  return (
    <section className="max-w-4xl mx-auto px-6 py-12">
      <p className="text-sm text-rose-700" role="alert">
        Không tải được dữ liệu. Hãy kiểm tra kết nối rồi tải lại trang.
      </p>
    </section>
  );
}

function NotFound() {
  useEffect(() => {
    document.title = 'Không tìm thấy từ này — LearnJP';
  }, []);
  return (
    <section className="max-w-4xl mx-auto px-6 py-12 flex flex-col items-start gap-4">
      <h1 className="text-2xl font-semibold">Không tìm thấy từ này</h1>
      <p className="text-sm text-muted-foreground">Từ này chưa có trong các bài học của LearnJP.</p>
      <div className="flex flex-wrap gap-3">
        <Link href={ROOT} className="btn-outline px-5 py-3">
          Xem danh sách từ vựng
        </Link>
        <Link href="/dictionary" className="btn-outline px-5 py-3">
          Tra từ điển
        </Link>
      </div>
    </section>
  );
}

export default function VocabPage() {
  const url = new URL(useBrowserUrl());
  const word = url.searchParams.get('tu');
  const level = url.searchParams.get('cap') ?? 'N5';
  if (word !== null) return <WordView key={word} text={word.trim()} />;
  if (!(JLPT_LEVELS as readonly string[]).includes(level)) return <NotFound />;
  return <ListView key={level} level={level} />;
}

function ListView({ level }: { level: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    loadList(level).then(
      data => active && setItems(data),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [level]);
  useEffect(() => {
    if (items) document.title = `Từ vựng tiếng Nhật ${level}: ${items.length} từ có cách đọc, nghĩa và ví dụ — LearnJP`;
  }, [items, level]);

  if (failed) return <Failed />;
  if (!items) return <Spinner />;
  const q = query.trim().toLocaleLowerCase('vi');
  const shown = q
    ? items.filter(
        i =>
          i.name.includes(q) ||
          (i.reading ?? '').includes(q) ||
          i.meaning.toLocaleLowerCase('vi').includes(q) ||
          hanVietOf(i.name).toLocaleLowerCase('vi').includes(q),
      )
    : items;
  const units = [...new Set(shown.map(i => i.unitNumber))];

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 flex flex-col gap-6">
      <ReferenceTabs current="tu-vung" />
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-medium">Từ vựng tiếng Nhật {level}</h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
          {items.length} từ vựng {level} theo từng bài. Mỗi từ có cách đọc, âm Hán Việt, nghĩa tiếng Việt và câu ví dụ.
        </p>
      </header>
      <div className="flex flex-wrap gap-2" aria-label="Chọn cấp độ">
        {JLPT_LEVELS.map(l => (
          <Link
            key={l}
            href={levelPath(l)}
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
      {units.map(unit => (
        <section key={unit} className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {level} Bài {unit}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {shown
              .filter(i => i.unitNumber === unit)
              .map(i => (
                <li key={i.id} className="flex-[1_1_15rem] max-w-full">
                  <Link
                    href={wordPath(i.name.trim())}
                    className="h-full border border-border px-4 py-3 flex flex-col gap-0.5 hover:border-foreground/40"
                  >
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span lang="ja" className="text-lg font-medium">
                        {i.name}
                      </span>
                      {i.reading && i.reading !== i.name && (
                        <span lang="ja" className="text-xs text-muted-foreground">
                          {i.reading}
                        </span>
                      )}
                    </span>
                    <span className="text-sm text-muted-foreground">{vietnamese(i.meaning)}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

function WordView({ text }: { text: string }) {
  const [entry, setEntry] = useState<Word | null>(null);
  const [state, setState] = useState<'loading' | 'missing' | 'failed' | 'ready'>('loading');

  useEffect(() => {
    let active = true;
    if (!text || text.length > 40) {
      setState('missing');
      return;
    }
    contentApi.getWord(text).then(
      res => {
        if (!active) return;
        setEntry(res.data as Word);
        setState('ready');
      },
      error => active && setState(error instanceof ApiError && error.status === 404 ? 'missing' : 'failed'),
    );
    return () => {
      active = false;
    };
  }, [text]);

  const first = entry?.senses[0];
  const links = useLinkIndex(entry?.senses.some(x => x.exampleJp) ? first?.level : undefined);
  const reading = first?.reading && first.reading !== text ? first.reading : '';
  const meaning = first ? vietnamese(first.meaning) : '';
  useEffect(() => {
    if (first)
      document.title = `${text}${reading ? ` (${reading})` : ''} nghĩa là gì? ${meaning} — cách đọc, ví dụ | LearnJP`;
  }, [first, text, reading, meaning]);

  if (state === 'missing') return <NotFound />;
  if (state === 'failed') return <Failed />;
  if (!entry || !first) return <Spinner />;
  const hanViet = hanVietOf(text);
  const examples = entry.senses.filter(s => s.exampleJp);
  const at = entry.lesson.indexOf(text);
  const [prev, next] = [entry.lesson[at - 1], entry.lesson[at + 1]];
  const others = entry.lesson.filter(w => w !== text);

  return (
    <article className="max-w-3xl mx-auto px-6 py-10 flex flex-col gap-6">
      <Link href={levelPath(first.level)} className="text-sm text-muted-foreground hover:text-foreground">
        ← Từ vựng {first.level}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 lang="ja" className="jp-display text-5xl">
          {text}
        </h1>
        <p className="flex flex-wrap items-baseline gap-x-3 text-muted-foreground">
          {reading && (
            <span lang="ja" className="text-lg text-foreground">
              {reading}
            </span>
          )}
          <span>{first.romaji}</span>
          {hanViet && <span className="text-sm font-semibold tracking-wide text-accent">{hanViet}</span>}
        </p>
        <p className="text-xl">{meaning}</p>
        <p className="text-xs text-muted-foreground">
          JLPT {first.level} · Bài {first.unitNumber}
          {WORD_TYPES[first.type] ? ` · ${WORD_TYPES[first.type]}` : ''}
        </p>
      </header>
      <AddToReview itemType="VOCAB" itemId={first.id} />

      {entry.senses.length > 1 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Các nghĩa</h2>
          <ul className="flex flex-col gap-2">
            {entry.senses.map(s => (
              <li key={s.id} className="flex flex-wrap items-baseline gap-x-3">
                {s.reading && s.reading !== text && <span lang="ja">{s.reading}</span>}
                <span>{vietnamese(s.meaning)}</span>
                <span className="text-xs text-muted-foreground">
                  {s.level} Bài {s.unitNumber}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!examples.length && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Ví dụ</h2>
          <ul className="flex flex-col gap-3">
            {examples.map(s => (
              <li key={s.id} className="border-l-2 border-accent/40 pl-4 flex flex-col">
                <span lang="ja" className="text-lg">
                  <LinkedJapanese text={s.exampleJp!} index={links} self={text} />
                </span>
                {s.exampleEn && <span className="text-sm">{vietnamese(s.exampleEn)}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!entry.kanji.length && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Chữ Hán trong từ</h2>
          <ul className="flex flex-wrap gap-2">
            {entry.kanji.map(k => (
              <li key={k.name}>
                <Link
                  href={referencePath('kanji', { id: 0, name: k.name })}
                  className="min-w-24 border border-border px-4 py-3 flex items-center gap-3 hover:border-foreground/40"
                >
                  <span lang="ja" className="text-3xl">
                    {k.name}
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xs font-semibold tracking-wide text-accent">{hanVietOf(k.name)}</span>
                    <span className="text-sm">{kanjiMeaning(k.meaning)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="border border-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm">
          Học từ này trong{' '}
          <strong>
            {first.level} Bài {first.unitNumber}: {first.moduleTitle}
          </strong>
          , kèm ngữ pháp, hội thoại và bài kiểm tra.
        </p>
        <button onClick={() => openStudyModule(first.moduleId)} className="btn-solid min-h-11 px-5 text-sm shrink-0">
          <BookOpen size={15} /> Vào bài học
        </button>
      </div>

      {!!others.length && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Từ khác trong bài</h2>
          <ul className="flex flex-wrap gap-2">
            {others.map(w => (
              <li key={w}>
                <Link
                  href={wordPath(w)}
                  className="min-h-11 px-3 border border-border flex items-center hover:border-foreground/40"
                >
                  <span lang="ja">{w}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="flex justify-between gap-3 text-sm" aria-label="Từ khác">
        {prev ? (
          <Link href={wordPath(prev)} className="flex items-center gap-2 hover:text-accent">
            <ArrowLeft size={15} /> <span lang="ja">{prev}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={wordPath(next)} className="flex items-center gap-2 hover:text-accent">
            <span lang="ja">{next}</span> <ArrowRight size={15} />
          </Link>
        )}
      </nav>
    </article>
  );
}
