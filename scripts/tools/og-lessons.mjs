// Renders a share image (1200×630) for every published lesson, Minna lesson and mock test, in the style of
// og-image.mjs, and lists them in backend/cloudflare/og-images.json so the Worker only points at images
// that exist. Lessons without an image keep the generic og-image.png.
//
//   node --experimental-strip-types scripts/tools/og-lessons.mjs [site]   (default https://learnjp.dev)
//
// Lesson titles and counts come from the site's public API; run it again after publishing or renaming
// lessons. Text uses the fonts installed on this machine (Segoe UI, Noto Sans JP, Noto Serif JP), as
// og-image.mjs does; the PNGs are committed.
import sharp from 'sharp';
import { mkdir, writeFile, readdir, rm } from 'node:fs/promises';
import { minnaLessons, minnaBookOf, minnaBooks } from '../../frontend/src/app/data/minna/index.ts';

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const site = (process.argv[2] ?? 'https://learnjp.dev').replace(/\/$/, '');
const outDir = new URL('../../frontend/public/og/', import.meta.url);
const manifest = new URL('../../backend/cloudflare/og-images.json', import.meta.url);

const ink = '#1A2230',
  muted = '#5C6472',
  indigo = '#2B4C7E',
  seal = '#D2452B';
const escape = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Rough advance widths, in em: enough to wrap and trim lines without measuring.
const em = ch => (/[　-鿿＀-￯]/.test(ch) ? 1 : /[A-ZĐÂĂÊÔƠƯ]/.test(ch) ? 0.66 : ch === ' ' ? 0.28 : 0.56);
const width = (text, size) => [...text].reduce((w, ch) => w + em(ch) * size, 0);
function fit(text, size, max) {
  if (width(text, size) <= max) return text;
  let out = '';
  for (const ch of text) {
    if (width(out + ch + '…', size) > max) break;
    out += ch;
  }
  return out.trimEnd() + '…';
}
// Join items with dots, keeping only those that fit whole.
function whole(items, size, max) {
  let out = '';
  for (const item of items) {
    const next = out ? `${out} · ${item}` : item;
    if (width(next, size) > max) break;
    out = next;
  }
  return out || fit(items[0], size, max);
}
function wrap(text, size, max, lines) {
  const out = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (width(next, size) <= max || !line) line = next;
    else {
      out.push(line);
      line = word;
    }
  }
  out.push(line);
  if (out.length > lines) out.splice(lines - 1, out.length, fit(out.slice(lines - 1).join(' '), size, max + 1e6));
  return out.map(l => fit(l, size, max));
}

const TEXT_WIDTH = 700;
function svg({ eyebrow, title, titleJp, footer, stamp }) {
  const size = 62,
    lineHeight = 76,
    lines = wrap(title, size, TEXT_WIDTH, 3),
    top = 285,
    jpY = top + (lines.length - 1) * lineHeight + 66;
  // Fit the stamp text inside the inner ring (about 220px wide).
  const stampSize = Math.min(150, Math.floor(220 / (width(stamp, 1) || 1)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
 <rect width="1200" height="630" fill="#F4F4EF"/>
 <g transform="translate(90 82)">
  <rect width="64" height="64" rx="14" fill="${seal}"/>
  <rect x="21.5" y="15" width="21" height="34" rx="1.5" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M21.5 32h21" stroke="#fff" stroke-width="4.5"/>
 </g>
 <g transform="translate(985 300) rotate(-10)" fill="none" stroke="${seal}">
  <circle r="150" stroke-width="10"/>
  <circle r="132" stroke-width="3" stroke-opacity="0.5"/>
  <text y="${Math.round(stampSize * 0.36)}" text-anchor="middle" font-family="Noto Serif JP" font-weight="700" font-size="${stampSize}" fill="${seal}" stroke="none">${escape(stamp)}</text>
 </g>
 <g font-family="Segoe UI">
  <text x="172" y="128" font-size="40" font-weight="700" fill="${ink}">LearnJP</text>
  <text x="90" y="205" font-size="28" font-weight="600" fill="${indigo}" letter-spacing="1">${escape(fit(eyebrow, 28, TEXT_WIDTH))}</text>
  ${lines.map((l, i) => `<text x="90" y="${top + i * lineHeight}" font-size="${size}" font-weight="700" fill="${ink}">${escape(l)}</text>`).join('\n  ')}
  <text x="90" y="565" font-size="30" font-weight="600" fill="${indigo}">${escape(fit(footer, 30, 1020))}</text>
 </g>
 ${titleJp ? `<text x="90" y="${jpY}" font-family="Noto Sans JP" font-size="34" fill="${muted}">${escape(fit(titleJp, 34, TEXT_WIDTH))}</text>` : ''}
</svg>`;
}

// A kanji page: the character large in the seal, its Han-Viet reading and meaning as the title.
function kanjiSvg({ char, reading, meaning, level }) {
  const lines = wrap(meaning, 56, TEXT_WIDTH, 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
 <rect width="1200" height="630" fill="#F4F4EF"/>
 <g transform="translate(90 82)">
  <rect width="64" height="64" rx="14" fill="${seal}"/>
  <rect x="21.5" y="15" width="21" height="34" rx="1.5" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M21.5 32h21" stroke="#fff" stroke-width="4.5"/>
 </g>
 <g transform="translate(940 315)" fill="none" stroke="${seal}">
  <circle r="185" stroke-width="10"/>
  <circle r="165" stroke-width="3" stroke-opacity="0.5"/>
  <text y="78" text-anchor="middle" font-family="Noto Serif JP" font-weight="700" font-size="220" fill="${ink}" stroke="none">${escape(char)}</text>
 </g>
 <g font-family="Segoe UI">
  <text x="172" y="128" font-size="40" font-weight="700" fill="${ink}">LearnJP</text>
  <text x="90" y="205" font-size="28" font-weight="600" fill="${indigo}" letter-spacing="1">KANJI JLPT ${escape(level)} · CÁCH ĐỌC, THỨ TỰ NÉT</text>
  ${reading ? `<text x="90" y="290" font-size="72" font-weight="700" fill="${seal}">${escape(fit(reading, 72, 600))}</text>` : ''}
  ${lines.map((l, i) => `<text x="90" y="${(reading ? 375 : 300) + i * 66}" font-size="56" font-weight="700" fill="${ink}">${escape(l)}</text>`).join('\n  ')}
  <text x="90" y="565" font-size="30" font-weight="600" fill="${indigo}">Thứ tự nét · Tập viết · Từ vựng có chữ ${escape(char)}</text>
 </g>
</svg>`;
}
const renderSvg = (name, source) =>
  sharp(Buffer.from(source))
    .png({ palette: true, quality: 90, compressionLevel: 9 })
    .toFile(new URL(name, outDir).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

const render = (name, data) =>
  sharp(Buffer.from(svg(data)))
    .png({ palette: true, quality: 90, compressionLevel: 9 })
    .toFile(new URL(name, outDir).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

async function api(path) {
  const response = await fetch(site + path, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${site}${path} answered ${response.status}`);
  const { data } = await response.json();
  if (!Array.isArray(data) || !data.length) throw new Error(`${site}${path} returned nothing`);
  return data;
}
const modules = await api('/api/v1/modules');
const kanji = await api('/api/v1/reference/kanji');
const vocabCounts = Object.fromEntries(
  await Promise.all(LEVELS.map(async level => [level, (await api(`/api/v1/reference/vocab?level=${level}`)).length])),
);
const tests = await api('/api/v1/tests/templates');

await mkdir(outDir, { recursive: true });
// Start clean so images of lessons that were removed do not linger.
for (const file of await readdir(outDir)) if (file.endsWith('.png')) await rm(new URL(file, outDir));

for (const m of modules)
  await render(`lesson-${m.id}.png`, {
    eyebrow: `JLPT ${m.level.level} · BÀI ${m.unitNumber}`,
    title: m.title,
    titleJp: m.titleJp,
    footer: `${m._count.vocabulary} từ vựng · ${m._count.kanji} Hán tự · ${m._count.grammarPatterns} mẫu ngữ pháp`,
    stamp: m.level.level,
  });
for (const t of tests)
  await render(`test-${t.id}.png`, {
    eyebrow: `THI THỬ JLPT · ${t.sections.length} PHẦN NHƯ ĐỀ THẬT`,
    title: t.title.replace(/^Đề thi thử (\S+) — Số (\d+)$/, 'Đề thi thử $1 số $2'),
    titleJp: '',
    footer: `${t.totalQuestions} câu · ${t.durationMinutes} phút · chấm điểm, giải thích từng câu`,
    stamp: t.level,
  });
for (const m of minnaLessons) {
  const book = minnaBooks[minnaBookOf(m.n)];
  await render(`minna-${m.n}.png`, {
    eyebrow: `MINNA NO NIHONGO ${book.label.toUpperCase()} · BÀI ${m.n}`,
    title: m.title,
    titleJp: m.titleJp,
    footer: whole(m.focus, 30, 1020),
    stamp: `${m.n}課`,
  });
}

// Kanji pages: one image each for N5–N3, the most searched and shared; one per level for N2 and N1.
// Stored meanings read "HỌC — học", or "english / tiếng Việt".
const kanjiText = meaning => {
  const [head, ...rest] = String(meaning).split(' — ');
  const text = rest.length ? rest.join(' — ') : head;
  const i = text.indexOf(' / ');
  return {
    reading: rest.length ? head : '',
    meaning: i !== -1 && /^[\x20-\x7e]+$/.test(text.slice(0, i)) ? text.slice(i + 3) : text,
  };
};
const hex = char => char.codePointAt(0).toString(16).padStart(5, '0');
const ownImage = kanji.filter(k => ['N5', 'N4', 'N3'].includes(k.level));
for (const k of ownImage) {
  const { reading, meaning } = kanjiText(k.meaning);
  await renderSvg(`kanji-${hex(k.name)}.png`, kanjiSvg({ char: k.name, reading, meaning, level: k.level }));
}
for (const level of LEVELS) {
  const count = kanji.filter(k => k.level === level).length;
  if (count)
    await render(`kanji-level-${level}.png`, {
      eyebrow: `KANJI JLPT ${level} · ÂM HÁN VIỆT, CÁCH ĐỌC`,
      title: `${count} chữ Kanji ${level} với thứ tự nét và từ vựng`,
      titleJp: '漢字',
      footer: 'Âm Hán Việt · Âm On, Âm Kun · Thứ tự nét · Tập viết',
      stamp: level,
    });
  if (vocabCounts[level])
    await render(`vocab-level-${level}.png`, {
      eyebrow: `TỪ VỰNG JLPT ${level}`,
      title: `${vocabCounts[level].toLocaleString('vi-VN')} từ vựng ${level} có cách đọc, nghĩa và ví dụ`,
      titleJp: '語彙',
      footer: 'Cách đọc · Âm Hán Việt · Nghĩa tiếng Việt · Câu ví dụ',
      stamp: level,
    });
}

const ids = rows => rows.map(r => r.id).sort((a, b) => a - b);
const list = {
  lessons: ids(modules),
  minna: minnaLessons.map(m => m.n),
  tests: ids(tests),
  kanji: ownImage.map(k => k.name).sort(),
  levels: LEVELS.filter(level => kanji.some(k => k.level === level)),
};
await writeFile(manifest, JSON.stringify(list) + '\n');
console.log(
  `${list.lessons.length} lesson, ${list.minna.length} Minna, ${list.tests.length} test and ${list.kanji.length} kanji images from ${site}`,
);
