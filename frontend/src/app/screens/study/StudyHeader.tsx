import { ArrowLeft } from 'lucide-react';
import type { StudyModuleData } from './types';

interface StudyHeaderProps {
  module: StudyModuleData;
  onBack: () => void;
  completedTabsCount: number;
  totalTabsCount: number;
}

export function StudyHeader({ module, onBack, completedTabsCount, totalTabsCount }: StudyHeaderProps) {
  const percent = Math.round((completedTabsCount / totalTabsCount) * 100);

  return (
    <header className="border-b border-border sticky top-14 z-20 backdrop-blur-md bg-card/95">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full border border-border hover:border-foreground/40 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 transition-colors"
          title="Quay lại danh sách bài học"
          aria-label="Quay lại lộ trình"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: module.level?.color || 'var(--accent)' }}
            >
              {module.level?.level}
            </span>
            <span className="text-xs text-muted-foreground">Bài {module.unitNumber}</span>
          </div>
          <h1 className="text-[15px] sm:text-lg font-bold text-foreground truncate mt-0.5">{module.title}</h1>
          <p lang="ja" className="hidden sm:block text-xs text-muted-foreground truncate">
            {module.titleJp}
          </p>
        </div>

        <div
          className="shrink-0 flex items-center gap-3"
          aria-label={`Đã xong ${completedTabsCount}/${totalTabsCount} phần`}
        >
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground">
              Đã xong{' '}
              <span className="text-foreground font-semibold">
                {completedTabsCount}/{totalTabsCount}
              </span>{' '}
              phần
            </p>
            <div className="w-32 h-1.5 bg-muted rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-accent transition-all duration-300 rounded-full"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <ProgressRing percent={percent} />
        </div>
      </div>
    </header>
  );
}

// Compact circular progress for phones, where the bar would not fit beside the title.
function ProgressRing({ percent }: { percent: number }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <span className="sm:hidden relative h-10 w-10 shrink-0" aria-hidden="true">
      <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" stroke="var(--muted)" strokeWidth="4" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          style={{ transition: 'stroke-dashoffset 0.3s' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">{percent}%</span>
    </span>
  );
}
