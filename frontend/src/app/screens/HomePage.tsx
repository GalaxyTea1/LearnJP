import { lazy, Suspense, useEffect, useState } from 'react';
import { ReminderCard } from '../components/ReminderCard';
import { InstallCard } from '../components/InstallCard';
import { saveReminderState } from '../services/reminderState';
import { navigateUrl, openStudyModule } from '../services/navigation';
import { ArrowRight, BookMarked, ClipboardCheck, Flame, Gamepad2, Languages, Layers, Mic, PenTool } from 'lucide-react';
import { reviewApi } from '../services/api';
import type { Page } from '../data/basicData';
import { useAuth } from '../components/auth/AuthProvider';
import { openLevels, summarizeCourse } from '../services/courseSummary';
import { useCourseCatalog } from '../services/useCourseCatalog';
import { translationEnabled } from '../services/features';

// Loaded after the page: it brings the Han-Viet table and the reference helpers.
const ReferenceSearch = lazy(() => import('../components/ReferenceSearch').then(m => ({ default: m.ReferenceSearch })));

export default function HomePage({ setPage }: { setPage: (p: Page) => void }) {
  const { user, checking } = useAuth();
  const catalog = useCourseCatalog(user?.id, checking);
  const levels = openLevels(catalog.modules);
  const courses = levels.map(level => ({ level, ...summarizeCourse(catalog.modules, level) }));
  // Continue the lesson in progress; otherwise the first unstarted lesson in level order.
  const current = courses.find(c => c.modules.some(m => m.status === 'IN_PROGRESS')) ?? courses.find(c => c.next);
  const next = current?.next;
  // Guests continue too: their progress is kept in this browser.
  const continuing = next?.status === 'IN_PROGRESS';
  const total = courses.reduce((n, c) => n + c.count, 0);
  const start = () => {
    if (next) openStudyModule(next.id);
    else setPage('learning');
  };
  const firstLevel = levels[0];
  // What the daily reminder will name: the lesson in progress, or none.
  const ready = !catalog.loading && !catalog.error && !catalog.progressLoading && !catalog.progressError;
  const lessonKey = continuing && next && current ? `${next.id}:${next.progressPercent}` : '';
  useEffect(() => {
    if (!ready) return;
    void saveReminderState({
      lesson:
        continuing && next && current
          ? {
              label: `${current.level} Bài ${next.unitNumber}: ${next.title}`,
              url: `/learning?moduleId=${next.id}`,
              percent: next.progressPercent,
            }
          : null,
    });
  }, [ready, lessonKey]);
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-14 flex flex-col gap-12 md:gap-16">
      <section className="flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-14">
        <div className="flex-1 min-w-0">
          {/* Fixed text, drawn as soon as the page is: text that changed when the lessons arrive would
              make the browser count the page as drawn only then. The lesson counts are in the list below. */}
          <h1 className="text-[2rem] leading-[1.15] sm:text-5xl sm:leading-[1.1] font-bold max-w-[20ch]">
            Học tiếng Nhật từ chữ cái đầu tiên đến JLPT N1
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mt-5 max-w-[56ch]">
            Các bài học xếp theo thứ tự từ N5 đến N1. Mỗi bài khoảng 30–45 phút: học từ, Hán tự, ngữ pháp, nghe hội
            thoại rồi làm bài kiểm tra ngắn. Đạt 70% là bài được đóng dấu hoàn thành.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-7">
            <button onClick={start} className="btn-accent px-6 text-base">
              {continuing ? 'Học tiếp' : next && next.unitNumber === 1 ? 'Bắt đầu bài 1' : 'Bắt đầu học'}{' '}
              <ArrowRight size={18} />
            </button>
            <button onClick={() => setPage('learning')} className="btn-outline px-6 text-base">
              Xem tất cả bài học
            </button>
          </div>
          {!user && (
            <p className="mt-4 text-sm text-muted-foreground">
              {continuing
                ? 'Tiến độ của bạn đang lưu trên trình duyệt này. Đăng nhập để giữ nó trên mọi thiết bị.'
                : 'Miễn phí, học ngay không cần tài khoản. Đăng nhập khi muốn lưu tiến độ.'}
            </p>
          )}
        </div>

        <div className="flex-1 min-w-0 lg:max-w-[440px]" aria-live="polite">
          <div className="relative rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-[0_24px_48px_-32px_rgba(26,34,48,0.45)] overflow-hidden">
            {catalog.loading ? (
              <p>Đang tải khóa học…</p>
            ) : catalog.error ? (
              <div>
                <p>Không tải được khóa học. Hãy kiểm tra kết nối mạng.</p>
                <button onClick={catalog.retry} className="mt-4 text-accent font-semibold link-underline">
                  Thử lại
                </button>
              </div>
            ) : catalog.progressLoading ? (
              <p>Đang tải tiến độ…</p>
            ) : catalog.progressError ? (
              <div role="status">
                <p>Không tải được tiến độ của bạn.</p>
                <button onClick={catalog.retryProgress} className="mt-4 text-accent font-semibold link-underline">
                  Thử lại
                </button>
              </div>
            ) : next && current ? (
              <>
                <div className="flex items-center gap-2 text-sm">
                  <span className="rounded-full bg-accent-soft text-accent font-semibold px-2.5 py-0.5">
                    {current.level}
                  </span>
                  <span className="text-muted-foreground">
                    Bài {next.unitNumber} / {current.count}
                  </span>
                </div>
                {next.titleJp && (
                  <p lang="ja" className="jp-display jp-nowrap text-3xl sm:text-4xl mt-5 text-foreground">
                    {next.titleJp.split(/[・、]/)[0]}
                  </p>
                )}
                <h2 className="text-xl font-bold mt-3">{next.title}</h2>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-muted-foreground">
                  <span>{next._count.vocabulary} từ vựng</span>
                  <span>{next._count.kanji} Hán tự</span>
                  <span>{next._count.grammarPatterns} mẫu ngữ pháp</span>
                </div>
                {continuing && (
                  <div className="mt-5">
                    <div className="flex justify-between text-sm">
                      <span>Đã học</span>
                      <span className="font-semibold">{next.progressPercent}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted mt-2 overflow-hidden">
                      <div className="h-full bg-accent rounded-full" style={{ width: `${next.progressPercent}%` }} />
                    </div>
                  </div>
                )}
                <button onClick={start} className="btn-solid w-full mt-6 px-5">
                  {continuing ? 'Học tiếp bài này' : 'Vào bài học'} <ArrowRight size={16} />
                </button>
                {user && current.count > 0 && <StampStrip done={current.completed} total={current.count} />}
                {!user && firstLevel && !continuing && (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Đã biết Hiragana, Katakana?{' '}
                    <button onClick={() => setPage('learning')} className="link-underline text-accent font-medium">
                      Chọn cấp độ khác
                    </button>
                  </p>
                )}
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold">{total ? 'Bạn đã học hết các bài hiện có' : 'Bài học sắp ra mắt'}</h2>
                {total > 0 && (
                  <div className="flex flex-wrap gap-4 mt-5">
                    <button onClick={() => setPage('tests')} className="btn-accent px-5">
                      Làm đề thi thử
                    </button>
                    <button onClick={() => setPage('review')} className="btn-outline px-5">
                      Ôn tập
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {user && <DailyReviewCard userId={user.id} />}
      {/* Only learners who have started: a first visit is not the moment to ask. */}
      {(continuing || courses.some(c => c.completed > 0)) && (
        <ReminderCard
          invite={{
            title: 'Học đều mỗi ngày dễ hơn khi có người nhắc',
            text: 'Chọn một giờ, LearnJP gửi một thông báo mỗi ngày để bạn ôn thẻ hoặc học tiếp bài đang dở. Không cần tài khoản.',
          }}
        />
      )}

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold">Tra cứu nhanh</h2>
          <p className="text-muted-foreground mt-2 max-w-[60ch]">
            Gõ một từ, chữ Hán, âm Hán Việt hay nghĩa tiếng Việt để xem từ vựng, Kanji và mẫu ngữ pháp N5–N1.
          </p>
        </div>
        <Suspense fallback={<div className="min-h-12 border border-border bg-card rounded-xl" />}>
          <ReferenceSearch />
        </Suspense>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Một bài học gồm những gì</h2>
        <p className="text-muted-foreground mt-2 max-w-[60ch]">
          Đi theo thứ tự dưới đây. Nút “Tiếp theo” ở cuối màn hình luôn đưa bạn sang phần kế tiếp.
        </p>
        <ol className="flex flex-col md:flex-row mt-6 rounded-2xl border border-border bg-card overflow-hidden">
          {lessonSteps.map(([title, text], index) => (
            <li
              key={title}
              className="flex-1 min-w-0 flex md:flex-col gap-4 md:gap-3 p-5 border-b md:border-b-0 md:border-r last:border-0 border-border"
            >
              {index === lessonSteps.length - 1 ? (
                <span className="hanko h-10 w-10 shrink-0 text-lg" lang="ja">
                  済
                </span>
              ) : (
                <span className="h-10 w-10 shrink-0 rounded-full bg-accent-soft text-accent font-bold flex items-center justify-center">
                  {index + 1}
                </span>
              )}
              <div className="min-w-0">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">Các cấp độ</h2>
          <button onClick={() => setPage('learning')} className="text-sm text-accent font-semibold link-underline">
            Xem lộ trình
          </button>
        </div>
        {catalog.loading ? (
          <p className="mt-4 text-muted-foreground">Đang tải…</p>
        ) : catalog.error ? (
          <p className="mt-4 text-muted-foreground">
            Không tải được.{' '}
            <button onClick={catalog.retry} className="link-underline text-accent font-semibold">
              Thử lại
            </button>
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
            {courses.map(c => (
              <button
                key={c.level}
                onClick={() => setPage('learning')}
                className="card-hover flex-1 sm:basis-[calc(50%-0.75rem)] lg:basis-0 min-w-0 text-left border border-border p-5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-3xl font-bold tracking-tight">{c.level}</p>
                  <p className="text-sm text-muted-foreground">{c.count} bài</p>
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  {c.vocabulary.toLocaleString('vi-VN')} từ, {c.kanji.toLocaleString('vi-VN')} Hán tự, {c.grammar} mẫu
                  ngữ pháp
                </p>
                {user && !catalog.progressLoading && !catalog.progressError && c.count > 0 && (
                  <StampStrip done={c.completed} total={c.count} />
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-bold">Công cụ đi kèm</h2>
        <div className="flex flex-wrap gap-3 mt-5">
          {(
            [
              ['shadowing', Mic, 'Shadowing', 'Nghe từng câu hội thoại, nói theo, ghi âm để so sánh'],
              ['tro-choi', Gamepad2, 'Trò chơi', 'Leo núi Phú Sĩ, thách đấu bạn bè, bảng xếp hạng tuần'],
              ['tests', ClipboardCheck, 'Thi thử', 'Đề bốn phần như JLPT, bấm giờ, có giải thích'],
              ['minna', BookMarked, 'Minna no Nihongo', '25 bài sơ cấp: từ vựng, ngữ pháp, hội thoại, nghe'],
              ['writing', PenTool, 'Luyện viết', 'Hiragana, Katakana theo thứ tự nét'],
              ['translate', Languages, 'Dịch văn bản', 'Tham khảo nghĩa của câu'],
            ] as const
          )
            .filter(([page]) => page !== 'translate' || translationEnabled)
            .map(([page, Icon, title, description]) => (
              <button
                key={page}
                onClick={() => setPage(page)}
                className="card-hover flex-1 basis-full sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-0.75rem)] min-w-0 text-left border border-border p-5 flex gap-4 items-start"
              >
                <span className="h-10 w-10 shrink-0 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-muted-foreground mt-1">{description}</span>
                </span>
              </button>
            ))}
        </div>
      </section>
      {/* Last on the page: the browser's install offer arrives after load, and a card higher up
          would push the page down when it appears. */}
      <InstallCard />
    </div>
  );
}

const lessonSteps = [
  ['Từ vựng và Hán tự', 'Nghe phát âm, xem ví dụ, lật thẻ để tự kiểm tra.'],
  ['Ngữ pháp', 'Mỗi mẫu câu có giải thích tiếng Việt và câu ví dụ.'],
  ['Hội thoại và luyện tập', 'Nghe đoạn hội thoại, sắp xếp câu, đọc hiểu.'],
  ['Bài kiểm tra', 'Đạt từ 70% là bài được đóng dấu hoàn thành.'],
] as const;

// One small seal per finished lesson, up to 12; the rest are empty circles.
function StampStrip({ done, total }: { done: number; total: number }) {
  const shown = Math.min(total, 12);
  return (
    <div className="mt-5">
      <p className="text-sm">
        Đã hoàn thành <strong>{done}</strong>/{total} bài
      </p>
      <div className="flex flex-wrap gap-1.5 mt-2" aria-hidden="true">
        {Array.from({ length: shown }, (_, i) =>
          i < done ? (
            <span key={i} className="hanko h-5 w-5 text-[10px] border">
              済
            </span>
          ) : (
            <span key={i} className="h-5 w-5 rounded-full border border-dashed border-foreground/25" />
          ),
        )}
        {total > shown && <span className="text-xs text-muted-foreground self-center">+{total - shown}</span>}
      </div>
    </div>
  );
}

function DailyReviewCard({ userId }: { userId: number }) {
  const [state, setState] = useState<{ due: number; tracked: number; streak: number } | null>(null);
  useEffect(() => {
    let alive = true;
    setState(null);
    Promise.all([reviewApi.stats(), reviewApi.learner()])
      .then(([stats, learner]) => {
        if (!alive) return;
        setState({ due: stats.data.dueCount, tracked: stats.data.totalTracked, streak: learner.data.currentStreak });
        void saveReminderState({ deck: stats.data.totalTracked, streak: learner.data.currentStreak });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);
  if (!state) return null;
  const title = state.due
    ? `${state.due} thẻ đang chờ bạn ôn`
    : state.tracked
      ? 'Hôm nay bạn đã ôn xong'
      : 'Bắt đầu ôn từ vựng và Hán tự đã học';
  return (
    <section className="rounded-2xl border border-border bg-card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
      <span className="h-12 w-12 shrink-0 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
        <Layers size={24} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">Ôn tập hôm nay</p>
        <h2 className="text-lg font-semibold mt-1">{title}</h2>
        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
          <Flame size={14} className={state.streak ? 'text-seal' : ''} />
          {state.streak ? `Chuỗi ${state.streak} ngày học liên tiếp` : 'Ôn mỗi ngày để bắt đầu chuỗi ngày học'}
        </p>
      </div>
      <button onClick={() => navigateUrl('/review')} className={`${state.due ? 'btn-accent' : 'btn-outline'} px-5`}>
        {state.due ? 'Ôn ngay' : 'Mở ôn tập'} <ArrowRight size={16} />
      </button>
    </section>
  );
}
