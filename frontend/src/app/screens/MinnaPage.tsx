import { ArrowRight, BookOpen, Headphones, MessageSquare, PenTool, Theater } from 'lucide-react';
import { minnaBookOf, minnaBooks, minnaLessons, type MinnaBook } from '../data/minna';
import { minnaBookFromUrl, minnaLessonFromUrl, navigateUrl, useBrowserUrl } from '../services/navigation';
import { MinnaLessonView } from './minna/MinnaLessonView';
import { lessonProgress, useMinnaProgress } from './minna/progress';

const openLesson = (n: number) => {
  navigateUrl(`/minna?bai=${n}`);
  window.scrollTo({ top: 0, behavior: 'auto' });
};
const listPath = (book: MinnaBook) => (book === 2 ? '/minna?quyen=2' : '/minna');

export default function MinnaPage() {
  const href = useBrowserUrl();
  const lesson = minnaLessonFromUrl(href);
  if (lesson)
    return <MinnaLessonView n={lesson} onBack={() => navigateUrl(listPath(minnaBookOf(lesson)))} onOpen={openLesson} />;
  return <MinnaLessonList book={minnaBookFromUrl(href)} />;
}

const features = [
  [BookOpen, 'Từ vựng', 'Danh sách, thẻ lật, nghe phát âm'],
  [Theater, 'Đóng vai', 'Che lời một nhân vật, tự nói rồi so'],
  [Headphones, 'Nghe', 'Nghe trước, trả lời, rồi mới xem lời'],
  [PenTool, 'Bài tập', 'Chấm ngay, đạt 70% được đóng dấu'],
] as const;

function MinnaLessonList({ book }: { book: MinnaBook }) {
  const { progress } = useMinnaProgress();
  const info = minnaBooks[book];
  const lessons = minnaLessons.filter(m => m.n >= info.first && m.n <= info.last);
  const count = lessons.length;
  const stamped = lessons.filter(m => lessonProgress(progress, m.n).stamped).length;
  const resume =
    progress.last && minnaBookOf(progress.last) === book && !lessonProgress(progress, progress.last).stamped
      ? progress.last
      : (lessons.find(m => !lessonProgress(progress, m.n).stamped)?.n ?? info.first);
  const started = lessons.some(m => progress.lessons[m.n]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-10 mb-16 lg:mb-0">
      <section className="flex flex-col lg:flex-row gap-8 lg:items-end">
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="Chọn quyển"
            className="self-start flex gap-1 rounded-xl border border-border bg-card p-1"
          >
            {([1, 2] as const).map(option => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={book === option}
                onClick={() => navigateUrl(listPath(option))}
                className={`min-h-10 px-4 rounded-lg text-sm font-medium ${book === option ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {minnaBooks[option].label} · {minnaBooks[option].level}
              </button>
            ))}
          </div>
          <p className="text-sm font-semibold text-accent">Theo giáo trình Minna no Nihongo</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {book === 1 ? (
              <>
                Sơ cấp I: <span className="whitespace-nowrap">bài 1–25</span>,{' '}
                <span className="text-accent">từ số 0 đến N5</span>
              </>
            ) : (
              <>
                Sơ cấp II: <span className="whitespace-nowrap">bài 26–50</span>,{' '}
                <span className="text-accent">từ N5 lên N4</span>
              </>
            )}
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Mỗi bài dạy đúng phần ngữ pháp của bài cùng số trong sách. Bạn có thể học song song với sách: đọc bài trong
            sách, rồi vào đây luyện thêm từ vựng, hội thoại mới, bài nghe và bài tập có chấm điểm.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openLesson(resume)}
              className="min-h-12 px-6 rounded-xl bg-accent text-accent-foreground font-semibold flex items-center gap-2"
            >
              {started ? `Học tiếp bài ${resume}` : `Bắt đầu bài ${info.first}`} <ArrowRight size={18} />
            </button>
            <span className="text-sm text-muted-foreground">
              Đã đóng dấu <strong className="text-foreground">{stamped}</strong>/{count} bài
            </span>
          </div>
          <div className="h-2 max-w-md rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-seal transition-all" style={{ width: `${(stamped / count) * 100}%` }} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 lg:w-[26rem]">
          {features.map(([Icon, title, text]) => (
            <div
              key={title}
              className="flex-1 basis-[calc(50%-0.375rem)] min-w-0 rounded-2xl border border-border bg-card p-4"
            >
              <Icon size={18} className="text-accent" />
              <p className="font-semibold text-sm mt-2">{title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <MessageSquare size={20} className="text-accent" /> Danh sách bài học
        </h2>
        <ol className="flex flex-wrap gap-3">
          {lessons.map(meta => {
            const state = lessonProgress(progress, meta.n);
            const parts = state.sections.length;
            return (
              <li key={meta.n} className="w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)] min-w-0">
                <button
                  type="button"
                  onClick={() => openLesson(meta.n)}
                  className="card-hover w-full h-full text-left border border-border rounded-2xl p-4 flex gap-4 items-start"
                >
                  {state.stamped ? (
                    <span className="hanko h-12 w-12 shrink-0 text-lg" lang="ja" aria-label="Đã hoàn thành">
                      済
                    </span>
                  ) : (
                    <span className="h-12 w-12 shrink-0 rounded-full border-2 border-dashed border-border flex items-center justify-center text-lg font-bold text-muted-foreground">
                      {meta.n}
                    </span>
                  )}
                  <span className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">
                      Bài {meta.n} · tương ứng bài {meta.n} trong sách
                    </span>
                    <span className="font-semibold leading-snug">{meta.title}</span>
                    <span lang="ja" className="text-sm text-muted-foreground" style={{ fontFamily: 'var(--font-jp)' }}>
                      {meta.titleJp}
                    </span>
                    <span className="flex flex-wrap gap-1 mt-1">
                      {meta.focus.slice(0, 3).map(point => (
                        <span
                          key={point}
                          lang="ja"
                          className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                        >
                          {point}
                        </span>
                      ))}
                    </span>
                    {parts > 0 && !state.stamped && (
                      <span className="text-xs text-accent mt-1">
                        Đã xong {parts}/5 phần{state.best ? ` · bài tập ${state.best}%` : ''}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground flex flex-col gap-2">
        <p>
          Nội dung do LearnJP tự biên soạn theo phạm vi ngữ pháp từng bài của giáo trình Minna no Nihongo Sơ cấp I và
          II. Hội thoại, bài nghe và bài tập là bản viết riêng, không sao chép từ sách. LearnJP không liên kết với nhà
          xuất bản 3A Corporation. Tiến độ được lưu trên trình duyệt này.
        </p>
      </section>
    </div>
  );
}
