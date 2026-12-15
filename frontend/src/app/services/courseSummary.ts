export interface CourseModule {
  id: number;
  title: string;
  titleJp?: string;
  description?: string;
  topics?: string[];
  unitNumber: number;
  contentStatus: string;
  level: { level: string };
  status: string;
  progressPercent: number;
  _count: { vocabulary: number; kanji: number; grammarPatterns: number; quizQuestions: number };
}
export const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
// Levels with at least one published lesson, easiest first.
export const openLevels = (modules: CourseModule[]) =>
  JLPT_LEVELS.filter(level => modules.some(m => m.contentStatus === 'PUBLISHED' && m.level.level === level));
export function summarizeCourse(modules: CourseModule[], level: string) {
  const published = modules
    .filter(m => m.contentStatus === 'PUBLISHED' && m.level.level === level)
    .sort((a, b) => a.unitNumber - b.unitNumber);
  return {
    modules: published,
    count: published.length,
    vocabulary: published.reduce((n, m) => n + m._count.vocabulary, 0),
    kanji: published.reduce((n, m) => n + m._count.kanji, 0),
    grammar: published.reduce((n, m) => n + m._count.grammarPatterns, 0),
    completed: published.filter(m => m.status === 'COMPLETED').length,
    next: published.find(m => m.status === 'IN_PROGRESS') ?? published.find(m => m.status === 'NOT_STARTED'),
  };
}

// The published lesson after this one: the next unit of the same level, then the first of the next level.
export function nextModuleAfter(modules: CourseModule[], id: number) {
  const rank = (m: CourseModule) => JLPT_LEVELS.indexOf(m.level.level as (typeof JLPT_LEVELS)[number]);
  const path = modules
    .filter(m => m.contentStatus === 'PUBLISHED' && rank(m) >= 0)
    .sort((a, b) => rank(a) - rank(b) || a.unitNumber - b.unitNumber);
  const at = path.findIndex(m => m.id === id);
  return at >= 0 ? path[at + 1] : undefined;
}

export interface CatalogProgress {
  moduleId: number;
  status: string;
  progressPercent: number;
}
/** What a guest's browser remembers of one lesson: whether it was opened, and how many parts are done. */
export interface GuestLesson {
  opened: boolean;
  doneParts: number;
}
// A lesson has five study parts and the quiz; a guest cannot pass the quiz, so a guest lesson stays below 100%.
const LESSON_PARTS = 6;
export function guestStatus(lesson: GuestLesson | undefined) {
  if (!lesson || (!lesson.opened && lesson.doneParts === 0)) return { status: 'NOT_STARTED', progressPercent: 0 };
  return {
    status: 'IN_PROGRESS',
    progressPercent: Math.min(99, Math.round((lesson.doneParts / LESSON_PARTS) * 100)),
  };
}
export function mergeCatalogProgress(
  modules: CourseModule[],
  progress: CatalogProgress[] | null,
  guest: boolean,
  guestLesson: (moduleId: number) => GuestLesson | undefined = () => undefined,
): CourseModule[] {
  const byModule = new Map((progress ?? []).map(p => [p.moduleId, p]));
  return modules.map(module => {
    if (guest) return { ...module, ...guestStatus(guestLesson(module.id)) };
    const saved = byModule.get(module.id);
    return {
      ...module,
      status: progress === null ? 'UNKNOWN' : (saved?.status ?? 'NOT_STARTED'),
      progressPercent: progress === null ? 0 : (saved?.progressPercent ?? 0),
    };
  });
}
