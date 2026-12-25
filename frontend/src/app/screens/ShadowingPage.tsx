import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Headphones, Loader2, Mic } from 'lucide-react';
import { ApiError, contentApi, type Dialogue } from '../services/api';
import { useBrowserUrl } from '../services/navigation';
import { JLPT_LEVELS } from '../services/courseSummary';
import { Link } from '../utils/referenceLinks';
import { ShadowingPlayer } from '../shadowing/ShadowingPlayer';
import { practised } from '../shadowing/practice';

// /shadowing: listen to a lesson dialogue line by line and say each line back. /shadowing is N5,
// /shadowing?cap=N4 another level, /shadowing?bai=7 one dialogue. Titles match backend/cloudflare/seo.ts.
const ROOT = '/shadowing';
const levelPath = (level: string) => (level === 'N5' ? ROOT : `${ROOT}?cap=${level}`);

const lists: Record<string, Promise<Dialogue[]>> = {};
function loadList(level: string) {
  lists[level] ??= contentApi
    .getDialogues(level)
    .then(res => res.data)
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

function Message({ title, text }: { title: string; text: string }) {
  useEffect(() => {
    document.title = `${title} — LearnJP`;
  }, [title]);
  return (
    <section className="max-w-4xl mx-auto px-6 py-12 flex flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-muted-foreground">{text}</p>
      <Link href={ROOT} className="btn-outline px-5">
        Xem các bài shadowing
      </Link>
    </section>
  );
}

export default function ShadowingPage() {
  const url = new URL(useBrowserUrl());
  const raw = url.searchParams.get('bai');
  const level = url.searchParams.get('cap') ?? 'N5';
  if (raw !== null) {
    const id = /^[1-9]\d{0,9}$/.test(raw) ? Number(raw) : null;
    if (id === null)
      return <Message title="Không tìm thấy bài hội thoại" text="Đường dẫn này không trỏ tới bài nào." />;
    return <DialogueView key={id} id={id} />;
  }
  if (!(JLPT_LEVELS as readonly string[]).includes(level))
    return <Message title="Không tìm thấy trang" text="Cấp độ này không có." />;
  return <ListView key={level} level={level} />;
}

function Intro() {
  return (
    <div className="flex flex-col gap-3 text-sm text-muted-foreground">
      <p>
        Shadowing là nghe một câu rồi nói lại theo đúng nhịp, trọng âm và ngữ điệu của người đọc, hoặc nói đuổi theo
        ngay khi nghe. Luyện đều mỗi ngày giúp nghe nhanh hơn và nói tự nhiên hơn.
      </p>
      <ul className="flex flex-col gap-1.5">
        <li className="flex gap-2">
          <Headphones size={16} className="shrink-0 mt-0.5 text-accent" /> Lần đầu nhìn chữ và cách đọc, những lần sau
          ẩn dần chữ đi cho tới khi chỉ còn nghe.
        </li>
        <li className="flex gap-2">
          <Mic size={16} className="shrink-0 mt-0.5 text-accent" /> Ghi âm giọng mình rồi bấm «So sánh» để nghe giọng
          mẫu và giọng bạn liền nhau.
        </li>
      </ul>
    </div>
  );
}

function ListView({ level }: { level: string }) {
  const [items, setItems] = useState<Dialogue[] | null>(null);
  const [failed, setFailed] = useState(false);
  const done = useMemo(() => practised(), []);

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
    if (items)
      document.title = `Luyện shadowing tiếng Nhật ${level}: ${items.length} bài hội thoại có âm thanh từng câu — LearnJP`;
  }, [items, level]);

  const units = items ? [...new Set(items.map(d => d.unitNumber))] : [];
  return (
    <section className="max-w-4xl mx-auto px-6 py-10 flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold">Luyện shadowing tiếng Nhật {level}</h1>
        <Intro />
      </header>
      <div className="flex flex-wrap gap-2" role="navigation" aria-label="Chọn cấp độ">
        {JLPT_LEVELS.map(l => (
          <Link
            key={l}
            href={levelPath(l)}
            className={`px-4 min-h-11 rounded-full border text-sm font-semibold flex items-center ${
              l === level
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-card hover:border-foreground'
            }`}
          >
            {l}
          </Link>
        ))}
      </div>
      {failed ? (
        <p className="text-sm text-rose-700" role="alert">
          Không tải được danh sách bài. Hãy kiểm tra kết nối rồi tải lại trang.
        </p>
      ) : !items ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Cấp này chưa có bài hội thoại có âm thanh.</p>
      ) : (
        units.map(unit => {
          const group = items.filter(d => d.unitNumber === unit);
          return (
            <section key={unit} className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted-foreground">
                {level} Bài {unit}: {group[0].lessonTitle}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {group.map(d => (
                  <li key={d.id} className="flex-1 basis-full sm:basis-[calc(50%-0.25rem)] min-w-0">
                    <Link
                      href={`${ROOT}?bai=${d.id}`}
                      className="ref-card h-full border border-border rounded-xl px-4 py-3 flex items-start justify-between gap-3"
                    >
                      <span className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-medium">{d.title}</span>
                        <span lang="ja" className="text-sm text-muted-foreground truncate">
                          {d.lines[0]?.japanese}
                        </span>
                      </span>
                      <span className="shrink-0 flex items-center gap-1.5 text-xs text-muted-foreground">
                        {done.has(d.id) && <CheckCircle2 size={14} className="text-accent" aria-label="Đã luyện" />}
                        {d.lines.length} câu
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </section>
  );
}

function DialogueView({ id }: { id: number }) {
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [next, setNext] = useState<Dialogue | null>(null);
  const [state, setState] = useState<'loading' | 'missing' | 'failed' | 'ready'>('loading');

  useEffect(() => {
    let active = true;
    contentApi.getDialogue(id).then(
      res => {
        if (!active) return;
        setDialogue(res.data);
        setState('ready');
        // The next dialogue of the level, for the link at the end; optional.
        loadList(res.data.level).then(
          list => active && setNext(list[list.findIndex(d => d.id === id) + 1] ?? null),
          () => undefined,
        );
      },
      error => active && setState(error instanceof ApiError && error.status === 404 ? 'missing' : 'failed'),
    );
    return () => {
      active = false;
    };
  }, [id]);
  useEffect(() => {
    if (dialogue) document.title = `Shadowing ${dialogue.level}: ${dialogue.title} — hội thoại có âm thanh | LearnJP`;
  }, [dialogue]);

  if (state === 'missing')
    return <Message title="Không tìm thấy bài hội thoại" text="Bài này không có hoặc chưa có âm thanh từng câu." />;
  if (state === 'failed') return <Message title="Không tải được bài" text="Hãy kiểm tra kết nối rồi tải lại trang." />;
  if (!dialogue) return <Spinner />;
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-5">
      <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <Link href={levelPath(dialogue.level)} className="flex items-center gap-1.5 hover:text-foreground min-h-9">
          <ArrowLeft size={14} /> Shadowing {dialogue.level}
        </Link>
        <span aria-hidden className="hidden sm:inline">
          ·
        </span>
        <Link
          href={`/learning?moduleId=${dialogue.moduleId}`}
          className="hover:text-foreground min-h-9 flex items-center"
        >
          {dialogue.level} Bài {dialogue.unitNumber}: {dialogue.lessonTitle}
        </Link>
      </nav>
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold">{dialogue.title}</h1>
        {dialogue.context && <p className="text-muted-foreground">{dialogue.context}</p>}
      </header>
      <ShadowingPlayer dialogue={dialogue} next={next} />
    </section>
  );
}
