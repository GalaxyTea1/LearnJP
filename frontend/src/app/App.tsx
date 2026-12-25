import React, { useEffect, useState, Suspense } from 'react';
import {
  ArrowLeftRight,
  BookMarked,
  ClipboardCheck,
  Home,
  Layers,
  Map,
  Menu,
  PenTool,
  Loader2,
  Library,
  Gamepad2,
  Mic,
  Dumbbell,
  Moon,
  Sun,
  Grid3x3,
  ListOrdered,
  Search,
} from 'lucide-react';
import { NavMenu } from './components/NavMenu';
import { useTheme } from './services/theme';
import {
  useBrowserUrl,
  pageFromUrl,
  moduleFromUrl,
  minnaLessonFromUrl,
  navigateUrl,
  pathFor,
} from './services/navigation';
import { Page } from './data/basicData';
import { translationEnabled } from './services/features';
import { AuthProvider, AccountButton, useAuth } from './components/auth/AuthProvider';
import { lazyScreen } from './services/staleBuild';
import { supportEnabled } from './data/siteInfo';
import { useGuestProgressMove } from './services/useGuestProgressMove';

const DEFAULT_TITLE = 'LearnJP — Học tiếng Nhật theo lộ trình JLPT';
// Same titles the Worker renders for each page (backend/cloudflare/seo.ts); a lesson sets its own.
const pageTitles: Partial<Record<Page, string>> = {
  learning: 'Lộ trình học tiếng Nhật theo JLPT — LearnJP',
  review: 'Ôn tập hôm nay — LearnJP',
  minna: 'Minna no Nihongo sơ cấp 1 và 2: 50 bài từ vựng, ngữ pháp, hội thoại — LearnJP',
  tests: 'Đề thi thử JLPT N5, N4, N3 có giải thích — LearnJP',
  translate: 'Dịch văn bản tiếng Nhật — LearnJP',
  dictionary: 'Từ điển Nhật – Việt: tra nghĩa, cách đọc, ví dụ — LearnJP',
  writing: 'Bảng chữ cái tiếng Nhật Hiragana, Katakana: cách đọc, thứ tự nét, tập viết — LearnJP',
  'tro-choi': 'Trò chơi học tiếng Nhật: leo núi Phú Sĩ, thách đấu bạn bè — LearnJP',
  admin: 'Quản trị — LearnJP',
  about: 'Giới thiệu LearnJP',
  privacy: 'Quyền riêng tư — LearnJP',
};

const footerLabels = {
  about: 'Giới thiệu',
  privacy: 'Quyền riêng tư',
};

const HomePage = lazyScreen(() => import('./screens/HomePage'));
const LearningPage = lazyScreen(() => import('./screens/LearningPage'));
const MinnaPage = lazyScreen(() => import('./screens/MinnaPage'));
const ReviewPage = lazyScreen(() => import('./screens/ReviewPage'));
const TestsPage = lazyScreen(() => import('./screens/TestsPage'));
const TranslatePage = lazyScreen(() => import('./screens/TranslatePage'));
const DictionaryPage = lazyScreen(() => import('./screens/DictionaryPage'));
const WritingPage = lazyScreen(() => import('./screens/WritingPage'));
const GamesPage = lazyScreen(() => import('./screens/GamesPage'));
const ShadowingPage = lazyScreen(() => import('./screens/ShadowingPage'));
const AdminPage = lazyScreen(() => import('./screens/AdminPage'));
const AboutPage = lazyScreen(() => import('./screens/AboutPage'));
const PrivacyPage = lazyScreen(() => import('./screens/PrivacyPage'));
const ReferencePage = lazyScreen(() => import('./screens/ReferencePage'));
const VocabPage = lazyScreen(() => import('./screens/VocabPage'));

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

/** Says once that the progress studied before sign-in now belongs to the account. */
function GuestProgressNotice() {
  const { user, checking } = useAuth();
  const { moved, dismiss } = useGuestProgressMove(user?.id, checking);
  useEffect(() => {
    if (!moved) return;
    const timer = setTimeout(dismiss, 8000);
    return () => clearTimeout(timer);
  }, [moved]);
  if (!moved) return null;
  return (
    <div className="fixed inset-x-0 bottom-20 lg:bottom-6 z-50 flex justify-center px-4 pointer-events-none">
      <div
        role="status"
        className="pointer-events-auto max-w-md flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-lg"
      >
        <span>Đã lưu tiến độ {moved} bài học bạn học trước khi đăng nhập vào tài khoản.</span>
        <button onClick={dismiss} className="shrink-0 text-muted-foreground hover:text-foreground min-h-9 px-1">
          Đóng
        </button>
      </div>
    </div>
  );
}

function AppContent() {
  const href = useBrowserUrl();
  const page = pageFromUrl(href);
  const [menuOpen, setMenuOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();

  // Old links to /home land on the root address, which is the home page.
  useEffect(() => {
    if (window.location.pathname === '/home') navigateUrl('/' + window.location.search + window.location.hash, true);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    // Lessons and the grammar and kanji pages set their own titles.
    const ownTitle =
      moduleFromUrl(href) ||
      minnaLessonFromUrl(href) ||
      page === 'ngu-phap' ||
      page === 'kanji' ||
      page === 'tu-vung' ||
      page === 'shadowing';
    if (!ownTitle) document.title = pageTitles[page] ?? DEFAULT_TITLE;
  }, [href]);

  // Desktop header: three places learners go daily, then two menus. The logo goes home and the admin
  // pages are in the account dialog.
  const mainLinks: { label: string; page: Page }[] = [
    { label: 'Bài học', page: 'learning' },
    { label: 'Minna', page: 'minna' },
    { label: 'Ôn tập', page: 'review' },
  ];
  const referenceLinks: { label: string; hint: string; page: Page; icon: React.ReactNode }[] = [
    { label: 'Từ vựng', hint: 'Từ theo cấp độ, có ví dụ', page: 'tu-vung', icon: <Library size={18} /> },
    { label: 'Kanji', hint: 'Âm Hán Việt, cách đọc, thứ tự nét', page: 'kanji', icon: <Grid3x3 size={18} /> },
    { label: 'Ngữ pháp', hint: 'Mẫu câu có giải thích', page: 'ngu-phap', icon: <ListOrdered size={18} /> },
    { label: 'Từ điển', hint: 'Tra nghĩa và cách đọc', page: 'dictionary', icon: <Search size={18} /> },
    ...(translationEnabled
      ? [
          {
            label: 'Dịch văn bản',
            hint: 'Dịch đoạn tiếng Nhật',
            page: 'translate' as Page,
            icon: <ArrowLeftRight size={18} />,
          },
        ]
      : []),
  ];

  // Phone/tablet tab bar: the places a learner returns to daily, and one tab that opens the practice tools.
  // The lesson viewer has its own bottom bar.
  const studying = moduleFromUrl(href) !== null || minnaLessonFromUrl(href) !== null;
  const tabLinks: { label: string; page: Page; icon: React.ReactNode }[] = [
    { label: 'Trang chủ', page: 'home', icon: <Home size={20} /> },
    { label: 'Bài học', page: 'learning', icon: <Map size={20} /> },
    { label: 'Minna', page: 'minna', icon: <BookMarked size={20} /> },
    { label: 'Ôn tập', page: 'review', icon: <Layers size={20} /> },
  ];
  const practiceLinks: { label: string; hint: string; page: Page; icon: React.ReactNode }[] = [
    { label: 'Thi thử', hint: 'Đề theo cấp độ JLPT', page: 'tests', icon: <ClipboardCheck size={20} /> },
    { label: 'Shadowing', hint: 'Nghe và nói theo hội thoại', page: 'shadowing', icon: <Mic size={20} /> },
    { label: 'Trò chơi', hint: 'Leo Phú Sĩ, thách đấu bạn bè', page: 'tro-choi', icon: <Gamepad2 size={20} /> },
    { label: 'Luyện viết', hint: 'Hiragana, Katakana theo nét', page: 'writing', icon: <PenTool size={20} /> },
  ];
  const practising = practiceLinks.some(link => link.page === page);
  // The phone menu lists every page, in the same groups as the desktop header.
  const menuLinks: { label: string; page: Page; icon: React.ReactNode }[] = [
    { label: 'Trang chủ', page: 'home', icon: <Home size={16} /> },
    { label: 'Bài học', page: 'learning', icon: <Map size={16} /> },
    { label: 'Minna', page: 'minna', icon: <BookMarked size={16} /> },
    { label: 'Ôn tập', page: 'review', icon: <Layers size={16} /> },
    ...practiceLinks.map(({ label, page, icon }) => ({ label, page, icon })),
    ...referenceLinks.map(({ label, page, icon }) => ({ label, page, icon })),
  ];
  useEffect(() => {
    if (!practiceOpen) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setPracticeOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [practiceOpen]);

  const isActive = (target: Page) => page === target;

  const navigate = (nextPage: Page) => {
    setMenuOpen(false);
    setPracticeOpen(false);
    navigateUrl(pathFor(nextPage));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* First stop for keyboard users: jump past the navigation. Focus moves without touching the address. */}
      <a
        href="#main-content"
        onClick={e => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
        className="btn-accent px-5 text-sm fixed left-3 top-2 z-[60] -translate-y-20 focus:translate-y-0 transition-transform"
      >
        Bỏ qua đến nội dung chính
      </a>
      <nav
        className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-sm border-b border-border"
        aria-label="Điều hướng chính"
      >
        {/* Logo and actions take equal room on each side, so the menu sits in the middle of the page. */}
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-4">
          <div className="flex-1 min-w-0 flex items-center">
            <button
              onClick={() => navigate('home')}
              className="group flex items-center gap-2.5"
              aria-label="LearnJP, về trang chủ"
            >
              <LogoMark />
              <span className="text-[15px] font-bold tracking-tight text-foreground max-[359px]:hidden">LearnJP</span>
            </button>
          </div>
          <div className="hidden lg:flex items-center gap-1">
            {mainLinks.map(link => (
              <button
                key={link.page}
                onClick={() => navigate(link.page)}
                aria-current={isActive(link.page) ? 'page' : undefined}
                className={`text-sm px-3 py-1.5 rounded-full whitespace-nowrap ${isActive(link.page) ? 'bg-accent-soft text-accent font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'}`}
              >
                {link.label}
              </button>
            ))}
            <NavMenu label="Luyện tập" items={practiceLinks} current={isActive} onNavigate={navigate} />
            <NavMenu label="Tra cứu" items={referenceLinks} current={isActive} onNavigate={navigate} />
          </div>
          <div className="flex-1 min-w-0 flex items-center justify-end gap-1">
            <button
              onClick={toggleTheme}
              className="size-10 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/70"
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <AccountButton />
            <button
              className="lg:hidden text-foreground p-2 -mr-2 rounded-md hover:bg-muted/60"
              onClick={() => setMenuOpen(open => !open)}
              aria-label="Mở hoặc đóng menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="lg:hidden bg-background border-t border-border px-4 sm:px-6 py-3 flex flex-wrap gap-1"
          >
            {menuLinks.map(link => (
              <button
                key={link.page}
                onClick={() => navigate(link.page)}
                aria-current={isActive(link.page) ? 'page' : undefined}
                className={`flex basis-[calc(50%-0.125rem)] min-h-11 items-center gap-2.5 text-sm px-3 rounded-lg ${isActive(link.page) ? 'bg-accent-soft text-accent font-semibold' : 'text-foreground/80 hover:bg-muted/70'}`}
              >
                {link.icon} {link.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {!studying && (
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t border-border pb-[env(safe-area-inset-bottom)]"
          aria-label="Điều hướng nhanh"
        >
          <div className="max-w-xl mx-auto flex">
            {tabLinks.map(link => {
              const active = page === link.page;
              return (
                <button
                  key={link.page}
                  onClick={() => navigate(link.page)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] ${active ? 'text-accent font-semibold' : 'text-muted-foreground'}`}
                >
                  <span
                    className={`flex items-center justify-center h-7 w-12 rounded-full transition-colors ${active ? 'bg-accent-soft' : ''}`}
                  >
                    {link.icon}
                  </span>
                  <span className="truncate max-w-full">{link.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => setPracticeOpen(open => !open)}
              aria-expanded={practiceOpen}
              aria-controls="practice-menu"
              className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] ${practising || practiceOpen ? 'text-accent font-semibold' : 'text-muted-foreground'}`}
            >
              <span
                className={`flex items-center justify-center h-7 w-12 rounded-full transition-colors ${practising || practiceOpen ? 'bg-accent-soft' : ''}`}
              >
                <Dumbbell size={20} />
              </span>
              <span className="truncate max-w-full">Luyện tập</span>
            </button>
          </div>
        </nav>
      )}
      {!studying && practiceOpen && (
        <>
          <button
            className="lg:hidden fixed inset-0 z-30 bg-black/30 cursor-default"
            aria-label="Đóng menu luyện tập"
            onClick={() => setPracticeOpen(false)}
          />
          <div
            id="practice-menu"
            className="lg:hidden fixed inset-x-3 z-40 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] max-w-xl mx-auto rounded-2xl border border-border bg-card shadow-lg p-2 flex flex-col"
          >
            {practiceLinks.map(link => (
              <button
                key={link.page}
                onClick={() => navigate(link.page)}
                aria-current={page === link.page ? 'page' : undefined}
                className={`flex items-center gap-3 min-h-14 px-3 rounded-xl text-left ${page === link.page ? 'bg-accent-soft text-accent' : 'hover:bg-muted/70'}`}
              >
                <span className="shrink-0 size-10 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                  {link.icon}
                </span>
                <span className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold">{link.label}</span>
                  <span className="text-xs text-muted-foreground truncate">{link.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* At least a screen tall, so the footer never shows above the fold and jumps down when the page loads. */}
      <main className="pt-14 flex-1 min-h-dvh outline-none" id="main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="flex h-[50vh] items-center justify-center">
              <Loader2 className="animate-spin text-accent" size={32} />
            </div>
          }
        >
          {page === 'home' && <HomePage setPage={navigate} />}
          {page === 'learning' && <LearningPage />}
          {page === 'minna' && <MinnaPage />}
          {page === 'review' && <ReviewPage />}
          {page === 'tests' && <TestsPage />}
          {page === 'translate' &&
            (translationEnabled ? (
              <TranslatePage />
            ) : (
              <section className="max-w-3xl mx-auto px-6 py-12 flex flex-col items-start gap-5">
                <h1 className="text-2xl font-bold">Dịch văn bản hiện chưa khả dụng</h1>
                <p className="text-muted-foreground">Bạn có thể tra từng từ trong từ điển.</p>
                <button onClick={() => navigate('dictionary')} className="btn-outline px-5 py-3">
                  Mở từ điển
                </button>
              </section>
            ))}
          {page === 'dictionary' && <DictionaryPage />}
          {page === 'writing' && <WritingPage />}
          {page === 'tro-choi' && <GamesPage />}
          {page === 'shadowing' && <ShadowingPage />}
          {page === 'admin' && <AdminPage />}
          {page === 'about' && <AboutPage />}
          {page === 'privacy' && <PrivacyPage />}
          {page === 'ngu-phap' && <ReferencePage kind="grammar" />}
          {page === 'kanji' && <ReferencePage kind="kanji" />}
          {page === 'tu-vung' && <VocabPage />}
        </Suspense>
      </main>

      <GuestProgressNotice />
      <footer className={`border-t border-border py-8 px-6 ${studying ? '' : 'mb-16 lg:mb-0'}`}>
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <LogoMark small />
            <span className="text-sm text-muted-foreground">LearnJP, học tiếng Nhật theo lộ trình JLPT</span>
          </div>
          <p className="text-xs text-muted-foreground">頑張ってください — Hãy tiếp tục cố gắng nhé.</p>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm" aria-label="Thông tin">
            {(['about', 'privacy'] as const).map(target => (
              <a
                key={target}
                href={pathFor(target)}
                onClick={event => {
                  event.preventDefault();
                  navigate(target);
                }}
                className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
              >
                {footerLabels[target]}
              </a>
            ))}
            {supportEnabled && (
              <a
                href="/about#ung-ho"
                onClick={event => {
                  event.preventDefault();
                  navigate('about');
                  setTimeout(() => document.getElementById('ung-ho')?.scrollIntoView({ behavior: 'smooth' }), 300);
                }}
                className="text-accent underline-offset-4 hover:underline"
              >
                Ủng hộ
              </a>
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
}

// A small square seal (落款印) carrying 日, the site's mark.
function LogoMark({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-[6px] bg-seal text-white font-bold leading-none transition-transform duration-300 group-hover:-rotate-6 ${small ? 'h-6 w-6 text-[13px]' : 'h-8 w-8 text-base'}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      日
    </span>
  );
}
