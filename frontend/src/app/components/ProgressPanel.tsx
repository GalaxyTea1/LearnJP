import { useAuth } from './auth/AuthProvider';
import { useCourseCatalog } from '../services/useCourseCatalog';
import { openLevels, summarizeCourse } from '../services/courseSummary';
import type { ReviewStats } from '../services/api';
import { navigateUrl } from '../services/navigation';

// What a signed-in learner has done so far: lessons finished per level, and the words and kanji
// in their review deck with how many are learned for good. Shown on the review page.
function Bar({ value, total }: { value: number; total: number }) {
  const percent = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <span
      className="h-1.5 w-full rounded-full bg-muted overflow-hidden flex"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <span className="h-full bg-accent rounded-full" style={{ width: `${percent}%` }} />
    </span>
  );
}

export function ProgressPanel({ stats }: { stats: ReviewStats | null }) {
  const { user, checking } = useAuth();
  const catalog = useCourseCatalog(user?.id, checking);
  const courses = openLevels(catalog.modules).map(level => ({ level, ...summarizeCourse(catalog.modules, level) }));
  if (catalog.loading || !courses.length) return null;

  const deck = [
    ['Từ vựng', stats?.byType?.VOCAB, courses.reduce((n, c) => n + c.vocabulary, 0)],
    ['Hán tự', stats?.byType?.KANJI, courses.reduce((n, c) => n + c.kanji, 0)],
  ] as const;

  return (
    <section
      className="mt-10 border border-border bg-card p-5 md:p-6 rounded-lg flex flex-col gap-5"
      aria-label="Tiến độ của bạn"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">Tiến độ của bạn</h2>
        <button
          onClick={() => navigateUrl('/learning')}
          className="shrink-0 whitespace-nowrap text-sm text-accent hover:underline"
        >
          Xem lộ trình
        </button>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-muted-foreground">Bài học đã xong</h3>
        {courses.map(c => (
          <div key={c.level} className="flex flex-col gap-1.5">
            <span className="flex justify-between text-sm">
              <span className="font-semibold">{c.level}</span>
              <span className="text-muted-foreground">
                {c.completed}/{c.count} bài
              </span>
            </span>
            <Bar value={c.completed} total={c.count} />
          </div>
        ))}
      </div>
      {stats?.byType && (
        <div className="flex flex-col sm:flex-row gap-4">
          {deck.map(([label, counts, total]) => (
            <div key={label} className="flex-1 flex flex-col gap-1.5">
              <h3 className="text-sm font-semibold text-muted-foreground">{label}</h3>
              <p className="text-sm">
                <span className="text-2xl font-semibold">{counts?.mastered ?? 0}</span> đã thuộc ·{' '}
                {counts?.tracked ?? 0} đang ôn
                <span className="text-muted-foreground"> / {total} trong khóa</span>
              </p>
              <Bar value={counts?.mastered ?? 0} total={total} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
