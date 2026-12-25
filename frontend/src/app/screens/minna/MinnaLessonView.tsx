import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Headphones,
  Loader2,
  MessageSquare,
  PenTool,
  ScrollText,
} from 'lucide-react';
import { loadMinnaLesson, minnaBookOf, minnaBooks, minnaLessons, MINNA_LESSON_COUNT } from '../../data/minna';
import { minnaGrammar, minnaVocabulary } from '../../data/minna/study';
import type { MinnaLesson } from '../../data/minna/types';
import { GrammarStudyTab } from '../study/tabs/GrammarStudyTab';
import { VocabStudyTab } from '../study/tabs/VocabStudyTab';
import { KaiwaPanel } from './KaiwaPanel';
import { ListeningPanel } from './ListeningPanel';
import { useActiveTabInView } from '../../utils/useActiveTabInView';
import { PracticePanel } from './PracticePanel';
import { lessonProgress, useMinnaProgress, type MinnaSection } from './progress';

const sections: { id: MinnaSection; label: string; icon: React.ReactNode }[] = [
  { id: 'vocab', label: 'Từ vựng', icon: <BookOpen size={16} /> },
  { id: 'grammar', label: 'Ngữ pháp', icon: <ScrollText size={16} /> },
  { id: 'kaiwa', label: 'Hội thoại', icon: <MessageSquare size={16} /> },
  { id: 'listening', label: 'Nghe', icon: <Headphones size={16} /> },
  { id: 'practice', label: 'Bài tập', icon: <PenTool size={16} /> },
];

interface Props {
  n: number;
  onBack: () => void;
  onOpen: (n: number) => void;
}

export function MinnaLessonView({ n, onBack, onOpen }: Props) {
  const meta = minnaLessons[n - 1];
  const [lesson, setLesson] = useState<MinnaLesson | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState<MinnaSection>('vocab');
  const tabStrip = useActiveTabInView<HTMLElement>(active);
  const { progress, completeSection, recordScore, setKnown, visit, storageFailed } = useMinnaProgress();
  const state = lessonProgress(progress, n);
  const done = new Set(state.sections);

  useEffect(() => {
    let live = true;
    setLesson(null);
    setFailed(false);
    setActive('vocab');
    visit(n);
    loadMinnaLesson(n)
      .then(data => {
        if (!live) return;
        if (data) setLesson(data);
        else setFailed(true);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [n, attempt, visit]);

  useEffect(() => {
    document.title = `Minna no Nihongo bài ${n}: ${meta.title} — Từ vựng, ngữ pháp | LearnJP`;
  }, [n, meta.title]);

  const vocabulary = useMemo(() => (lesson ? minnaVocabulary(lesson) : []), [lesson]);
  const grammar = useMemo(() => (lesson ? minnaGrammar(lesson) : []), [lesson]);
  const known = useMemo(() => new Set(progress.known), [progress.known]);

  const index = sections.findIndex(s => s.id === active);
  const prev = sections[index - 1];
  const next = sections[index + 1];
  const go = (id: MinnaSection) => {
    setActive(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const percent = Math.round((done.size / sections.length) * 100);

  return (
    <div className="min-h-screen pb-28 flex flex-col">
      <header className="sticky top-14 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Về danh sách bài Minna"
            className="h-10 w-10 shrink-0 rounded-xl border border-border flex items-center justify-center hover:bg-muted"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">
              Minna no Nihongo {minnaBooks[minnaBookOf(n)].label} · Bài {n}
            </p>
            <h1 className="text-base sm:text-lg font-bold truncate">
              {meta.title}{' '}
              <span lang="ja" className="font-medium text-muted-foreground" style={{ fontFamily: 'var(--font-jp)' }}>
                {meta.titleJp}
              </span>
            </h1>
          </div>
          {state.stamped ? (
            <span className="hanko h-11 w-11 shrink-0 text-lg" lang="ja" title="Đã hoàn thành bài">
              済
            </span>
          ) : (
            <span className="shrink-0 text-xs text-muted-foreground text-right">
              <strong className="block text-sm text-foreground">{percent}%</strong>
              đã xong
            </span>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 flex flex-col gap-5 flex-1">
        <nav
          ref={tabStrip}
          aria-label="Phần của bài học"
          className="bg-card border border-border p-1.5 rounded-2xl overflow-x-auto scrollbar-none flex gap-1.5"
        >
          {sections.map(section => {
            const isActive = active === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => go(section.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`shrink-0 flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap ${isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
              >
                {section.icon} {section.label}
                {done.has(section.id) && !isActive && <CheckCircle2 size={13} className="text-green-600" />}
              </button>
            );
          })}
        </nav>

        {storageFailed && (
          <p role="alert" className="text-sm text-destructive">
            Trình duyệt không lưu được tiến độ. Tiến độ sẽ mất khi bạn đóng trang.
          </p>
        )}

        {failed ? (
          <div className="max-w-md mx-auto my-12 text-center flex flex-col items-center gap-4">
            <p className="text-sm text-destructive">Không tải được bài học. Hãy kiểm tra kết nối rồi thử lại.</p>
            <button type="button" onClick={() => setAttempt(a => a + 1)} className="btn-outline px-5 py-2.5">
              Thử lại
            </button>
          </div>
        ) : !lesson ? (
          <div className="flex h-[40vh] items-center justify-center">
            <Loader2 className="animate-spin text-accent" size={32} />
          </div>
        ) : (
          <div className="min-w-0">
            {active === 'vocab' && (
              <VocabStudyTab
                vocabulary={vocabulary}
                masteredIds={known}
                onToggleMastered={setKnown}
                onCompleteTab={() => completeSection(n, 'vocab')}
                progressReady
              />
            )}
            {active === 'vocab' && !done.has('vocab') && (
              <SectionDone label="Đã học xong từ vựng" onClick={() => completeSection(n, 'vocab')} />
            )}
            {active === 'grammar' && (
              <GrammarStudyTab
                grammarPatterns={grammar}
                onCompleteTab={() => completeSection(n, 'grammar')}
                isCompleted={done.has('grammar')}
              />
            )}
            {active === 'kaiwa' && (
              <KaiwaPanel kaiwa={lesson.kaiwa} done={done.has('kaiwa')} onDone={() => completeSection(n, 'kaiwa')} />
            )}
            {active === 'listening' && (
              <ListeningPanel
                listening={lesson.listening}
                done={done.has('listening')}
                onDone={() => completeSection(n, 'listening')}
              />
            )}
            {active === 'practice' && (
              <PracticePanel
                key={n}
                lesson={lesson}
                best={state.best}
                stamped={state.stamped}
                onScore={percent => recordScore(n, percent)}
              />
            )}
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-20 bg-card/95 backdrop-blur-md border-t border-border pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (prev ? go(prev.id) : n > 1 ? onOpen(n - 1) : onBack())}
            className="min-h-10 px-4 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-muted"
          >
            <ArrowLeft size={16} /> {prev ? prev.label : n > 1 ? `Bài ${n - 1}` : 'Danh sách'}
          </button>
          <span className="hidden md:block text-xs text-muted-foreground">
            Phần {index + 1}/{sections.length}
          </span>
          <button
            type="button"
            onClick={() => (next ? go(next.id) : n < MINNA_LESSON_COUNT ? onOpen(n + 1) : onBack())}
            className="min-h-10 px-5 rounded-xl bg-accent text-accent-foreground text-sm font-medium flex items-center gap-2"
          >
            {next ? next.label : n < MINNA_LESSON_COUNT ? `Bài ${n + 1}` : 'Danh sách'} <ArrowRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
}

function SectionDone({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="mt-8 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        className="min-h-11 px-6 rounded-xl bg-accent text-accent-foreground font-medium flex items-center gap-2"
      >
        <CheckCircle2 size={18} /> {label}
      </button>
    </div>
  );
}
