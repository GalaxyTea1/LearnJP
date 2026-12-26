// Server-rendered head and body for page loads. The app is a client-rendered SPA, so without
// this every URL returned the same empty shell: one title, no text and no links for search
// engines or link previews. The Worker now fills in each page's title, description, canonical
// URL and a plain-HTML copy of its content inside #root; React replaces it on start.
import { Content, type Dialogue, type ReferenceItem, type VocabItem } from './content';
import { edgeCache } from './content-cache';
import { googleSignInEnabled } from './google-auth';
import { emailSignInEnabled } from './email-auth';
import { isUnexpected, noteError } from './error-log';
import type { Row } from './learning-db';
import hanVietTable from '../../frontend/src/app/data/hanViet.json';
import { loadMinnaLesson, minnaBookOf, minnaBooks, minnaLessons } from '../../frontend/src/app/data/minna';
import type { MinnaBook } from '../../frontend/src/app/data/minna';
import { plainText } from '../../frontend/src/app/data/minna/text';
// Lessons that have a share image in frontend/public/og (written by scripts/tools/og-lessons.mjs).
import ogImages from './og-images.json';
import { hiragana, katakana } from '../../frontend/src/app/data/basicData';

const SITE = 'LearnJP';
const DEFAULT_TITLE = 'LearnJP — Học tiếng Nhật theo lộ trình JLPT';

interface Page {
  title: string;
  description: string;
  path: string;
  body?: string;
  noindex?: boolean;
  status?: number;
  jsonLd?: object[];
  /** Share image path; the generic og-image.png when absent. */
  image?: string;
}

const lessonImage = (id: number) => (ogImages.lessons.includes(id) ? `/og/lesson-${id}.png` : undefined);
const minnaImage = (n: number) => (ogImages.minna.includes(n) ? `/og/minna-${n}.png` : undefined);
const testImage = (id: number) => (ogImages.tests.includes(id) ? `/og/test-${id}.png` : undefined);
const testPath = (id: number) => `/tests?de=${id}`;
const imageLevels = (ogImages as { levels?: string[] }).levels ?? [];
const ownKanji = new Set((ogImages as { kanji?: string[] }).kanji ?? []);
const kanjiLevelImage = (level: string) => (imageLevels.includes(level) ? `/og/kanji-level-${level}.png` : undefined);
const vocabImage = (level: string) => (imageLevels.includes(level) ? `/og/vocab-level-${level}.png` : undefined);
// A kanji's own image (N5–N3), else its level's.
const kanjiImage = (char: string, level: string) =>
  ownKanji.has(char) ? `/og/kanji-${char.codePointAt(0)!.toString(16).padStart(5, '0')}.png` : kanjiLevelImage(level);
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
type Kind = 'grammar' | 'kanji';
const KIND = {
  grammar: { root: '/ngu-phap', param: 'mau', label: 'Ngữ pháp' },
  kanji: { root: '/kanji', param: 'chu', label: 'Kanji' },
} as const;
const levelPath = (kind: Kind, level: string) => (level === 'N5' ? KIND[kind].root : `${KIND[kind].root}?cap=${level}`);
const itemPath = (kind: Kind, item: Pick<ReferenceItem, 'id' | 'name'>) =>
  kind === 'grammar' ? `/ngu-phap?mau=${item.id}` : `/kanji?chu=${encodeURIComponent(item.name)}`;
const VOCAB_ROOT = '/tu-vung';
const vocabLevelPath = (level: string) => (level === 'N5' ? VOCAB_ROOT : `${VOCAB_ROOT}?cap=${level}`);
export const wordPath = (word: string) => `${VOCAB_ROOT}?tu=${encodeURIComponent(word)}`;
const WORD_TYPES: Record<string, string> = {
  NOUN: 'Danh từ',
  VERB: 'Động từ',
  ADJECTIVE: 'Tính từ',
  ADVERB: 'Trạng từ',
  PARTICLE: 'Trợ từ',
  PRONOUN: 'Đại từ',
  PHRASE: 'Cụm từ',
  EXPRESSION: 'Cách nói',
};

// The two kana tables as readable text, for the alphabet page.
function kanaBody() {
  const table = (name: string, letters: { char: string; rom: string }[]) =>
    `<section><h2>Bảng chữ ${name}</h2><ul>${letters
      .filter(k => k.rom)
      .map(k => `<li>${escape(k.char)}: ${escape(k.rom)}</li>`)
      .join('')}</ul></section>`;
  return [
    '<h1>Bảng chữ cái tiếng Nhật: Hiragana và Katakana</h1>',
    '<p>Tiếng Nhật dùng ba loại chữ: Hiragana, Katakana và Kanji. Người mới bắt đầu học Hiragana trước, rồi Katakana, mỗi bảng 46 chữ.</p>',
    table('Hiragana', hiragana),
    table('Katakana', katakana),
  ].join('');
}

// The games page as readable text.
function gamesBody() {
  return [
    '<h1>Trò chơi tiếng Nhật</h1>',
    '<p>Ôn Kanji, từ vựng và ngữ pháp JLPT N5–N1 bằng trò chơi, miễn phí và không cần tài khoản.</p>',
    '<h2>Chinh phục Phú Sĩ</h2><p>Chọn cấp N5–N1 rồi leo 15 bậc qua ba chặng khó dần: nghĩa của từ và mẫu ngữ pháp, cách đọc từ và âm On, rồi âm Kun và các bài cuối cấp. Có trạm nghỉ ở bậc 5 và bậc 10 và ba quyền trợ giúp. Leo tới đỉnh thì thử cấp cao hơn.</p>',
    '<h2>Thách đấu bạn bè</h2><p>Trả lời 10 câu có tính giờ rồi gửi link qua Zalo hoặc Messenger. Bạn bè trả lời đúng 10 câu đó và thấy ngay ai thắng.</p>',
    '<h2>Bảng xếp hạng tuần và nhóm học</h2><p>Điểm cộng dồn từ thứ Hai đến Chủ nhật. Tạo nhóm cho lớp học hoặc nhóm bạn để thi đua riêng.</p>',
  ].join('');
}
/** A shared challenge link (/tro-choi?thach=2.N5.8.74.…​.Name) previews as the challenge itself. */
function challengePage(raw: string | null): Omit<Page, 'path'> | null {
  const [version, level, score, , questions, ...rest] = (raw ?? '').split('.');
  const name = rest.join('.').trim().slice(0, 24) || 'Một người bạn';
  // Version 2 is the link the games write now (games/questions.ts VERSION).
  if (version !== '2' || !/^N[1-5]$/.test(level) || !/^(10|\d)$/.test(score) || !questions) return null;
  return {
    title: `${name} thách bạn đấu tiếng Nhật ${level}: ${score}/10 câu — ${SITE}`,
    description: `${name} trả lời đúng ${score}/10 câu tiếng Nhật ${level}. Nhận lời thách đấu: trả lời đúng 10 câu đó, có tính giờ, xem ai thắng.`,
    noindex: true,
  };
}

const STATIC: Record<string, Omit<Page, 'path'>> = {
  '/tro-choi': {
    title: 'Trò chơi học tiếng Nhật: leo núi Phú Sĩ, thách đấu bạn bè — LearnJP',
    description:
      'Ôn Kanji, từ vựng và ngữ pháp N5–N1 bằng trò chơi miễn phí: leo núi Phú Sĩ theo cấp độ, thách đấu bạn bè qua link và bảng xếp hạng tuần.',
  },
  '/minna': {
    title: 'Minna no Nihongo sơ cấp 1 và 2: 50 bài từ vựng, ngữ pháp, hội thoại — LearnJP',
    description:
      'Học 50 bài theo phạm vi ngữ pháp của giáo trình Minna no Nihongo sơ cấp 1 (N5) và sơ cấp 2 (N4): từ vựng, ngữ pháp giải thích tiếng Việt, hội thoại, luyện nghe và bài tập.',
  },
  '/tests': {
    title: 'Đề thi thử JLPT N5, N4, N3 có giải thích — LearnJP',
    description:
      'Làm đề thi thử JLPT miễn phí theo đúng bốn phần: từ vựng, ngữ pháp, đọc hiểu, nghe hiểu. Bấm giờ, chấm điểm và xem giải thích từng câu.',
  },
  '/dictionary': {
    title: 'Từ điển Nhật – Việt: tra nghĩa, cách đọc, ví dụ — LearnJP',
    description: 'Tra từ tiếng Nhật sang tiếng Việt: nghĩa, cách đọc Hiragana, Hán tự và câu ví dụ.',
  },
  '/writing': {
    title: 'Bảng chữ cái tiếng Nhật Hiragana, Katakana: cách đọc, thứ tự nét, tập viết — LearnJP',
    description:
      'Bảng chữ cái tiếng Nhật đầy đủ 46 chữ Hiragana và 46 chữ Katakana kèm cách đọc, hoạt hình thứ tự nét, ô tập viết tay và bài kiểm tra nhanh. Miễn phí cho người mới bắt đầu.',
  },
  '/review': {
    title: 'Ôn tập hôm nay — LearnJP',
    description: 'Ôn từ vựng và Hán tự đúng lúc sắp quên với thẻ ghi nhớ lặp lại ngắt quãng.',
    noindex: true,
  },
  '/translate': {
    title: 'Dịch văn bản tiếng Nhật — LearnJP',
    description: 'Dịch câu tiếng Nhật sang tiếng Việt để tham khảo.',
    noindex: true,
  },
  '/admin': { title: 'Quản trị — LearnJP', description: 'Quản trị nội dung.', noindex: true },
  '/about': {
    title: 'Giới thiệu LearnJP',
    description: 'LearnJP là khóa học tiếng Nhật miễn phí cho người Việt, từ JLPT N5 đến N1.',
  },
  '/privacy': {
    title: 'Quyền riêng tư — LearnJP',
    description: 'LearnJP thu thập những dữ liệu nào và dùng chúng ra sao.',
  },
};

const escape = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
const clip = (text: string, max = 160) => {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
};
// Some meanings are stored as "english / tiếng Việt"; learners read the Vietnamese part. A slash
// between Vietnamese alternatives ("làm / không làm") is part of the meaning and stays.
export const vietnamese = (meaning: unknown) => {
  const text = String(meaning ?? '');
  const i = text.indexOf(' / ');
  return i !== -1 && /^[\x20-\x7e]+$/.test(text.slice(0, i)) && /[a-z]/i.test(text.slice(0, i))
    ? text.slice(i + 3)
    : text;
};
const lessonPath = (id: number) => `/learning?moduleId=${id}`;
const hanViet = hanVietTable as Record<string, string>;
// Sino-Vietnamese readings of the kanji in a word, upper-cased ("新生活" → "TÂN SINH HOẠT").
export const hanVietOf = (text: unknown) =>
  [...String(text ?? '')]
    .map(c => hanViet[c]?.toLocaleUpperCase('vi'))
    .filter(Boolean)
    .join(' ');

function courseList(modules: Row[]) {
  const levels = [...new Set(modules.map(m => m.level.level as string))];
  return levels
    .map(level => {
      const items = modules
        .filter(m => m.level.level === level)
        .map(
          m =>
            `<li><a href="${lessonPath(m.id)}">Bài ${escape(m.unitNumber)}: ${escape(m.title)}</a> — ${m._count.vocabulary} từ vựng, ${m._count.kanji} Hán tự, ${m._count.grammarPatterns} mẫu ngữ pháp</li>`,
        )
        .join('');
      return `<section><h2>Tiếng Nhật ${escape(level)}</h2><ul>${items}</ul></section>`;
    })
    .join('');
}

function lessonBody(lesson: Row) {
  const level = escape(lesson.level?.level);
  const vocab = (lesson.vocabulary as Row[])
    .map(
      v =>
        `<li><a href="${wordPath(String(v.japanese).trim())}" lang="ja">${escape(v.japanese)}</a>${v.hiragana && v.hiragana !== v.japanese ? ` (<span lang="ja">${escape(v.hiragana)}</span>)` : ''}${hanVietOf(v.japanese) ? ` [${escape(hanVietOf(v.japanese))}]` : ''}: ${escape(vietnamese(v.english))}</li>`,
    )
    .join('');
  const kanji = (lesson.kanji as Row[])
    .map(
      k =>
        `<li><a href="${itemPath('kanji', { id: k.id, name: k.character })}" lang="ja">${escape(k.character)}</a>${hanVietOf(k.character) ? ` (Hán Việt: ${escape(hanVietOf(k.character))})` : ''}: ${escape(vietnamese(k.meaning))} — On: <span lang="ja">${escape(k.onyomi)}</span>, Kun: <span lang="ja">${escape(k.kunyomi)}</span></li>`,
    )
    .join('');
  const grammar = (lesson.grammarPatterns as Row[])
    .map(g => {
      const example = (g.examples as Row[])[0];
      return `<li><h3 lang="ja"><a href="${itemPath('grammar', { id: g.id, name: g.pattern })}">${escape(g.pattern)}</a></h3><p>${escape(vietnamese(g.meaning))}</p>${g.explanation ? `<p>${escape(clip(String(g.explanation), 400))}</p>` : ''}${example ? `<p><span lang="ja">${escape(example.japanese)}</span> — ${escape(vietnamese(example.english))}</p>` : ''}</li>`;
    })
    .join('');
  return [
    `<p><a href="/learning">Lộ trình</a> › ${level}</p>`,
    `<h1>${level} · Bài ${escape(lesson.unitNumber)}: ${escape(lesson.title)}</h1>`,
    lesson.titleJp ? `<p lang="ja">${escape(lesson.titleJp)}</p>` : '',
    lesson.description ? `<p>${escape(lesson.description)}</p>` : '',
    grammar ? `<section><h2>Ngữ pháp</h2><ul>${grammar}</ul></section>` : '',
    vocab ? `<section><h2>Từ vựng</h2><ul>${vocab}</ul></section>` : '',
    kanji ? `<section><h2>Hán tự</h2><ul>${kanji}</ul></section>` : '',
  ].join('');
}

function lessonDescription(lesson: Row) {
  const patterns = (lesson.grammarPatterns as Row[]).map(g => g.pattern).slice(0, 2);
  const counts = `${lesson.vocabulary.length} từ vựng, ${lesson.kanji.length} Hán tự, ${lesson.grammarPatterns.length} mẫu ngữ pháp`;
  return clip(
    `Bài học tiếng Nhật ${lesson.level?.level}: ${lesson.title}. ${counts}${patterns.length ? ` (${patterns.join(', ')})` : ''}, hội thoại, nghe, đọc và bài kiểm tra có giải thích. Miễn phí.`,
  );
}

// schema.org data. Addresses are written as paths; renderShell adds the site origin.
const breadcrumbs = (...items: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: path })),
});
const learningResource = (name: string, description: string, level: string, path: string) => ({
  '@type': 'LearningResource',
  name,
  description,
  url: path,
  educationalLevel: `JLPT ${level}`,
  inLanguage: 'vi',
  teaches: 'Tiếng Nhật',
  isAccessibleForFree: true,
});

// The site itself, named once and referred to by id.
const ORGANIZATION = {
  '@type': 'Organization',
  '@id': '/#organization',
  name: SITE,
  url: '/',
  logo: '/icon-512.png',
  description: 'Khóa học tiếng Nhật miễn phí cho người Việt, từ JLPT N5 đến N1.',
};
const ORG_REF = { '@id': '/#organization' };
// One free online course per JLPT level, listed in full on a single page (the course path).
function courseItems(modules: Row[]) {
  const levels = LEVELS.filter(level => modules.some(m => m.level.level === level));
  return {
    '@type': 'ItemList',
    itemListElement: levels.map((level, i) => {
      const lessons = modules.filter(m => m.level.level === level);
      const sum = (key: string) => lessons.reduce((n, m) => n + Number(m._count?.[key] ?? 0), 0);
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Course',
          name: `Tiếng Nhật JLPT ${level}`,
          description: `${lessons.length} bài học tiếng Nhật ${level} cho người Việt: ${sum('vocabulary')} từ vựng, ${sum('kanji')} Hán tự, ${sum('grammarPatterns')} mẫu ngữ pháp, hội thoại, nghe, đọc và bài kiểm tra sau mỗi bài.`,
          provider: ORG_REF,
          inLanguage: 'vi',
          educationalLevel: `JLPT ${level}`,
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND', category: 'Free' },
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'Online',
            courseWorkload: `PT${Math.max(1, Math.round((lessons.length * 40) / 60))}H`,
          },
        },
      };
    }),
  };
}
const STATIC_CRUMBS: Record<string, string> = {
  '/tests': 'Đề thi thử',
  '/dictionary': 'Từ điển',
  '/writing': 'Bảng chữ cái',
  '/tro-choi': 'Trò chơi',
  '/about': 'Giới thiệu',
  '/privacy': 'Quyền riêng tư',
};

const minnaLessonPath = (n: number) => `/minna?bai=${n}`;
const minnaBookPath = (book: MinnaBook) => (book === 1 ? '/minna' : '/minna?quyen=2');

function minnaListPage(book: MinnaBook): Page {
  const { label, level, first, last } = minnaBooks[book];
  const other: MinnaBook = book === 1 ? 2 : 1;
  const items = minnaLessons
    .filter(m => minnaBookOf(m.n) === book)
    .map(
      m =>
        `<li><a href="${minnaLessonPath(m.n)}">Bài ${m.n}: ${escape(m.title)}</a> — <span lang="ja">${escape(m.titleJp)}</span></li>`,
    )
    .join('');
  const path = minnaBookPath(book);
  return {
    ...(book === 1
      ? STATIC['/minna']
      : {
          title: `Minna no Nihongo ${label}: bài ${first}–${last} từ vựng, ngữ pháp (${level}) — ${SITE}`,
          description: `Học bài ${first}–${last} theo phạm vi ngữ pháp Minna no Nihongo ${label} (${level}): từ vựng, ngữ pháp giải thích tiếng Việt, hội thoại, luyện nghe và bài tập.`,
        }),
    path,
    body: `<h1>Minna no Nihongo ${label} (${level}): bài ${first}–${last}</h1><ul>${items}</ul><p><a href="${minnaBookPath(other)}">Xem ${minnaBooks[other].label}</a></p>`,
    jsonLd: [breadcrumbs(['Trang chủ', '/'], [`Minna no Nihongo ${label}`, path])],
  };
}

async function minnaLessonPage(n: number): Promise<Page | null> {
  const meta = minnaLessons.find(m => m.n === n);
  const lesson = meta && (await loadMinnaLesson(n));
  if (!meta || !lesson) return null;
  const book = minnaBookOf(n);
  const { label, level } = minnaBooks[book];
  const path = minnaLessonPath(n);
  const name = `Minna no Nihongo bài ${n}: ${meta.title}`;
  const description = clip(
    `${name} (${level}). ${lesson.vocab.length} từ vựng, ${lesson.grammar.length} mẫu ngữ pháp (${meta.focus.slice(0, 2).join(', ')}), hội thoại, luyện nghe và bài tập. Miễn phí.`,
  );
  const ja = (text: string) => `<span lang="ja">${escape(plainText(text))}</span>`;
  const grammar = lesson.grammar
    .map(
      g =>
        `<li><h3>${escape(g.pattern)}</h3><p>${escape(g.meaning)}</p><p>${escape(g.explain)}</p><ul>${g.examples.map(([jp, vi]) => `<li>${ja(jp)} — ${escape(vi)}</li>`).join('')}</ul></li>`,
    )
    .join('');
  const vocab = lesson.vocab
    .map(
      ([form, kana, meaning]) =>
        `<li>${ja(form)}${kana ? ` (<span lang="ja">${escape(kana)}</span>)` : ''}${hanVietOf(form) ? ` [${escape(hanVietOf(form))}]` : ''}: ${escape(meaning)}</li>`,
    )
    .join('');
  const kaiwa = lesson.kaiwa.lines.map(([who, jp, vi]) => `<li>${ja(who)}: ${ja(jp)} — ${escape(vi)}</li>`).join('');
  const nav = [n - 1, n + 1]
    .filter(m => minnaLessons.some(l => l.n === m))
    .map(m => `<a href="${minnaLessonPath(m)}">Bài ${m}</a>`)
    .join(' · ');
  return {
    title: `${name} — Từ vựng, ngữ pháp | ${SITE}`,
    description,
    path,
    image: minnaImage(n),
    body: [
      `<p><a href="${minnaBookPath(book)}">Minna no Nihongo ${label}</a> › Bài ${n}</p>`,
      `<h1>${escape(name)}</h1>`,
      `<p lang="ja">${escape(meta.titleJp)}</p>`,
      `<section><h2>Ngữ pháp</h2><ul>${grammar}</ul></section>`,
      `<section><h2>Từ vựng</h2><ul>${vocab}</ul></section>`,
      `<section><h2>Hội thoại: ${escape(plainText(lesson.kaiwa.title))}</h2><ul>${kaiwa}</ul></section>`,
      `<p>${nav}</p>`,
    ].join(''),
    jsonLd: [
      learningResource(name, description, level, path),
      breadcrumbs(['Trang chủ', '/'], [`Minna no Nihongo ${label}`, minnaBookPath(book)], [`Bài ${n}`, path]),
    ],
  };
}

// A list of every grammar pattern or kanji of one level, grouped by lesson.
async function referenceList(kind: Kind, level: string, content: Content): Promise<Page> {
  const all = await content.reference(kind);
  const items = all.filter(r => r.level === level);
  const { label } = KIND[kind];
  const path = levelPath(kind, level);
  const name = kind === 'grammar' ? `Ngữ pháp tiếng Nhật ${level}` : `Kanji ${level}`;
  const units = [...new Set(items.map(r => r.unitNumber))];
  const groups = units
    .map(unit => {
      const list = items
        .filter(r => r.unitNumber === unit)
        .map(
          r =>
            `<li><a href="${itemPath(kind, r)}" lang="ja">${escape(r.name)}</a>: ${escape(vietnamese(r.meaning))}</li>`,
        )
        .join('');
      return `<section><h2><a href="${lessonPath(items.find(r => r.unitNumber === unit)!.moduleId)}">${level} Bài ${unit}</a></h2><ul>${list}</ul></section>`;
    })
    .join('');
  const others = LEVELS.filter(l => l !== level && all.some(r => r.level === l))
    .map(l => `<a href="${levelPath(kind, l)}">${label} ${l}</a>`)
    .join(' · ');
  return {
    title:
      kind === 'grammar'
        ? `${name}: ${items.length} mẫu câu có giải thích và ví dụ — ${SITE}`
        : `${name}: ${items.length} chữ Hán với âm Hán Việt, cách đọc, ví dụ — ${SITE}`,
    description:
      kind === 'grammar'
        ? `Tổng hợp ${items.length} mẫu ngữ pháp ${level} theo từng bài: ý nghĩa, cách dùng giải thích bằng tiếng Việt và câu ví dụ. Miễn phí.`
        : `${items.length} chữ Kanji ${level} theo từng bài: âm Hán Việt, âm On, âm Kun, số nét và từ ví dụ. Miễn phí.`,
    path,
    image: kind === 'kanji' ? kanjiLevelImage(level) : undefined,
    body: `<h1>${escape(name)}</h1><p>${others}</p>${groups}`,
    jsonLd: [breadcrumbs(['Trang chủ', '/'], [`${label} ${level}`, path])],
  };
}

// —— Shadowing: a level's dialogues, and one dialogue line by line ——
const SHADOWING_ROOT = '/shadowing';
const shadowingLevelPath = (level: string) => (level === 'N5' ? SHADOWING_ROOT : `${SHADOWING_ROOT}?cap=${level}`);
export const dialoguePath = (id: number) => `${SHADOWING_ROOT}?bai=${id}`;
async function shadowingList(level: string, content: Content): Promise<Page> {
  const items = await content.dialogues(level);
  const path = shadowingLevelPath(level);
  const name = `Luyện shadowing tiếng Nhật ${level}`;
  const lines = items.reduce((n, d) => n + d.lines.length, 0);
  const units = [...new Set(items.map(d => d.unitNumber))];
  const groups = units
    .map(unit => {
      const group = items.filter(d => d.unitNumber === unit);
      const list = group
        .map(d => `<li><a href="${dialoguePath(d.id)}">${escape(d.title)}</a> (${d.lines.length} câu)</li>`)
        .join('');
      return `<section><h2><a href="${lessonPath(group[0].moduleId)}">${level} Bài ${unit}: ${escape(group[0].lessonTitle)}</a></h2><ul>${list}</ul></section>`;
    })
    .join('');
  const others = LEVELS.filter(l => l !== level)
    .map(l => `<a href="${shadowingLevelPath(l)}">Shadowing ${l}</a>`)
    .join(' · ');
  return {
    title: `${name}: ${items.length} bài hội thoại có âm thanh từng câu — ${SITE}`,
    description: `${items.length} bài hội thoại ${level} (${lines} câu) để luyện shadowing: nghe từng câu, nói theo, ẩn chữ dần và ghi âm giọng mình để so sánh. Miễn phí.`,
    path,
    body: `<h1>${escape(name)}</h1><p>Shadowing là nghe một câu rồi nói lại theo đúng nhịp và ngữ điệu của người đọc. Chọn một bài hội thoại để bắt đầu.</p><p>${others}</p>${groups}`,
    jsonLd: [breadcrumbs(['Trang chủ', '/'], [`Shadowing ${level}`, path])],
  };
}
function dialoguePage(d: Dialogue): Page {
  const path = dialoguePath(d.id);
  const name = `Shadowing ${d.level}: ${d.title}`;
  const description = clip(
    `Luyện shadowing hội thoại tiếng Nhật ${d.level} "${d.title}" (${d.level} Bài ${d.unitNumber}): ${d.lines.length} câu có âm thanh, cách đọc và nghĩa tiếng Việt.${d.context ? ' ' + d.context : ''}`,
  );
  const lines = d.lines
    .map(
      l =>
        `<li><strong>${escape(l.speaker)}</strong>: <span lang="ja">${escape(l.japanese)}</span>${l.hiragana && l.hiragana !== l.japanese ? ` (<span lang="ja">${escape(l.hiragana)}</span>)` : ''}${l.translation ? ` — ${escape(l.translation)}` : ''}</li>`,
    )
    .join('');
  return {
    title: `${name} — hội thoại có âm thanh | ${SITE}`,
    description,
    path,
    body: [
      `<p><a href="${shadowingLevelPath(d.level)}">Shadowing ${escape(d.level)}</a> › <a href="${lessonPath(d.moduleId)}">${escape(d.level)} Bài ${d.unitNumber}</a></p>`,
      `<h1>${escape(name)}</h1>`,
      d.context ? `<p>${escape(d.context)}</p>` : '',
      `<ol>${lines}</ol>`,
    ].join(''),
    jsonLd: [
      learningResource(name, description, d.level, path),
      breadcrumbs(['Trang chủ', '/'], [`Shadowing ${d.level}`, shadowingLevelPath(d.level)], [d.title, path]),
    ],
  };
}

// One grammar pattern or kanji. Pages of repeats (review lessons) point their canonical URL at the
// lesson that teaches it first.
async function referenceItem(kind: Kind, raw: string, content: Content): Promise<Page | null> {
  const all = await content.reference(kind);
  let entry: ReferenceItem | undefined;
  let item: Row;
  try {
    if (kind === 'grammar') {
      if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
      item = (await content.items('grammar', new URLSearchParams(), Number(raw))).data as Row;
      entry = all.find(r => r.name === String(item.pattern).trim());
      // A repeat shows the lesson that teaches the pattern first, as its canonical page does.
      if (entry && entry.id !== item.id)
        item = (await content.items('grammar', new URLSearchParams(), entry.id)).data as Row;
    } else {
      entry = all.find(r => r.name === raw);
      if (!entry) return null;
      item = (await content.items('kanji', new URLSearchParams(), entry.id)).data as Row;
    }
  } catch (error) {
    if (isUnexpected(error)) throw error; // the database failed: not the same as "no such page"
    return null;
  }
  if (!entry) return null;
  const { label } = KIND[kind];
  const path = itemPath(kind, entry);
  const siblings = all.filter(r => r.level === entry.level);
  const at = siblings.indexOf(entry);
  const nav = [
    [siblings[at - 1], '← '],
    [siblings[at + 1], ''],
  ]
    .filter(([r]) => r)
    .map(([r, arrow]) => {
      const other = r as ReferenceItem;
      return `<a href="${itemPath(kind, other)}">${arrow}<span lang="ja">${escape(other.name)}</span>${arrow ? '' : ' →'}</a>`;
    })
    .join(' · ');
  const lesson = `<p>Học trong bài: <a href="${lessonPath(entry.moduleId)}">${escape(entry.level)} Bài ${entry.unitNumber}: ${escape(item.module?.title ?? '')}</a></p>`;
  const crumbs = breadcrumbs(
    ['Trang chủ', '/'],
    [`${label} ${entry.level}`, levelPath(kind, entry.level)],
    [entry.name, path],
  );
  if (kind === 'grammar') {
    const sameLesson = all.filter(r => r.moduleId === entry.moduleId && r !== entry);
    const meaning = vietnamese(item.meaning);
    const examples = (item.examples as Row[])
      .map(
        e =>
          `<li><span lang="ja">${escape(e.japanese)}</span>${e.romaji ? ` (${escape(e.romaji)})` : ''} — ${escape(vietnamese(e.english))}</li>`,
      )
      .join('');
    const name = `Ngữ pháp ${entry.name} (${entry.level})`;
    const description = clip(`${entry.name}: ${meaning}. ${item.explanation ?? ''}`);
    return {
      title: `${name}: ${meaning} — cách dùng, ví dụ | ${SITE}`,
      description,
      path,
      body: [
        `<p><a href="${levelPath(kind, entry.level)}">Ngữ pháp ${escape(entry.level)}</a> › <span lang="ja">${escape(entry.name)}</span></p>`,
        `<h1><span lang="ja">${escape(entry.name)}</span>: ${escape(meaning)}</h1>`,
        item.explanation ? `<section><h2>Cách dùng</h2><p>${escape(item.explanation)}</p></section>` : '',
        examples ? `<section><h2>Ví dụ</h2><ul>${examples}</ul></section>` : '',
        sameLesson.length
          ? `<section><h2>Mẫu khác trong bài</h2><ul>${sameLesson.map(r => `<li><a href="${itemPath(kind, r)}" lang="ja">${escape(r.name)}</a>: ${escape(vietnamese(r.meaning))}</li>`).join('')}</ul></section>`
          : '',
        lesson,
        `<p>${nav}</p>`,
      ].join(''),
      jsonLd: [learningResource(name, description, entry.level, path), crumbs],
    };
  }
  const hanViet = hanVietOf(entry.name);
  const meaning = vietnamese(String(item.meaning ?? '').replace(/^[^—]*—\s*/, ''));
  const words = ((item.exampleWords as Row[] | null) ?? [])
    .map(w => `<li><span lang="ja">${escape(w.jp)}</span> — ${escape(w.en)}</li>`)
    .join('');
  const courseWords = (await content.kanjiWords(entry.name).catch(() => []))
    .map(
      ([word, reading, wordMeaning, level]) =>
        `<li><a href="${wordPath(word)}" lang="ja">${escape(word)}</a>${reading && reading !== word ? ` (<span lang="ja">${escape(reading)}</span>)` : ''}: ${escape(vietnamese(wordMeaning))} — ${escape(level)}</li>`,
    )
    .join('');
  // Every kanji page, N1 ones too, gets more than a line: a plain summary from its own data, the
  // other kanji of its lesson and the kanji read with the same Hán Việt sound.
  const kanjiMeaning = (r: ReferenceItem) => vietnamese(String(r.meaning ?? '').replace(/^[^—]*—\s*/, ''));
  const kanjiLink = (r: ReferenceItem) => {
    const sound = hanVietOf(r.name);
    return `<li><a href="${itemPath(kind, r)}" lang="ja">${escape(r.name)}</a>${sound ? ` (${escape(sound)})` : ''}: ${escape(kanjiMeaning(r))} — ${escape(r.level)}</li>`;
  };
  const sameLesson = all.filter(r => r.moduleId === entry.moduleId && r !== entry).slice(0, 20);
  const sameSound = hanViet ? all.filter(r => r !== entry && hanVietOf(r.name) === hanViet).slice(0, 12) : [];
  const summary = [
    `Chữ <span lang="ja">${escape(entry.name)}</span>${hanViet ? ` có âm Hán Việt là ${escape(hanViet)},` : ''} nghĩa là ${escape(meaning)}.`,
    item.onyomi ? ` Âm On (cách đọc theo âm Hán) là <span lang="ja">${escape(item.onyomi)}</span>.` : '',
    item.kunyomi ? ` Âm Kun (cách đọc thuần Nhật) là <span lang="ja">${escape(item.kunyomi)}</span>.` : '',
    item.strokeCount ? ` Chữ được viết với ${escape(item.strokeCount)} nét` : '',
    item.strokeCount && item.radical
      ? `, thuộc bộ <span lang="ja">${escape(item.radical)}</span>.`
      : item.strokeCount
        ? '.'
        : '',
    ` Đây là Kanji cấp JLPT ${escape(entry.level)}, học trong ${escape(entry.level)} Bài ${entry.unitNumber}.`,
  ].join('');
  const name = `Kanji ${entry.name}${hanViet ? ` (${hanViet})` : ''}`;
  const description = clip(
    `Chữ ${entry.name}${hanViet ? `, âm Hán Việt ${hanViet}` : ''}: ${meaning}. Âm On ${item.onyomi || '—'}, âm Kun ${item.kunyomi || '—'}${item.strokeCount ? `, ${item.strokeCount} nét` : ''}. Kanji ${entry.level}.`,
  );
  return {
    title: `${name}: ${meaning} — cách đọc, ví dụ | ${SITE}`,
    description,
    path,
    image: kanjiImage(entry.name, entry.level),
    body: [
      `<p><a href="${levelPath(kind, entry.level)}">Kanji ${escape(entry.level)}</a> › <span lang="ja">${escape(entry.name)}</span></p>`,
      `<h1><span lang="ja">${escape(entry.name)}</span>${hanViet ? ` — ${escape(hanViet)}` : ''}: ${escape(meaning)}</h1>`,
      `<ul><li>Âm On: <span lang="ja">${escape(item.onyomi || '—')}</span></li><li>Âm Kun: <span lang="ja">${escape(item.kunyomi || '—')}</span></li>${item.strokeCount ? `<li>Số nét: ${escape(item.strokeCount)}</li>` : ''}${item.radical ? `<li>Bộ: <span lang="ja">${escape(item.radical)}</span></li>` : ''}</ul>`,
      words ? `<section><h2>Từ ví dụ</h2><ul>${words}</ul></section>` : '',
      courseWords ? `<section><h2>Từ vựng có chữ ${escape(entry.name)}</h2><ul>${courseWords}</ul></section>` : '',
      `<p>${summary}</p>`,
      sameLesson.length
        ? `<section><h2>Kanji khác trong bài</h2><ul>${sameLesson.map(kanjiLink).join('')}</ul></section>`
        : '',
      sameSound.length
        ? `<section><h2>Kanji cùng âm Hán Việt ${escape(hanViet)}</h2><ul>${sameSound.map(kanjiLink).join('')}</ul></section>`
        : '',
      lesson,
      `<p>${nav}</p>`,
    ].join(''),
    jsonLd: [learningResource(name, description, entry.level, path), crumbs],
  };
}

// A level's words, grouped by lesson.
// The N1 list has about 3,600 words: the rendered page is kept at the edge so a visit parses one
// string instead of rebuilding it.
function vocabList(level: string, content: Content): Promise<Page> {
  return content.remember(`page:vocab:${level}`, () => renderVocabList(level, content), true);
}
async function renderVocabList(level: string, content: Content): Promise<Page> {
  const items = await content.vocabulary(level);
  const path = vocabLevelPath(level);
  const name = `Từ vựng tiếng Nhật ${level}`;
  const units = [...new Set(items.map(r => r.unitNumber))];
  const groups = units
    .map(unit => {
      const group = items.filter(r => r.unitNumber === unit);
      const list = group
        .map(
          (r: VocabItem) =>
            `<li><a href="${wordPath(String(r.name).trim())}" lang="ja">${escape(r.name)}</a>${r.reading && r.reading !== r.name ? ` (<span lang="ja">${escape(r.reading)}</span>)` : ''}: ${escape(vietnamese(r.meaning))}</li>`,
        )
        .join('');
      return `<section><h2><a href="${lessonPath(group[0].moduleId)}">${level} Bài ${unit}</a></h2><ul>${list}</ul></section>`;
    })
    .join('');
  const others = LEVELS.filter(l => l !== level)
    .map(l => `<a href="${vocabLevelPath(l)}">Từ vựng ${l}</a>`)
    .join(' · ');
  return {
    title: `${name}: ${items.length} từ có cách đọc, nghĩa và ví dụ — ${SITE}`,
    description: `${items.length} từ vựng ${level} theo từng bài: cách đọc Hiragana, âm Hán Việt, nghĩa tiếng Việt và câu ví dụ. Miễn phí.`,
    path,
    image: vocabImage(level),
    body: `<h1>${escape(name)}</h1><p>${others}</p>${groups}`,
    jsonLd: [breadcrumbs(['Trang chủ', '/'], [`Từ vựng ${level}`, path])],
  };
}

// One word: its readings and meanings in every lesson that teaches it, its kanji and its lesson.
async function wordPage(raw: string, content: Content): Promise<Page | null> {
  const text = raw.trim();
  if (!text || text.length > 40) return null;
  const entry = await content.word(text);
  if (!entry) return null;
  const [first] = entry.senses;
  const path = wordPath(text);
  const reading = first.reading && first.reading !== text ? first.reading : '';
  const meaning = vietnamese(first.meaning);
  const hanViet = hanVietOf(text);
  const ja = (value: unknown) => `<span lang="ja">${escape(value)}</span>`;
  const senses = entry.senses
    .map(
      s =>
        `<li>${s.reading && s.reading !== text ? `${ja(s.reading)} ` : ''}(${escape(s.romaji)})${WORD_TYPES[s.type] ? `, ${escape(WORD_TYPES[s.type])}` : ''}: ${escape(vietnamese(s.meaning))} — <a href="${lessonPath(s.moduleId)}">${escape(s.level)} Bài ${s.unitNumber}</a></li>`,
    )
    .join('');
  const examples = entry.senses
    .filter(s => s.exampleJp)
    .map(s => `<li>${ja(s.exampleJp)}${s.exampleEn ? ` — ${escape(vietnamese(s.exampleEn))}` : ''}</li>`)
    .join('');
  const kanji = entry.kanji
    .map(
      k =>
        `<li><a href="${itemPath('kanji', { id: 0, name: k.name })}" lang="ja">${escape(k.name)}</a>${hanVietOf(k.name) ? ` (${escape(hanVietOf(k.name))})` : ''}: ${escape(vietnamese(String(k.meaning).replace(/^[^—]*—\s*/, '')))}</li>`,
    )
    .join('');
  const at = entry.lesson.indexOf(text);
  const nav = [
    [entry.lesson[at - 1], '← '],
    [entry.lesson[at + 1], ''],
  ]
    .filter(([w]) => w)
    .map(([w, arrow]) => `<a href="${wordPath(w!)}">${arrow}${ja(w)}${arrow ? '' : ' →'}</a>`)
    .join(' · ');
  const others = entry.lesson
    .filter(w => w !== text)
    .map(w => `<li><a href="${wordPath(w)}" lang="ja">${escape(w)}</a></li>`)
    .join('');
  const name = `${text}${reading ? ` (${reading})` : ''}`;
  const description = clip(
    `${text}${reading ? ` đọc là ${reading} (${first.romaji})` : ` (${first.romaji})`}${hanViet ? `, Hán Việt ${hanViet}` : ''}, nghĩa: ${meaning}.${first.exampleJp ? ` Ví dụ: ${first.exampleJp}${first.exampleEn ? ` — ${vietnamese(first.exampleEn)}` : ''}` : ''} Từ vựng ${first.level} bài ${first.unitNumber}.`,
  );
  return {
    title: `${name} nghĩa là gì? ${clip(meaning, 60)} — cách đọc, ví dụ | ${SITE}`,
    description,
    path,
    image: vocabImage(first.level),
    body: [
      `<p><a href="${vocabLevelPath(first.level)}">Từ vựng ${escape(first.level)}</a> › ${ja(text)}</p>`,
      `<h1>${ja(text)}${reading ? ` (${ja(reading)})` : ''}: ${escape(meaning)}</h1>`,
      `<ul><li>Cách đọc: ${ja(first.reading || text)} (${escape(first.romaji)})</li>${hanViet ? `<li>Hán Việt: ${escape(hanViet)}</li>` : ''}${WORD_TYPES[first.type] ? `<li>Loại từ: ${escape(WORD_TYPES[first.type])}</li>` : ''}</ul>`,
      entry.senses.length > 1 ? `<section><h2>Các nghĩa</h2><ul>${senses}</ul></section>` : '',
      examples ? `<section><h2>Ví dụ</h2><ul>${examples}</ul></section>` : '',
      kanji ? `<section><h2>Chữ Hán trong từ</h2><ul>${kanji}</ul></section>` : '',
      `<p>Học trong bài: <a href="${lessonPath(first.moduleId)}">${escape(first.level)} Bài ${first.unitNumber}: ${escape(first.moduleTitle)}</a></p>`,
      others ? `<section><h2>Từ khác trong bài</h2><ul>${others}</ul></section>` : '',
      nav ? `<p>${nav}</p>` : '',
    ].join(''),
    jsonLd: [
      {
        '@type': 'DefinedTerm',
        name: text,
        description: meaning,
        url: path,
        inDefinedTermSet: {
          '@type': 'DefinedTermSet',
          name: `Từ vựng tiếng Nhật ${first.level}`,
          url: vocabLevelPath(first.level),
        },
      },
      breadcrumbs(['Trang chủ', '/'], [`Từ vựng ${first.level}`, vocabLevelPath(first.level)], [text, path]),
    ],
  };
}

// One mock test, so a shared link shows that test's name and picture.
async function testPage(id: number, content: Content): Promise<Page | null> {
  let test: Row;
  try {
    test = (await content.templates(new URLSearchParams(), id)) as Row;
  } catch (error) {
    if (isUnexpected(error)) throw error; // the database failed: not the same as "no such page"
    return null;
  }
  const parts = (test.sections as Row[]).map(s => String(s.title).split(' — ')[1] ?? s.title);
  const path = testPath(id);
  const description = clip(
    `${test.title}: ${test.totalQuestions} câu, ${test.durationMinutes} phút, gồm ${parts.join(', ').toLocaleLowerCase('vi')}. Làm miễn phí, không cần tài khoản, chấm điểm và giải thích từng câu.`,
  );
  return {
    title: `${test.title}: làm miễn phí, có giải thích | ${SITE}`,
    description,
    path,
    image: testImage(id),
    body: [
      `<p><a href="/tests">Đề thi thử</a> › ${escape(test.level)}</p>`,
      `<h1>${escape(test.title)}</h1>`,
      `<p>${escape(test.description ?? '')}</p>`,
      `<ul>${(test.sections as Row[]).map(s => `<li>${escape(s.title)}: ${s.questions.length} câu, ${s.durationMinutes} phút</li>`).join('')}</ul>`,
    ].join(''),
    jsonLd: [
      learningResource(test.title, description, test.level, path),
      breadcrumbs(['Trang chủ', '/'], ['Đề thi thử', '/tests'], [test.title, path]),
    ],
  };
}

export async function describePage(url: URL, content: Content): Promise<Page> {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/ngu-phap' || path === '/kanji') {
    const kind: Kind = path === '/kanji' ? 'kanji' : 'grammar';
    const raw = url.searchParams.get(KIND[kind].param);
    const missing = { title: `Không tìm thấy trang — ${SITE}`, description: '', path, noindex: true, status: 404 };
    if (raw !== null) return (await referenceItem(kind, raw, content)) ?? missing;
    const level = url.searchParams.get('cap') ?? 'N5';
    if (!LEVELS.includes(level)) return missing;
    return referenceList(kind, level, content);
  }
  if (path === VOCAB_ROOT) {
    const raw = url.searchParams.get('tu');
    const missing = { title: `Không tìm thấy từ này — ${SITE}`, description: '', path, noindex: true, status: 404 };
    if (raw !== null) return (await wordPage(raw, content)) ?? missing;
    const level = url.searchParams.get('cap') ?? 'N5';
    if (!LEVELS.includes(level)) return missing;
    return vocabList(level, content);
  }
  if (path === SHADOWING_ROOT) {
    const raw = url.searchParams.get('bai');
    const missing = {
      title: `Không tìm thấy bài hội thoại — ${SITE}`,
      description: '',
      path,
      noindex: true,
      status: 404,
    };
    if (raw !== null) {
      const d = /^[1-9]\d{0,9}$/.test(raw) ? await content.dialogue(Number(raw)) : null;
      return d ? dialoguePage(d) : missing;
    }
    const level = url.searchParams.get('cap') ?? 'N5';
    if (!LEVELS.includes(level)) return missing;
    return shadowingList(level, content);
  }
  if (path === '/tests' && url.searchParams.has('de')) {
    const raw = url.searchParams.get('de')!;
    const test = /^[1-9]\d{0,9}$/.test(raw) ? await testPage(Number(raw), content) : null;
    return test ?? { title: `Không tìm thấy đề thi — ${SITE}`, description: '', path, noindex: true, status: 404 };
  }
  if (path === '/minna') {
    const raw = url.searchParams.get('bai');
    if (raw === null) return minnaListPage(url.searchParams.get('quyen') === '2' ? 2 : 1);
    const lesson = /^[1-9]\d?$/.test(raw) ? await minnaLessonPage(Number(raw)) : null;
    return lesson ?? { title: `Không tìm thấy bài học — ${SITE}`, description: '', path, noindex: true, status: 404 };
  }
  if (path === '/learning') {
    const raw = url.searchParams.get('moduleId');
    if (raw !== null) {
      if (!/^[1-9]\d{0,9}$/.test(raw)) return { title: DEFAULT_TITLE, description: '', path, noindex: true };
      try {
        const lesson = (await content.full(Number(raw), true)) as Row;
        return {
          title: `${lesson.level?.level} Bài ${lesson.unitNumber}: ${lesson.title} — Từ vựng, ngữ pháp | ${SITE}`,
          description: lessonDescription(lesson),
          path: lessonPath(lesson.id),
          image: lessonImage(lesson.id),
          body: lessonBody(lesson),
          jsonLd: [
            learningResource(
              `${lesson.level?.level} Bài ${lesson.unitNumber}: ${lesson.title}`,
              lessonDescription(lesson),
              lesson.level?.level,
              lessonPath(lesson.id),
            ),
            breadcrumbs(
              ['Trang chủ', '/'],
              ['Lộ trình', '/learning'],
              [`Bài ${lesson.unitNumber}`, lessonPath(lesson.id)],
            ),
          ],
        };
      } catch (error) {
        if (isUnexpected(error)) throw error;
        return { title: `Không tìm thấy bài học — ${SITE}`, description: '', path, noindex: true, status: 404 };
      }
    }
    const modules = await content.modules(new URLSearchParams());
    const levels = [...new Set(modules.map(m => m.level.level))];
    return {
      title: `Lộ trình học tiếng Nhật ${levels.join(', ')} theo JLPT — ${SITE}`,
      description: clip(
        `${modules.length} bài học tiếng Nhật miễn phí từ ${levels[0]} đến ${levels.at(-1)}: từ vựng, Hán tự, ngữ pháp, hội thoại, nghe, đọc và bài kiểm tra sau mỗi bài.`,
      ),
      path,
      body: `<h1>Lộ trình học tiếng Nhật ${escape(levels.join(' → '))}</h1>${courseList(modules)}`,
      jsonLd: [breadcrumbs(['Trang chủ', '/'], ['Lộ trình', '/learning']), courseItems(modules), ORGANIZATION],
    };
  }
  if (path === '/') {
    const modules = await content.modules(new URLSearchParams());
    return {
      title: DEFAULT_TITLE,
      description:
        'Học tiếng Nhật miễn phí theo lộ trình JLPT N5–N1: từ vựng, Hán tự, ngữ pháp, hội thoại, nghe, đọc, bài kiểm tra sau mỗi bài và đề thi thử. Không cần tài khoản.',
      path,
      jsonLd: [{ '@type': 'WebSite', name: SITE, url: '/', inLanguage: 'vi', publisher: ORG_REF }, ORGANIZATION],
      body: `<h1>Học tiếng Nhật theo lộ trình JLPT</h1><p>Miễn phí, không quảng cáo, học ngay không cần tài khoản.</p>${courseList(modules)}`,
    };
  }
  const known = STATIC[path];
  if (path === '/tests') {
    // The published tests, as links to their own pages.
    const tests = await content.remember('page:tests-list', async () =>
      ((await content.templates(new URLSearchParams())) as Row[]).map(t => ({ id: t.id, title: t.title })),
    );
    return {
      ...known,
      path,
      jsonLd: [
        breadcrumbs(['Trang chủ', '/'], ['Đề thi thử', path]),
        {
          '@type': 'ItemList',
          itemListElement: tests.map((t, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: t.title,
            url: testPath(t.id),
          })),
        },
      ],
    };
  }
  if (known)
    return {
      ...known,
      path,
      ...(STATIC_CRUMBS[path] ? { jsonLd: [breadcrumbs(['Trang chủ', '/'], [STATIC_CRUMBS[path], path])] } : {}),
      ...(path === '/writing' ? { body: kanaBody() } : {}),
      ...(path === '/tro-choi' ? { body: gamesBody(), ...challengePage(url.searchParams.get('thach')) } : {}),
    };
  return { title: `Không tìm thấy trang — ${SITE}`, description: '', path, noindex: true, status: 404 };
}

export function renderShell(shell: string, page: Page, origin: string, signIn?: { google: boolean; email: boolean }) {
  const canonical = origin + page.path;
  const description = escape(page.description);
  const title = escape(page.title);
  const meta = (pattern: RegExp, value: string) => (html: string) => html.replace(pattern, `$1${value}$2`);
  let html = [
    meta(/(<title>)[^<]*(<\/title>)/, title),
    meta(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, title),
    meta(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, escape(canonical)),
    meta(/(<meta\s+property="og:image:alt"\s+content=")[^"]*(")/, title),
    ...(page.image ? [meta(/(<meta\s+property="og:image"\s+content=")[^"]*(")/, escape(origin + page.image))] : []),
    ...(page.description
      ? [
          meta(/(<meta\s+name="description"\s+content=")[^"]*(")/, description),
          meta(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, description),
        ]
      : []),
  ].reduce((h, apply) => apply(h), shell);
  const head =
    (page.noindex
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="${escape(canonical)}" />`) +
    // The sign-in methods this site offers, so the app does not ask the API on every page load.
    (signIn
      ? `\n    <meta name="learnjp-sign-in" content="${[signIn.google && 'google', signIn.email && 'email'].filter(Boolean).join(' ')}" />`
      : '') +
    '\n  </head>';
  html = html.replace(/<\/head>/, head);
  if (page.jsonLd) {
    // A data block, not a script, so the CSP does not apply. "<" is escaped so text cannot close it.
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': page.jsonLd }, (key, value) =>
      (key === 'url' || key === 'item' || key === '@id' || key === 'logo') &&
      typeof value === 'string' &&
      value.startsWith('/')
        ? origin + value
        : value,
    ).replace(/</g, '\\u003c');
    html = html.replace(/<\/head>/, () => `<script type="application/ld+json">${json}</script>\n  </head>`);
  }
  if (page.body)
    html = html.replace(
      /<div id="root"><\/div>/,
      `<div id="root"><main class="ssr-content" style="max-width:48rem;margin:0 auto;padding:5rem 1.5rem 3rem;line-height:1.6">${page.body}</main></div>`,
    );
  return html;
}

const STATIC_SITEMAP = [
  '/',
  '/learning',
  '/minna',
  '/tests',
  '/tro-choi',
  '/dictionary',
  '/writing',
  '/about',
  '/privacy',
];

export async function serveSitemap(request: Request, env: Env, waitUntil: (p: Promise<unknown>) => void) {
  const url = new URL(request.url);
  if (url.pathname !== '/sitemap.xml' || (request.method !== 'GET' && request.method !== 'HEAD')) return null;
  const origin = new URL(env.FRONTEND_URL).origin;
  const content = new Content(
    env.DB,
    env.QUIZ_REVISION_SECRET,
    undefined,
    false,
    edgeCache(env.DB, url.origin, waitUntil, env.CF_VERSION_METADATA?.id),
  );
  // About 11,000 addresses: built once per content version and kept at the edge as one string, so a
  // request does not rebuild them within the CPU limit. Without the database the sitemap still lists
  // the fixed pages, and that partial list is never cached.
  let xml: string;
  try {
    xml = await content.remember(
      `sitemap:${origin}`,
      async () => {
        const [modules, tests, grammar, kanji, words, dialogues] = await Promise.all([
          content.modules(new URLSearchParams()),
          content.templates(new URLSearchParams()) as Promise<Row[]>,
          content.reference('grammar'),
          content.reference('kanji'),
          content.vocabWords(),
          Promise.all(LEVELS.map(l => content.dialogues(l))),
        ]);
        return sitemapXml(origin, modules, tests, grammar, kanji, words, dialogues.flat());
      },
      true,
    );
  } catch {
    xml = sitemapXml(origin, [], [], [], [], [], []);
  }
  return new Response(request.method === 'HEAD' ? null : xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}

function sitemapXml(
  origin: string,
  modules: Row[],
  tests: Row[],
  grammar: ReferenceItem[],
  kanji: ReferenceItem[],
  words: string[],
  dialogues: Dialogue[],
) {
  const entries = [
    ...[...STATIC_SITEMAP, minnaBookPath(2), ...minnaLessons.map(m => minnaLessonPath(m.n))].map(
      path => `<url><loc>${escape(origin + path)}</loc></url>`,
    ),
    ...modules.map(m => {
      const updated = String(m.updatedAt || m.publishedAt || '').slice(0, 10);
      return `<url><loc>${escape(origin + lessonPath(m.id))}</loc>${/^\d{4}-\d{2}-\d{2}$/.test(updated) ? `<lastmod>${updated}</lastmod>` : ''}</url>`;
    }),
    ...tests.map(t => `<url><loc>${escape(origin + testPath(t.id))}</loc></url>`),
    ...(
      [
        ['grammar', grammar],
        ['kanji', kanji],
      ] as const
    )
      .flatMap(([kind, items]) => [
        ...LEVELS.filter(l => items.some(r => r.level === l)).map(l => levelPath(kind, l)),
        ...items.map(r => itemPath(kind, r)),
      ])
      .map(path => `<url><loc>${escape(origin + path)}</loc></url>`),
    ...(words.length ? [...LEVELS.map(vocabLevelPath), ...words.map(wordPath)] : []).map(
      path => `<url><loc>${escape(origin + path)}</loc></url>`,
    ),
    ...(dialogues.length
      ? [
          ...LEVELS.filter(l => dialogues.some(d => d.level === l)).map(shadowingLevelPath),
          ...dialogues.map(d => dialoguePath(d.id)),
        ]
      : []
    ).map(path => `<url><loc>${escape(origin + path)}</loc></url>`),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

const PAGE_PATHS =
  /^\/(learning|minna|tests|tro-choi|shadowing|ngu-phap|kanji|tu-vung|dictionary|writing|review|translate|admin|about|privacy)?\/?$/;

// Returns null for anything that is not a page load (assets, API, unknown files).
export async function servePage(request: Request, env: Env, waitUntil: (p: Promise<unknown>) => void) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  // Paths with a file extension are static files; let the asset handler answer them.
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return null;
  // A plain request: conditional headers from the browser describe our rendered page, not the shell.
  const shellResponse = await env.ASSETS.fetch(new URL('/', url));
  if (!shellResponse.ok || !shellResponse.headers.get('content-type')?.includes('text/html')) return shellResponse;
  const shell = await shellResponse.text();
  const content = new Content(
    env.DB,
    env.QUIZ_REVISION_SECRET,
    undefined,
    false,
    edgeCache(env.DB, url.origin, waitUntil, env.CF_VERSION_METADATA?.id),
  );
  let page: Page;
  try {
    page = PAGE_PATHS.test(url.pathname)
      ? await describePage(url, content)
      : await describePage(new URL('/__unknown', url), content);
  } catch (error) {
    noteError(request, error);
    // Content unavailable: serve the plain app shell rather than an error page.
    page = { title: DEFAULT_TITLE, description: '', path: url.pathname };
  }
  const headers = new Headers(shellResponse.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('Cache-Control', 'no-cache');
  const body = renderShell(shell, page, new URL(env.FRONTEND_URL).origin, {
    google: googleSignInEnabled(env),
    email: emailSignInEnabled(env),
  });
  return new Response(request.method === 'HEAD' ? null : body, { status: page.status ?? 200, headers });
}
