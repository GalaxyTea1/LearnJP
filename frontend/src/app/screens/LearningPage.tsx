import { useBrowserUrl, moduleFromUrl, navigateUrl, openStudyModule } from '../services/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Flag,
  Headphones,
  Layers3,
  Play,
  Target,
} from 'lucide-react';
import { roadmapPlans, weeklyRhythm, type JLPTLevel } from '../data/roadmapPlan';
import { ModuleStudyViewer } from './study/ModuleStudyViewer';
import { GuestNotice, useAuth } from '../components/auth/AuthProvider';

import { nextModuleAfter, openLevels, summarizeCourse } from '../services/courseSummary';
import { useCourseCatalog } from '../services/useCourseCatalog';
import { testsApi } from '../services/api';
import { useActiveTabInView } from '../utils/useActiveTabInView';

type View = 'overview' | 'curriculum' | 'schedule' | 'assessment';

// Lessons come first: that is what a learner opens this page for.
const views: { id: View; label: string; icon: typeof Target }[] = [
  { id: 'curriculum', label: 'Bài học', icon: Layers3 },
  { id: 'overview', label: 'Mục tiêu', icon: Target },
  { id: 'schedule', label: 'Hướng dẫn', icon: CalendarDays },
  { id: 'assessment', label: 'Tự đánh giá', icon: BarChart3 },
];

export default function LearningPage() {
  const { user, checking } = useAuth();
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>('N5');
  const [view, setView] = useState<View>('curriculum');
  const tabStrip = useActiveTabInView<HTMLDivElement>(view);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const activeStudyModuleId = moduleFromUrl(useBrowserUrl());

  const catalog = useCourseCatalog(user?.id, checking, activeStudyModuleId);
  const course = summarizeCourse(catalog.modules, selectedLevel);
  const open = openLevels(catalog.modules);

  const plan = useMemo(() => roadmapPlans.find(item => item.level === selectedLevel)!, [selectedLevel]);
  const selectLevel = (level: JLPTLevel) => {
    setSelectedLevel(level);
    setView('curriculum');
  };

  // If a module study view is open, render the study viewer
  if (activeStudyModuleId !== null) {
    return (
      <ModuleStudyViewer
        key={activeStudyModuleId}
        moduleId={activeStudyModuleId}
        onBack={() => navigateUrl('/learning')}
        next={nextModuleAfter(catalog.modules, activeStudyModuleId)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 md:pt-12 pb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          {open.length ? `Lộ trình ${open[0]} đến ${open[open.length - 1]}` : 'Học theo từng cấp độ'}
        </h1>
        <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed max-w-[62ch]">
          Học lần lượt từng bài. Mỗi bài xong được đóng một con dấu. Đã có nền tảng? Chọn cấp độ phù hợp ngay bên dưới.
        </p>
      </header>

      <section className="sticky top-14 z-30 bg-background/95 backdrop-blur-sm border-y border-border">
        <div
          className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex gap-1.5 sm:gap-2"
          role="group"
          aria-label="Chọn cấp độ"
        >
          {roadmapPlans.map(item => {
            const active = item.level === selectedLevel;
            const available = open.includes(item.level);
            return (
              <button
                key={item.level}
                onClick={() => selectLevel(item.level)}
                aria-pressed={active}
                className={`flex-1 min-w-0 flex items-center justify-center sm:justify-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${active ? 'border-transparent text-white' : 'border-border bg-card hover:border-foreground/30'}`}
                style={active ? { backgroundColor: item.color } : undefined}
              >
                <span className="text-base font-bold">{item.level}</span>
                <span className="hidden sm:block min-w-0">
                  <span className={`hidden xl:block text-xs font-semibold truncate ${active ? '' : 'text-foreground'}`}>
                    {item.label}
                  </span>
                  <span className={`block text-[11px] truncate ${active ? 'text-white' : 'text-muted-foreground'}`}>
                    {catalog.loading || catalog.error ? ' ' : available ? 'Đã mở' : 'Sắp ra mắt'}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-10">
        <div className="mb-6">
          <GuestNotice />
        </div>
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:block lg:w-60 shrink-0">
            <div className="lg:sticky lg:top-36">
              <div className="border-l-4 pl-4" style={{ borderColor: plan.color }}>
                <h2 className="text-3xl font-bold">{plan.level}</h2>
                <p className="text-sm font-medium mt-1">{plan.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{plan.japaneseLabel}</p>
              </div>
              <div className="mt-6 border-y border-border divide-y divide-border">
                <SideStat label="Thời lượng gợi ý" value={`${plan.durationWeeks} tuần`} />
                <SideStat label="Cường độ" value={plan.hoursPerWeek} />
                {course.count > 0 && <SideStat label="Bài học" value={String(course.count)} />}
                <SideStat label="Từ vựng (JLPT)" value={`~${plan.vocabulary.toLocaleString('vi-VN')}`} />
                <SideStat label="Hán tự (JLPT)" value={`~${plan.kanji.toLocaleString('vi-VN')}`} />
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div
              ref={tabStrip}
              className="flex overflow-x-auto scrollbar-none border-b border-border mb-6 -mx-4 px-4 sm:mx-0 sm:px-0"
              role="tablist"
              aria-label="Nội dung lộ trình"
            >
              {views.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    role="tab"
                    aria-selected={view === item.id}
                    className={`h-11 px-3 sm:px-4 inline-flex items-center gap-2 text-sm whitespace-nowrap border-b-2 transition-colors ${view === item.id ? 'border-accent text-foreground font-medium' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                  >
                    <Icon size={15} /> {item.label}
                  </button>
                );
              })}
            </div>

            {view === 'overview' && (
              <Overview
                plan={plan}
                course={course}
                catalog={catalog}
                signedIn={!!user}
                onCurriculum={() => setView('curriculum')}
              />
            )}
            {view === 'curriculum' && (
              <Curriculum catalog={catalog} levelName={selectedLevel} onStartStudy={openStudyModule} />
            )}
            {view === 'schedule' && <Schedule level={selectedLevel} hours={plan.hoursPerWeek} />}
            {view === 'assessment' && <Assessment plan={plan} checked={checked} setChecked={setChecked} />}
          </div>
        </div>
      </main>
    </div>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 basis-1/2 sm:basis-0 min-w-0 px-4 py-4 text-center border-r border-border last:border-r-0">
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-[11px] text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

function SideStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-3 flex justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Overview({
  plan,
  onCurriculum,
  course,
  catalog,
  signedIn,
}: {
  plan: (typeof roadmapPlans)[number];
  onCurriculum: () => void;
  course: ReturnType<typeof summarizeCourse>;
  catalog: ReturnType<typeof useCourseCatalog>;
  signedIn: boolean;
}) {
  return (
    <div className="space-y-8">
      <div className="lg:hidden border-y border-border divide-y divide-border">
        <SideStat label="Thời lượng gợi ý" value={`${plan.durationWeeks} tuần`} />
        <SideStat label="Cường độ" value={plan.hoursPerWeek} />
      </div>
      <section aria-live="polite">
        <h3 className="text-lg font-semibold">Khóa học {plan.level}</h3>
        {catalog.loading ? (
          <p className="mt-4">Đang tải nội dung…</p>
        ) : catalog.error ? (
          <p className="mt-4">
            Không tải được khóa học.{' '}
            <button onClick={catalog.retry} className="text-accent underline underline-offset-4 hover:opacity-70">
              Thử lại
            </button>
          </p>
        ) : (
          <>
            <div className="flex flex-wrap mt-5 border border-border rounded-xl overflow-hidden bg-card">
              <Metric value={String(course.count)} label="bài học" />
              <Metric value={course.vocabulary.toLocaleString('vi-VN')} label="từ vựng" />
              <Metric value={course.kanji.toLocaleString('vi-VN')} label="Hán tự" />
              <Metric value={String(course.grammar)} label="mẫu ngữ pháp" />
            </div>
            {course.count === 0 ? (
              <p className="mt-4">Bài học cho cấp độ này sắp ra mắt.</p>
            ) : catalog.progressLoading ? (
              <p className="mt-4">Đang tải tiến độ…</p>
            ) : catalog.progressError ? (
              <p className="mt-4" role="status">
                Không tải được tiến độ của bạn.{' '}
                <button
                  onClick={catalog.retryProgress}
                  className="text-accent underline underline-offset-4 hover:opacity-70"
                >
                  Thử lại
                </button>
              </p>
            ) : signedIn ? (
              <p className="mt-4">
                Bạn đã hoàn thành {course.completed}/{course.count} bài.
              </p>
            ) : null}
          </>
        )}
        <button onClick={onCurriculum} className="mt-5 text-accent inline-flex items-center gap-2">
          Xem bài học <ArrowRight size={14} />
        </button>
      </section>
      <section>
        <h3 className="text-lg font-semibold">Mục tiêu cấp độ</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Theo số liệu tham khảo phổ biến, người đỗ {plan.level} thường biết khoảng{' '}
          {plan.vocabulary.toLocaleString('vi-VN')} từ và {plan.kanji.toLocaleString('vi-VN')} Hán tự
          {plan.level === 'N5' ? '' : ', tính cả các cấp dưới'}.
          {course.count > 0 &&
            ` Khóa học ${plan.level} dạy ${course.vocabulary.toLocaleString('vi-VN')} từ, ${course.kanji.toLocaleString('vi-VN')} Hán tự và ${course.grammar} mẫu ngữ pháp trọng tâm; phần còn lại bạn tích lũy thêm qua đọc, nghe và luyện đề.`}
        </p>
        <div className="flex flex-col md:flex-row mt-5 border border-border rounded-xl overflow-hidden bg-card">
          {plan.phases.map((phase, index) => (
            <article
              key={phase.title}
              className="flex-1 min-w-0 p-5 border-b md:border-b-0 md:border-r last:border-0 border-border"
            >
              <p className="text-xs text-accent">
                Giai đoạn {index + 1}, {phase.weeks}
              </p>
              <h4 className="font-semibold mt-3">{phase.title}</h4>
              <p className="text-sm text-muted-foreground mt-2">{phase.focus}</p>
              <ul className="mt-4 space-y-2">
                {phase.outcomes.map(item => (
                  <li key={item} className="text-xs flex gap-2">
                    <Check size={13} className="shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section className="border-l-4 border-accent bg-accent-soft/60 rounded-r-xl p-5">
        <p className="text-xs text-muted-foreground">Bài tập tự luyện gợi ý</p>
        <p className="mt-2 text-sm">{plan.capstone}</p>
      </section>
    </div>
  );
}

function Curriculum({
  catalog,
  levelName,
  onStartStudy,
}: {
  catalog: ReturnType<typeof useCourseCatalog>;
  levelName: JLPTLevel;
  onStartStudy: (moduleId: number) => void;
}) {
  const { loading, error, retry } = catalog;
  const course = summarizeCourse(catalog.modules, levelName);
  const realModules = course.modules;
  const nextId = course.next?.id;

  return (
    <section>
      {catalog.progressLoading && (
        <p className="mb-4" role="status">
          Đang tải tiến độ…
        </p>
      )}
      {catalog.progressError && (
        <p className="mb-4" role="status">
          Không tải được tiến độ của bạn.{' '}
          <button onClick={catalog.retryProgress} className="text-accent underline underline-offset-4 hover:opacity-70">
            Thử lại
          </button>
        </p>
      )}
      {loading ? (
        <div className="p-8 text-center text-muted-foreground">
          <p>Đang tải bài học…</p>
        </div>
      ) : error ? (
        <p>
          Không tải được bài học.{' '}
          <button onClick={retry} className="text-accent underline underline-offset-4 hover:opacity-70">
            Thử lại
          </button>
        </p>
      ) : realModules.length > 0 ? (
        <ol className="flex flex-col">
          {realModules.map((module, index) => {
            const done = module.status === 'COMPLETED';
            const locked = module.status === 'LOCKED';
            const inProgress = module.status === 'IN_PROGRESS';
            const isNext = module.id === nextId;
            const last = index === realModules.length - 1;
            const action = inProgress ? 'Học tiếp' : done ? 'Ôn lại' : isNext ? 'Bắt đầu' : 'Mở bài';
            return (
              <li key={module.id} className="flex gap-3 sm:gap-4">
                <div className="flex flex-col items-center shrink-0 w-11">
                  {done ? (
                    <span className="hanko h-11 w-11 text-lg" lang="ja" title="Đã hoàn thành">
                      済
                    </span>
                  ) : (
                    <span
                      className={`h-11 w-11 rounded-full flex items-center justify-center font-bold ${isNext ? 'bg-accent text-accent-foreground ring-4 ring-accent-soft' : locked ? 'bg-muted text-muted-foreground' : 'bg-card border border-border text-foreground'}`}
                    >
                      {module.unitNumber || index + 1}
                    </span>
                  )}
                  {!last && (
                    <span
                      className={`w-0.5 flex-1 min-h-4 my-1 rounded-full ${done ? 'bg-seal/40' : 'bg-border'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <button
                  disabled={locked}
                  onClick={() => onStartStudy(module.id)}
                  className={`group flex-1 min-w-0 mb-3 text-left rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 transition-colors disabled:opacity-50 ${isNext ? 'border-accent/40 bg-card shadow-[0_16px_32px_-24px_rgba(43,76,126,0.8)]' : 'border-border bg-card hover:border-foreground/30'}`}
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs text-muted-foreground">
                      Bài {module.unitNumber || index + 1}
                      {inProgress && (
                        <span className="text-accent font-semibold">, đang học {module.progressPercent}%</span>
                      )}
                      {done && <span className="text-seal font-semibold">, đã hoàn thành</span>}
                    </span>
                    <strong className="block text-base sm:text-lg font-bold mt-0.5">{module.title}</strong>
                    {module.titleJp && (
                      <span lang="ja" className="block text-sm text-muted-foreground mt-0.5 jp-nowrap">
                        {module.titleJp}
                      </span>
                    )}
                    <span className="block text-xs text-muted-foreground mt-2">
                      {module._count?.vocabulary || 0} từ vựng, {module._count?.kanji || 0} Hán tự,{' '}
                      {module._count?.grammarPatterns || 0} mẫu ngữ pháp
                    </span>
                  </span>
                  {!locked && (
                    <span
                      className={`${isNext || inProgress ? 'inline-flex' : 'hidden sm:inline-flex'} self-start sm:self-center shrink-0 items-center gap-1.5 rounded-full px-4 h-10 text-sm font-semibold ${isNext || inProgress ? 'bg-accent text-accent-foreground' : 'text-accent group-hover:bg-accent-soft'}`}
                    >
                      {(isNext || inProgress) && <Play size={13} fill="currentColor" />}
                      {action}
                      {!(isNext || inProgress) && <ChevronRight size={16} />}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="p-8 border border-dashed border-border rounded-2xl bg-card text-center">
          <p className="font-semibold mb-2">Bài học {levelName} sắp ra mắt</p>
          <p className="text-sm text-muted-foreground">Trong lúc chờ, bạn có thể học các cấp độ đã mở.</p>
        </div>
      )}
    </section>
  );
}

function Schedule({ level, hours }: { level: JLPTLevel; hours: string }) {
  const totalMinutes = weeklyRhythm.reduce((sum, day) => sum + day.minutes, 0);
  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
        <div>
          <p className="text-xs text-muted-foreground">Nhịp học khuyến nghị</p>
          <h3 className="text-2xl font-medium mt-1">Một tuần cân bằng cho {level}</h3>
        </div>
        <span className="text-sm font-semibold">Gợi ý: {hours} / tuần</span>
      </div>
      <p className="-mt-4 mb-6 text-sm text-muted-foreground">
        Lịch dưới đây là một tuần mẫu. Tăng hoặc giảm thời lượng mỗi ngày cho khớp với cường độ gợi ý của cấp độ.
      </p>
      <div className="border-y border-border divide-y divide-border">
        {weeklyRhythm.map(day => (
          <div key={day.day} className="flex items-center gap-4 py-4">
            <span className="w-[70px] sm:w-[100px] shrink-0 text-xs font-semibold">{day.day}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm">{day.focus}</p>
              <div className="h-1 bg-muted mt-2 max-w-md">
                <div className="h-full bg-accent" style={{ width: `${Math.min(100, day.minutes / 1.2)}%` }} />
              </div>
            </div>
            <span className="shrink-0 sm:w-[100px] text-xs text-muted-foreground text-right">{day.minutes} phút</span>
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap border border-border">
        <Metric value={`~${Math.round(totalMinutes / 60)} giờ`} label="theo lịch mẫu / tuần" />
        <Metric value="20%" label="thời gian ôn bài cũ" />
        <Metric value="1" label="bài viết hoặc nói / tuần" />
      </div>
    </section>
  );
}

function Assessment({
  plan,
  checked,
  setChecked,
}: {
  plan: (typeof roadmapPlans)[number];
  checked: Record<string, boolean>;
  setChecked: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}) {
  // Levels that have published mock tests; null while loading or if the list is unavailable.
  const [mockLevels, setMockLevels] = useState<string[] | null>(null);
  useEffect(() => {
    let active = true;
    testsApi
      .list()
      .then(r => {
        if (active) setMockLevels(r.data.map(t => t.level));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const done = plan.checkpoint.filter(item => checked[`${plan.level}-${item}`]).length;
  return (
    <section>
      <div className="flex items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-xs text-muted-foreground">Tự đánh giá</p>
          <h3 className="text-2xl font-medium mt-1">Sẵn sàng rời {plan.level}?</h3>
        </div>
        <span className="text-sm font-semibold">
          {done}/{plan.checkpoint.length}
        </span>
      </div>
      <div className="h-2 bg-muted mb-8">
        <div
          className="h-full bg-accent transition-all"
          style={{ width: `${(done / plan.checkpoint.length) * 100}%` }}
        />
      </div>
      <div className="space-y-3">
        {plan.checkpoint.map(item => {
          const key = `${plan.level}-${item}`;
          const active = !!checked[key];
          return (
            <button
              key={item}
              onClick={() => setChecked(prev => ({ ...prev, [key]: !prev[key] }))}
              className={`w-full border p-4 flex items-center gap-3 text-left transition-colors ${active ? 'border-green-700 bg-green-700/5' : 'border-border hover:border-foreground/30'}`}
            >
              {active ? (
                <CheckCircle2 size={20} className="text-green-700 shrink-0" />
              ) : (
                <Circle size={20} className="text-muted-foreground shrink-0" />
              )}
              <span className="text-sm flex-1">{item}</span>
              {active && <span className="text-[10px] text-green-700 font-semibold">Đạt</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-8 flex flex-col md:flex-row border border-border md:divide-x divide-border">
        <Gate
          icon={<BookOpen size={18} />}
          title="Kiến thức"
          text="Nắm từ vựng, Hán tự và ngữ pháp của các bài trong cấp độ"
        />
        <Gate
          icon={<Headphones size={18} />}
          title="Kỹ năng"
          text="Đọc, nghe, viết và nói được trong tình huống thực tế"
        />
        <Gate
          icon={<Flag size={18} />}
          title="Thi thử"
          text={
            mockLevels === null
              ? 'Làm bài kiểm tra tổng hợp cuối cấp độ, đạt từ 70%'
              : mockLevels.includes(plan.level)
                ? `Làm đề thi thử ${plan.level} ở mục Thi thử, đạt từ 70% trong thời gian quy định`
                : 'Làm bài tổng ôn cuối cấp độ, đạt từ 70% trước khi học cấp tiếp theo'
          }
        />
      </div>
    </section>
  );
}

function Gate({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex-1 min-w-0 p-5">
      <span className="text-accent">{icon}</span>
      <h4 className="text-sm font-semibold mt-3">{title}</h4>
      <p className="text-xs text-muted-foreground leading-relaxed mt-2">{text}</p>
    </div>
  );
}
