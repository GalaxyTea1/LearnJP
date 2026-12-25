import React, { useState, useEffect, useRef } from 'react';
import { saveReminderState } from '../../services/reminderState';
import {
  BookOpen,
  Languages,
  ScrollText,
  MessageSquare,
  PenTool,
  Award,
  Loader2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import type { StudyModuleData, StudyTabId } from './types';
import { contentApi } from '../../services/api';
import { useStudyProgress } from './useStudyProgress';
import { StudyHeader } from './StudyHeader';
import { VocabStudyTab } from './tabs/VocabStudyTab';
import { KanjiStudyTab } from './tabs/KanjiStudyTab';
import { GrammarStudyTab } from './tabs/GrammarStudyTab';
import { DialogueStudyTab } from './tabs/DialogueStudyTab';
import { ExerciseStudyTab } from './tabs/ExerciseStudyTab';
import { QuizStudyTab } from './tabs/QuizStudyTab';
import { useAuth } from '../../components/auth/AuthProvider';
import { openStudyModule } from '../../services/navigation';
import { useActiveTabInView } from '../../utils/useActiveTabInView';
import type { CourseModule } from '../../services/courseSummary';

interface ModuleStudyViewerProps {
  moduleId: number;
  onBack: () => void;
  /** The lesson after this one in the course, if any. */
  next?: CourseModule;
}

// Short topic line per tab; OVERVIEW holds authoring notes and is not shown.
const sectionLabels: Record<string, string> = {
  VOCABULARY: 'Chủ đề',
  KANJI: 'Chữ trong bài',
  GRAMMAR: 'Trọng tâm',
  KAIWA: 'Hội thoại',
  LISTENING: 'Nghe',
  READING: 'Đọc',
  WRITING: 'Viết',
  EXERCISE: 'Bài tập',
  SUMMARY: 'Ôn tập',
};
const sectionTypesByTab: Record<StudyTabId, string[]> = {
  vocab: ['VOCABULARY'],
  kanji: ['KANJI'],
  grammar: ['GRAMMAR'],
  dialogue: ['KAIWA', 'LISTENING'],
  exercise: ['READING', 'WRITING', 'EXERCISE'],
  quiz: ['SUMMARY'],
};

export function ModuleStudyViewer({ moduleId, onBack, next }: ModuleStudyViewerProps) {
  const [moduleData, setModuleData] = useState<StudyModuleData | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StudyTabId>('vocab');

  const { user, checking, openLogin } = useAuth();
  const positionKey = `study_tab_v1_${moduleId}_${user?.id ?? 'guest'}`;
  const previousPositionKey = useRef<string | null>(null);
  useEffect(() => {
    if (checking || previousPositionKey.current === positionKey) return;
    const wasGuest = previousPositionKey.current === `study_tab_v1_${moduleId}_guest`;
    previousPositionKey.current = positionKey;
    // Sign-in keeps the current lesson visible, including the guest's Quiz answers.
    if (wasGuest && user) {
      try {
        localStorage.setItem(positionKey, activeTab);
      } catch {
        /* Non-critical navigation preference. */
      }
      return;
    }
    try {
      const saved = localStorage.getItem(positionKey);
      setActiveTab(
        ['vocab', 'kanji', 'grammar', 'dialogue', 'exercise', 'quiz'].includes(saved || '')
          ? (saved as StudyTabId)
          : 'vocab',
      );
    } catch {
      setActiveTab('vocab');
    }
  }, [positionKey, checking, moduleId, user?.id]);
  const study = useStudyProgress(moduleId, user?.id ?? null, checking);
  const unitCompleted = !!user && study.quizCompleted;
  const nextLabel = next && `${next.level.level} Bài ${next.unitNumber}`;
  // Guests cannot save a quiz result, so nothing gates them; members move on once they pass.
  const canGoNext = !!next && (unitCompleted || (!checking && !user));
  const goNext = () => {
    if (!next) return;
    window.scrollTo(0, 0);
    openStudyModule(next.id);
  };
  const completedTabs = new Set(study.completedTabs as StudyTabId[]);
  // The ticks arrive after the first paint and widen the strip, so it is centred again with them.
  const tabStrip = useActiveTabInView<HTMLElement>(activeTab, loading, completedTabs.size);

  // The daily reminder names the lesson being studied, once a part of it is done.
  const doneCount = completedTabs.size;
  useEffect(() => {
    if (!moduleData || !study.ready || doneCount === 0 || (!!user && study.quizCompleted)) return;
    void saveReminderState({
      lesson: {
        label: `${moduleData.level.level} Bài ${moduleData.unitNumber}: ${moduleData.title}`,
        url: `/learning?moduleId=${moduleId}`,
        percent: Math.min(99, Math.round((doneCount / 6) * 100)),
      },
    });
  }, [moduleData, study.ready, doneCount, study.quizCompleted]);

  // Match the title the server renders for this lesson URL.
  useEffect(() => {
    if (moduleData)
      document.title = `${moduleData.level.level} Bài ${moduleData.unitNumber}: ${moduleData.title} — Từ vựng, ngữ pháp | LearnJP`;
  }, [moduleData]);

  useEffect(() => {
    let isMounted = true;
    async function loadModuleContent() {
      setLoading(true);
      setError(null);
      try {
        const res = await contentApi.getModuleFullContent(moduleId);
        if (isMounted) {
          if (res && res.success && res.data) {
            setModuleData(res.data);
          } else {
            setError(res?.message || 'Không thể tải nội dung bài học.');
          }
        }
      } catch (err: any) {
        if (isMounted) {
          console.error('[ModuleStudyViewer] Fetch error:', err);
          setError(
            err.status === 404
              ? 'Bài học này chưa được mở hoặc đã tạm ẩn. Bạn hãy quay lại lộ trình để chọn bài đang có sẵn.'
              : err.name === 'TimeoutError'
                ? 'Tải bài quá lâu. Hãy kiểm tra kết nối rồi thử lại.'
                : 'Không tải được bài học. Hãy kiểm tra kết nối rồi thử lại.',
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadModuleContent();
    return () => {
      isMounted = false;
    };
  }, [moduleId, loadAttempt]);

  const markTabCompleted = (tabId: StudyTabId) => {
    if (study.ready && tabId !== 'quiz' && !completedTabs.has(tabId)) study.complete(tabId);
  };

  const tabsConfig: Array<{ id: StudyTabId; label: string; icon: React.ReactNode; count?: number }> = [
    {
      id: 'vocab',
      label: 'Từ vựng',
      icon: <BookOpen size={16} />,
      count: moduleData?.vocabulary?.length || 0,
    },
    {
      id: 'kanji',
      label: 'Hán tự',
      icon: <Languages size={16} />,
      count: moduleData?.kanji?.length || 0,
    },
    {
      id: 'grammar',
      label: 'Ngữ pháp',
      icon: <ScrollText size={16} />,
      count: moduleData?.grammarPatterns?.length || 0,
    },
    {
      id: 'dialogue',
      label: 'Hội thoại & Nghe',
      icon: <MessageSquare size={16} />,
    },
    {
      id: 'exercise',
      label: 'Bài tập & Đọc',
      icon: <PenTool size={16} />,
    },
    {
      id: 'quiz',
      label: 'Bài kiểm tra',
      icon: <Award size={16} />,
      count: moduleData?.quizQuestions?.length || 0,
    },
  ];

  const currentTabIndex = tabsConfig.findIndex(t => t.id === activeTab);
  const prevTab = currentTabIndex > 0 ? tabsConfig[currentTabIndex - 1] : null;
  const nextTab = currentTabIndex < tabsConfig.length - 1 ? tabsConfig[currentTabIndex + 1] : null;

  const handleSwitchTab = (tabId: StudyTabId) => {
    setActiveTab(tabId);
    if (!checking) {
      try {
        localStorage.setItem(positionKey, tabId);
      } catch {
        /* Quiz reports draft-storage errors separately. */
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 size={36} className="animate-spin text-accent mb-4" />
        <h3 className="text-lg font-medium text-foreground">Đang tải nội dung bài học...</h3>
        <p className="text-xs text-muted-foreground mt-1">Đang chuẩn bị từ vựng, Hán tự và ngữ pháp</p>
      </div>
    );
  }

  if (error || !moduleData) {
    return (
      <div className="max-w-xl mx-4 sm:mx-auto my-16 p-6 sm:p-8 bg-card border border-border rounded-2xl text-center shadow-xs">
        <p className="text-sm text-rose-700 mb-4">{error || 'Không tìm thấy dữ liệu module.'}</p>
        <button
          onClick={() => setLoadAttempt(n => n + 1)}
          className="min-h-11 px-5 py-2.5 rounded-xl border border-border mr-3 mb-3 text-sm enabled:hover:bg-muted enabled:hover:border-foreground/40"
        >
          Thử lại tải bài
        </button>
        <button onClick={onBack} className="btn-accent px-5 text-sm">
          Quay lại lộ trình
        </button>
      </div>
    );
  }

  const canImportLocal = !!user && study.ready && study.canImport((moduleData.vocabulary || []).map(v => v.id));

  return (
    <div className="min-h-screen bg-background pb-28 flex flex-col">
      {/* Sticky Header */}
      <StudyHeader
        module={moduleData}
        onBack={onBack}
        completedTabsCount={completedTabs.size + (unitCompleted ? 1 : 0)}
        totalTabsCount={tabsConfig.length}
      />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col gap-6 flex-1">
        {/* Members hear about saving only when it fails: a line that flips between "saving" and
            "saved" on every answer only moved the page. Guests keep the note that progress stays here. */}
        {(!user || study.error || study.storageError || canImportLocal) && (
          <div className="flex flex-wrap items-center gap-3 text-sm" role="status">
            <span>
              {study.error
                ? study.ready
                  ? 'Chưa lưu được tiến độ. Hãy kiểm tra mạng rồi thử lại.'
                  : 'Không tải được tiến độ của bạn. Bạn vẫn học bình thường được.'
                : user
                  ? ''
                  : !study.ready
                    ? 'Đang tải tiến độ…'
                    : study.saving || study.pending
                      ? 'Đang lưu tiến độ…'
                      : study.storageError
                        ? ''
                        : 'Tiến độ đang lưu trên trình duyệt này.'}
              {!user && !checking && (
                <>
                  {' '}
                  <button
                    onClick={openLogin}
                    className="text-sm font-medium text-accent underline underline-offset-4 hover:opacity-70"
                  >
                    Đăng nhập
                  </button>{' '}
                  để lưu vào tài khoản.
                </>
              )}
            </span>
            {study.error && (
              <button
                onClick={study.retry}
                className="border border-border rounded-lg px-3 py-2 enabled:hover:bg-muted enabled:hover:border-foreground/40"
              >
                Thử lại
              </button>
            )}
            {study.storageError && (
              <span className="text-rose-700">
                {user
                  ? 'Trình duyệt không lưu được bản tạm. Đừng đóng trang khi tiến độ chưa lưu xong.'
                  : 'Trình duyệt không lưu được tiến độ. Đăng nhập để không mất tiến độ khi tải lại trang.'}
              </span>
            )}
            {canImportLocal && (
              <button
                onClick={() => study.importLocal((moduleData.vocabulary || []).map(v => v.id))}
                className="border border-border rounded-lg px-3 py-2 enabled:hover:bg-muted enabled:hover:border-foreground/40"
              >
                Thêm tiến độ đã học trên máy này vào tài khoản
              </button>
            )}
          </div>
        )}
        {unitCompleted && (
          <div role="status" className="flex items-center gap-4 rounded-2xl border border-seal/30 bg-seal-soft/60 p-4">
            <span className="hanko hanko-land h-14 w-14 shrink-0 text-2xl" lang="ja" aria-hidden="true">
              済
            </span>
            <p className="text-sm">
              <strong className="block text-base">Hoàn thành bài {moduleData.unitNumber}</strong>
              Bạn đã đạt bài kiểm tra. Bài học đã được đóng dấu trong lộ trình.
            </p>
          </div>
        )}
        {/* Lesson parts: a strip that scrolls on phones, all six with the icon above the label on tablets,
            one line of pills on desktop. */}
        <nav
          ref={tabStrip}
          aria-label="Phần của bài học"
          className="bg-card border border-border p-1.5 rounded-2xl shadow-xs overflow-x-auto scrollbar-none flex items-center gap-1.5 min-[600px]:max-xl:gap-1"
        >
          {tabsConfig.map(tab => {
            const isActive = activeTab === tab.id;
            const isCompleted = tab.id === 'quiz' ? unitCompleted : completedTabs.has(tab.id);

            return (
              <button
                key={tab.id}
                onClick={() => handleSwitchTab(tab.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs xl:text-sm font-medium whitespace-nowrap transition-all duration-150 shrink-0 min-[600px]:max-xl:flex-auto min-[600px]:max-xl:flex-col min-[600px]:max-xl:gap-1 min-[600px]:max-xl:px-2 min-[600px]:max-xl:py-2 ${
                  isActive
                    ? 'bg-accent text-accent-foreground shadow-xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {/* `contents` puts the icon, label and count on one line; on tablets the icon and count share
                    the row above the label. */}
                <span className="contents min-[600px]:max-xl:flex min-[600px]:max-xl:h-5 min-[600px]:max-xl:items-center min-[600px]:max-xl:gap-1.5">
                  {tab.icon}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span
                      className={`order-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-accent-foreground/20 text-accent-foreground' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                  {isCompleted && !isActive && <CheckCircle2 size={13} className="order-2 text-green-600" />}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab Content Display */}
        <div className="flex-1 mt-2 min-w-0">
          {(moduleData.sections || [])
            .filter(
              section => section.instructions?.trim() && sectionTypesByTab[activeTab].includes(section.sectionType),
            )
            .map(section => (
              <p key={section.id} className="mb-4 text-sm leading-relaxed text-muted-foreground break-words">
                <span className="font-semibold text-foreground">
                  {sectionLabels[section.sectionType] || section.title}:
                </span>{' '}
                {section.instructions}
              </p>
            ))}
          {activeTab === 'vocab' && (
            <VocabStudyTab
              vocabulary={moduleData.vocabulary || []}
              onCompleteTab={() => markTabCompleted('vocab')}
              masteredIds={new Set(study.masteredVocabularyIds)}
              onToggleMastered={(id, mastered) => study.word(id, mastered)}
              progressReady={study.ready}
            />
          )}

          {activeTab === 'kanji' && (
            <KanjiStudyTab
              kanjiList={moduleData.kanji || []}
              onCompleteTab={() => markTabCompleted('kanji')}
              isCompleted={completedTabs.has('kanji')}
              progressReady={study.ready}
            />
          )}

          {activeTab === 'grammar' && (
            <GrammarStudyTab
              grammarPatterns={moduleData.grammarPatterns || []}
              onCompleteTab={() => markTabCompleted('grammar')}
              isCompleted={completedTabs.has('grammar')}
              progressReady={study.ready}
            />
          )}

          {activeTab === 'dialogue' && (
            <DialogueStudyTab
              sections={moduleData.sections || []}
              onCompleteTab={() => markTabCompleted('dialogue')}
              isCompleted={completedTabs.has('dialogue')}
              progressReady={study.ready}
            />
          )}

          {activeTab === 'exercise' && (
            <ExerciseStudyTab
              moduleId={moduleData.id}
              userId={user?.id}
              checking={checking}
              sections={moduleData.sections || []}
              onCompleteTab={() => markTabCompleted('exercise')}
              isCompleted={completedTabs.has('exercise')}
              progressReady={study.ready}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizStudyTab
              moduleId={moduleData.id}
              quizQuestions={moduleData.quizQuestions || []}
              revision={moduleData.quizRevision}
              onCompleteTab={study.confirmQuiz}
              next={next && unitCompleted ? { label: `${nextLabel}: ${next.title}`, open: goNext } : undefined}
            />
          )}
        </div>
      </main>

      {/* Floating / Sticky Bottom Navigation Bar (Very friendly on Mobile & PC) */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 bg-card/95 backdrop-blur-md border-t border-border py-3 px-4 sm:px-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {prevTab ? (
            <button
              onClick={() => handleSwitchTab(prevTab.id)}
              className="h-10 px-3 sm:px-4 rounded-xl border border-border hover:bg-muted text-xs sm:text-sm font-medium whitespace-nowrap flex items-center gap-1.5 sm:gap-2 transition-colors active:scale-98"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Phần trước:</span> {prevTab.label}
            </button>
          ) : (
            <button
              onClick={onBack}
              className="h-10 px-4 rounded-xl border border-border hover:bg-muted text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors text-muted-foreground"
            >
              <ArrowLeft size={16} /> Lộ trình
            </button>
          )}

          <div className="text-xs text-muted-foreground font-medium hidden md:block">
            Đang học: <strong className="text-foreground">{tabsConfig[currentTabIndex]?.label}</strong> (
            {currentTabIndex + 1}/{tabsConfig.length})
          </div>

          {nextTab ? (
            <button
              onClick={() => handleSwitchTab(nextTab.id)}
              className="h-10 px-3 min-[360px]:px-5 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 text-xs sm:text-sm font-medium whitespace-nowrap flex items-center gap-1.5 sm:gap-2 shadow-xs transition-colors active:scale-98"
            >
              <span className="hidden sm:inline">Tiếp theo:</span> {nextTab.label}
              <ArrowRight size={16} />
            </button>
          ) : canGoNext ? (
            <button
              onClick={goNext}
              className={`min-h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 shadow-xs transition-colors ${unitCompleted ? 'bg-success-solid text-white hover:bg-success-solid-hover' : 'border border-border hover:bg-muted'}`}
            >
              {unitCompleted && <CheckCircle2 size={16} />}
              <span className="hidden sm:inline">Bài tiếp theo:</span> {nextLabel}
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              onClick={onBack}
              disabled={checking || !unitCompleted}
              title={unitCompleted ? 'Kết quả đã được lưu' : 'Cần đạt ít nhất 70% bài kiểm tra để hoàn thành bài'}
              className="min-h-11 px-3 sm:px-5 rounded-xl bg-success-solid text-white hover:bg-success-solid-hover disabled:opacity-50 text-xs sm:text-sm font-medium whitespace-nowrap flex items-center gap-1.5 sm:gap-2 shadow-xs transition-colors"
            >
              <CheckCircle2 size={16} />
              {unitCompleted ? (
                'Về lộ trình'
              ) : (
                <span>
                  Chưa đạt<span className="max-[359px]:hidden"> bài kiểm tra</span>
                </span>
              )}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
