import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getPlatformProxy } from 'wrangler';
import { migrate, fixtures, load } from './learning-fixture.mjs';

let proxy, db, Content, describePage, renderShell, vietnamese, serveSitemap, hanVietOf;
const shell = await readFile(new URL('../../frontend/index.html', import.meta.url), 'utf8');
const origin = 'https://learnjp.dev';
before(async () => {
  proxy = await getPlatformProxy({
    configPath: fileURLToPath(new URL('../../wrangler.local.jsonc', import.meta.url)),
    persist: false,
    remoteBindings: false,
    envFiles: [],
  });
  db = proxy.env.DB;
  await migrate(db);
  await fixtures(db);
  ({ Content } = await load('content'));
  ({ describePage, renderShell, vietnamese, serveSitemap, hanVietOf } = await load('seo'));
});
after(async () => {
  await proxy?.dispose();
});
const content = () => new Content(db, 'local-only-quiz-revision-key-not-for-production');
const page = path => describePage(new URL(origin + path), content());

test('a lesson page carries its own title, description, canonical URL and readable content', async () => {
  const p = await page('/learning?moduleId=1');
  assert.match(p.title, /^N5 Bài \d+: .+ \| LearnJP$/);
  assert.match(p.description, /từ vựng/);
  assert.ok(p.description.length <= 160);
  assert.equal(p.path, '/learning?moduleId=1');
  assert.match(p.body, /<h1>N5 · Bài/);
  assert.match(p.body, /<h2>Từ vựng<\/h2>/);
  assert.ok(p.body.includes('[GIA TỘC]: family'), 'vocabulary shows Han-Viet readings'); // 家族
  const html = renderShell(shell, p, origin);
  assert.match(html, /<link rel="canonical" href="https:\/\/learnjp.dev\/learning\?moduleId=1" \/>/);
  assert.match(html, /<div id="root"><main class="ssr-content"/);
  assert.equal(html.match(/<title>/g).length, 1);
  assert.ok(html.includes(`<title>${p.title.replace(/&/g, '&amp;')}</title>`));
  assert.doesNotMatch(html, /noindex/);
  assert.doesNotMatch(html, /learnjp-sign-in/, 'no tag unless the Worker says which sign-in methods exist');
  // The app reads the sign-in methods from the page instead of asking the API on every load.
  assert.match(
    renderShell(shell, p, origin, { google: true, email: false }),
    /<meta name="learnjp-sign-in" content="google" \/>/,
  );
  assert.match(
    renderShell(shell, p, origin, { google: false, email: false }),
    /<meta name="learnjp-sign-in" content="" \/>/,
  );
});

test('drafts, missing and malformed lessons are not indexed', async () => {
  for (const path of ['/learning?moduleId=3', '/learning?moduleId=999']) {
    const p = await page(path);
    assert.equal(p.status, 404);
    assert.equal(p.noindex, true);
    assert.equal(p.body, undefined);
  }
  const bad = await page('/learning?moduleId=1abc');
  assert.equal(bad.noindex, true);
  const html = renderShell(shell, bad, origin);
  assert.match(html, /<meta name="robots" content="noindex" \/>/);
  assert.doesNotMatch(html, /rel="canonical"/);
});

test('the course and home pages link every published lesson so crawlers can find them', async () => {
  for (const path of ['/learning', '/']) {
    const p = await page(path);
    assert.match(p.body, /href="\/learning\?moduleId=1"/);
    assert.match(p.body, /href="\/learning\?moduleId=2"/);
    assert.doesNotMatch(p.body, /moduleId=3/);
  }
});

test('the course path lists one free online course per level; home and lists name the site', async () => {
  const graph = async path => {
    const html = renderShell(shell, await page(path), origin);
    return JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*)<\/script>/)[1])['@graph'];
  };
  const learning = await graph('/learning');
  const courses = learning.find(n => n['@type'] === 'ItemList').itemListElement.map(e => e.item);
  assert.ok(courses.length >= 1);
  assert.equal(courses[0]['@type'], 'Course');
  assert.match(courses[0].name, /^Tiếng Nhật JLPT N5$/);
  assert.equal(courses[0].offers.price, 0);
  assert.equal(courses[0].hasCourseInstance.courseMode, 'Online');
  assert.equal(courses[0].provider['@id'], `${origin}/#organization`);
  const home = await graph('/');
  assert.equal(home.find(n => n['@type'] === 'Organization').logo, `${origin}/icon-512.png`);
  const tests = (await graph('/tests')).find(n => n['@type'] === 'ItemList');
  assert.deepEqual(tests.itemListElement[0], {
    '@type': 'ListItem',
    position: 1,
    name: 'Fixture',
    url: `${origin}/tests?de=1`,
  });
  assert.equal((await graph('/about'))[0]['@type'], 'BreadcrumbList');
  assert.equal((await page('/tu-vung')).image, '/og/vocab-level-N5.png');
  const alphabet = await page('/writing');
  assert.match(alphabet.title, /^Bảng chữ cái tiếng Nhật Hiragana, Katakana/);
  assert.match(alphabet.body, /<li>あ: a<\/li>/);
  assert.match(alphabet.body, /<li>ア: a<\/li>/);
});

test('static pages, private pages and unknown paths', async () => {
  assert.match((await page('/tests')).title, /thi thử/i);
  assert.equal((await page('/review')).noindex, true);
  const unknown = await page('/khong-co');
  assert.equal(unknown.status, 404);
  assert.equal(unknown.noindex, true);
});

test('the games page is indexable; a shared challenge previews as the challenge but is not indexed', async () => {
  const games = await page('/tro-choi');
  assert.match(games.title, /Trò chơi/);
  assert.match(games.body, /<h2>Chinh phục Phú Sĩ<\/h2>/);
  assert.doesNotMatch(games.body, /Kanji mỗi ngày/);
  assert.notEqual(games.noindex, true);
  assert.equal((await page('/tro-choi?choi=kanji')).path, '/tro-choi');
  const challenge = await page('/tro-choi?thach=' + encodeURIComponent('2.N4.7.83.m1-2-3-41.Lan <Anh>'));
  assert.match(challenge.title, /^Lan <Anh> thách bạn đấu tiếng Nhật N4: 7\/10 câu/);
  assert.equal(challenge.noindex, true);
  assert.equal(challenge.path, '/tro-choi');
  assert.ok(!renderShell(shell, challenge, origin).includes('<Anh>'), 'the name is escaped in the page');
  for (const bad of ['1.N4.7.83.x.Lan', '2.N9.7.83.x.Lan', '2.N4.11.83.x.Lan'])
    assert.doesNotMatch((await page('/tro-choi?thach=' + bad)).title, /thách bạn/);
});

test('each Minna lesson is its own indexable page with structured data', async () => {
  for (const n of [1, 26, 50]) {
    const p = await page(`/minna?bai=${n}`);
    assert.match(p.title, new RegExp(`^Minna no Nihongo bài ${n}: `));
    assert.ok(p.description.length <= 160);
    assert.equal(p.path, `/minna?bai=${n}`);
    assert.match(p.body, /<h2>Từ vựng<\/h2>/);
    assert.doesNotMatch(p.body, /\{[^}]*\|/, 'readings markup is removed');
    const html = renderShell(shell, p, origin);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}/minna?bai=${n}" />`));
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(data['@graph'][0].url, `${origin}/minna?bai=${n}`);
  }
  assert.match((await page('/minna')).body, /href="\/minna\?bai=25"/);
  assert.match((await page('/minna?quyen=2')).body, /href="\/minna\?bai=26"/);
  for (const bad of ['0', '51', '1abc']) assert.equal((await page(`/minna?bai=${bad}`)).status, 404);
});

test('lessons with a share image use it and the others keep the generic one', async () => {
  const ogImage = html => html.match(/<meta property="og:image" content="([^"]*)"/)[1];
  const minna = renderShell(shell, await page('/minna?bai=26'), origin);
  assert.equal(ogImage(minna), `${origin}/og/minna-26.png`);
  // The fixture lesson has no image of its own.
  assert.equal(
    ogImage(renderShell(shell, await page('/learning?moduleId=1'), origin)),
    'https://learnjp.dev/og-image.png',
  );
  assert.equal(ogImage(renderShell(shell, await page('/tests'), origin)), 'https://learnjp.dev/og-image.png');

  const list = JSON.parse(await readFile(new URL('../../backend/cloudflare/og-images.json', import.meta.url), 'utf8'));
  const files = [...list.lessons.map(id => `lesson-${id}`), ...list.minna.map(n => `minna-${n}`)];
  assert.equal(list.minna.length, 50);
  files.push(...list.tests.map(id => `test-${id}`));
  for (const name of files) {
    const png = await readFile(new URL(`../../frontend/public/og/${name}.png`, import.meta.url));
    assert.equal(png.readUInt32BE(16), 1200, `${name}.png width`);
    assert.equal(png.readUInt32BE(20), 630, `${name}.png height`);
  }
});

test('a shared test link has its own page; unknown tests are not indexed', async () => {
  const p = await page('/tests?de=1');
  assert.match(p.title, /^Fixture: làm miễn phí, có giải thích/);
  assert.match(p.description, /^Fixture: 2 câu, 10 phút/);
  assert.equal(p.path, '/tests?de=1');
  assert.match(p.body, /<h1>Fixture<\/h1>/);
  const html = renderShell(shell, p, origin);
  assert.ok(html.includes(`<link rel="canonical" href="${origin}/tests?de=1" />`));
  for (const bad of ['99', '0', 'abc']) {
    const missing = await page(`/tests?de=${bad}`);
    assert.equal(missing.status, 404);
    assert.ok(missing.noindex);
  }
});

test('every grammar pattern and kanji has a page; repeats point at the lesson that teaches it first', async () => {
  await db.batch([
    db.prepare(
      "INSERT INTO grammar_patterns(id,module_id,pattern,meaning,explanation,level) VALUES (1,1,'A は B です','A là B','Câu khẳng định.','N5'),(2,2,'A は B です','A là B','Ôn lại.','N5'),(3,1,'～やすい／～にくい','Dễ làm / khó làm','Tính dễ hay khó.','N5'),(4,3,'Bản nháp','nháp','Chưa xuất bản.','N5')",
    ),
    db.prepare(
      "INSERT INTO grammar_examples(grammar_pattern_id,japanese,romaji,english,sort_order) VALUES (1,'私は学生です。','watashi wa gakusei desu.','Tôi là sinh viên.',1)",
    ),
    db.prepare(
      "INSERT INTO kanji(id,module_id,character,meaning,onyomi,kunyomi,level,stroke_count) VALUES (1,1,'日','NHẬT — mặt trời, ngày','ニチ','ひ','N5',4),(2,2,'考','consider / suy xét','コウ','かんがえる','N5',6),(3,3,'草','nháp','ソウ','くさ','N5',9)",
    ),
  ]);
  const grammar = await page('/ngu-phap?mau=1');
  assert.match(grammar.title, /^Ngữ pháp A は B です \(N5\): A là B — /);
  assert.match(grammar.body, /私は学生です。/);
  assert.match(grammar.body, /href="\/learning\?moduleId=1"/);
  // The review copy shows the first lesson and names it as the canonical page.
  const repeat = await page('/ngu-phap?mau=2');
  assert.equal(repeat.path, '/ngu-phap?mau=1');
  assert.match(repeat.body, /Câu khẳng định/);
  assert.match((await page('/ngu-phap?mau=3')).title, /Dễ làm \/ khó làm/, 'Vietnamese alternatives stay whole');

  const kanji = await page('/kanji?chu=' + encodeURIComponent('考'));
  assert.match(kanji.title, /^Kanji 考 \(KHẢO\): suy xét — /);
  assert.equal(kanji.path, '/kanji?chu=%E8%80%83');
  assert.match((await page('/kanji?chu=日')).title, /^Kanji 日 \(NHẬT\): mặt trời, ngày/);
  // Every kanji page says in a sentence what its data says, so a page with no example words is not empty.
  assert.match(kanji.body, /<p>Chữ <span lang="ja">考<\/span> có âm Hán Việt là KHẢO, nghĩa là suy xét\./);
  assert.match(kanji.body, /Đây là Kanji cấp JLPT N\d, học trong N\d Bài \d+\./);

  const list = await page('/ngu-phap');
  assert.match(list.body, /href="\/ngu-phap\?mau=1"/);
  assert.doesNotMatch(list.body, /mau=2"|mau=4"|Bản nháp/, 'repeats and drafts are not listed');
  assert.match((await page('/kanji')).body, /href="\/kanji\?chu=%E6%97%A5"/);
  for (const bad of ['/ngu-phap?mau=4', '/ngu-phap?mau=x', '/kanji?chu=草', '/kanji?chu=xy', '/ngu-phap?cap=N9'])
    assert.equal((await page(bad)).status, 404, bad);

  const env = { DB: db, QUIZ_REVISION_SECRET: 'x', FRONTEND_URL: origin };
  const xml = await (await serveSitemap(new Request(origin + '/sitemap.xml'), env, () => {})).text();
  assert.match(xml, /\/ngu-phap<\/loc>/);
  assert.match(xml, /\/ngu-phap\?mau=1<\/loc>/);
  assert.doesNotMatch(xml, /mau=2</);
  assert.match(xml, /\/kanji\?chu=%E8%80%83<\/loc>/);
  assert.doesNotMatch(xml, /chu=%E8%8D%89/, 'draft kanji are left out');
  assert.equal((await page('/kanji?chu=%E6%97%A5')).image, '/og/kanji-065e5.png');
  assert.equal((await page('/kanji')).image, '/og/kanji-level-N5.png');
  // The games read On and Kun for the same published kanji, in lesson order.
  assert.deepEqual(
    (await content().kanjiReadings('N5')).map(k => [k.name, k.onyomi, k.kunyomi]),
    [
      ['日', 'ニチ', 'ひ'],
      ['考', 'コウ', 'かんがえる'],
    ],
  );
  assert.deepEqual(await content().kanjiReadings('N1'), []);
  const { readContent } = await load('content');
  const route = level =>
    readContent(new Request(origin + '/api/v1/reference/kanji-readings?level=' + level), {
      DB: db,
      QUIZ_REVISION_SECRET: 'x',
    });
  assert.equal((await route('N5')).data.length, 2, 'the route is served');
  await assert.rejects(route('N9'), { status: 400 });
});

test('every word has a page linked to its kanji and lesson; kanji pages list their words', async () => {
  await db.batch([
    db.prepare(
      "INSERT INTO vocabulary(id,module_id,japanese,hiragana,romaji,english,type,example_jp,example_en) VALUES (11,1,'勉強','べんきょう','benkyou','học tập','NOUN','毎日勉強します。','Ngày nào tôi cũng học.'),(12,1,'学生','がくせい','gakusei','student / sinh viên','NOUN',NULL,NULL),(13,2,'勉強','べんきょう','benkyou','học tập','NOUN',NULL,NULL),(14,1,'はし','はし','hashi','đũa','NOUN',NULL,NULL),(15,2,'はし','はし','hashi','cây cầu','NOUN',NULL,NULL),(16,3,'下書き','したがき','shitagaki','bản nháp','NOUN',NULL,NULL)",
    ),
    db.prepare(
      "INSERT INTO kanji(id,module_id,character,meaning,onyomi,kunyomi,level) VALUES (21,1,'勉','MIỄN — cố gắng','ベン','','N5'),(22,1,'強','CƯỜNG — mạnh','キョウ','つよい','N5')",
    ),
  ]);
  const word = await page('/tu-vung?tu=' + encodeURIComponent('勉強'));
  assert.equal(word.path, '/tu-vung?tu=%E5%8B%89%E5%BC%B7');
  assert.match(word.title, /^勉強 \(べんきょう\) nghĩa là gì\? học tập — /);
  assert.match(word.description, /đọc là べんきょう \(benkyou\), Hán Việt MIỄN CƯỜNG/);
  assert.match(word.body, /毎日勉強します。/);
  assert.match(word.body, /href="\/kanji\?chu=%E5%8B%89"/, 'links its kanji');
  assert.match(word.body, /href="\/learning\?moduleId=1"/, 'links the lesson that teaches it first');
  assert.match(word.body, /href="\/tu-vung\?tu=%E5%AD%A6%E7%94%9F"/, 'links the other words of the lesson');
  assert.doesNotMatch(word.body, /Các nghĩa/, 'the same meaning taught again is one sense');
  const hashi = await page('/tu-vung?tu=はし');
  assert.match(hashi.body, /Các nghĩa.*đũa.*cây cầu/s, 'a word with two meanings lists both');
  assert.match((await page('/tu-vung?tu=学生')).title, /\? sinh viên — /);
  for (const bad of ['/tu-vung?tu=下書き', '/tu-vung?tu=', '/tu-vung?tu=' + 'あ'.repeat(41), '/tu-vung?cap=N9'])
    assert.equal((await page(bad)).status, 404, bad);

  const list = await page('/tu-vung');
  assert.match(list.title, /^Từ vựng tiếng Nhật N5: \d+ từ/);
  assert.equal(list.body.match(/tu=%E5%8B%89%E5%BC%B7"/g).length, 1, 'a word appears once per level');
  assert.doesNotMatch(list.body, /下書き/, 'drafts are left out');

  const kanji = await page('/kanji?chu=' + encodeURIComponent('強'));
  assert.match(kanji.body, /Từ vựng có chữ 強.*href="\/tu-vung\?tu=%E5%8B%89%E5%BC%B7"/s);
  assert.match(
    (await page('/learning?moduleId=1')).body,
    /href="\/tu-vung\?tu=%E5%8B%89%E5%BC%B7"/,
    'lesson pages link their words',
  );

  const env = { DB: db, QUIZ_REVISION_SECRET: 'x', FRONTEND_URL: origin };
  const xml = await (await serveSitemap(new Request(origin + '/sitemap.xml'), env, () => {})).text();
  assert.match(xml, /\/tu-vung<\/loc>/);
  assert.equal(xml.match(/tu=%E5%8B%89%E5%BC%B7</g).length, 1);
  assert.doesNotMatch(xml, /%E4%B8%8B%E6%9B%B8/, 'draft words are left out');
});

test('a grammar page lists the other patterns of its lesson', async () => {
  const grammar = await page('/ngu-phap?mau=1');
  assert.match(grammar.body, /Mẫu khác trong bài.*href="\/ngu-phap\?mau=3"/s);
});

test('structured data cannot close its script tag', () => {
  const html = renderShell(
    shell,
    { title: 't', description: 'd', path: '/', jsonLd: [{ name: '</script><b>' }] },
    origin,
  );
  assert.doesNotMatch(html, /<\/script><b>/);
});

test('text from the database is escaped', () => {
  const html = renderShell(
    shell,
    { title: 'a</title><script>x</script>', description: '"><img>', path: '/x"', body: '<p>ok</p>' },
    origin,
  );
  assert.doesNotMatch(html, /<script>x/);
  assert.doesNotMatch(html, /content=""><img>/);
  assert.match(html, /href="https:\/\/learnjp.dev\/x&quot;"/);
});

test('Han-Viet readings cover every kanji of a word and skip kana', () => {
  assert.equal(hanVietOf('新生活'), 'TÂN SINH HOẠT');
  assert.equal(hanVietOf('一人暮らし'), 'NHẤT NHÂN MỘ');
  assert.equal(hanVietOf('おはよう'), '');
  assert.equal(hanVietOf('大学'), 'ĐẠI HỌC');
});

test('meanings show their Vietnamese half', () => {
  assert.equal(vietnamese('move house / chuyển nhà'), 'chuyển nhà');
  assert.equal(vietnamese('chào buổi sáng'), 'chào buổi sáng');
  assert.equal(vietnamese('Dễ làm / khó làm'), 'Dễ làm / khó làm', 'Vietnamese alternatives stay whole');
  assert.equal(vietnamese('N2 của N1 / N2 thuộc về N1'), 'N2 của N1 / N2 thuộc về N1');
  assert.equal(vietnamese(null), '');
});

test('the sitemap lists fixed pages and published lessons only', async () => {
  const env = { DB: db, QUIZ_REVISION_SECRET: 'x', FRONTEND_URL: origin };
  const res = await serveSitemap(new Request(origin + '/sitemap.xml'), env, () => {});
  assert.match(res.headers.get('content-type'), /application\/xml/);
  const xml = await res.text();
  assert.match(xml, /<loc>https:\/\/learnjp.dev\/tests<\/loc>/);
  assert.match(xml, /<loc>https:\/\/learnjp.dev\/tro-choi<\/loc>/);
  assert.match(xml, /moduleId=1<\/loc>/);
  assert.doesNotMatch(xml, /moduleId=3/);
  assert.match(xml, /\/minna\?bai=50<\/loc>/);
  assert.match(xml, /\/minna\?quyen=2<\/loc>/);
  assert.match(xml, /\/tests\?de=1<\/loc>/);
  assert.doesNotMatch(xml, /\/review/);
  assert.equal(await serveSitemap(new Request(origin + '/other.xml'), env, () => {}), null);
});

test('shadowing lists published dialogues whose every line has a recording, with a page each', async () => {
  const audio = n => `/audio/${String(n).padStart(32, '0')}.mp3`;
  await db.batch([
    db.prepare(
      "INSERT INTO lesson_sections(id,module_id,section_type,title,sort_order,status) VALUES (501,1,'KAIWA','Hội thoại',50,'PUBLISHED'),(502,3,'KAIWA','Hội thoại',50,'PUBLISHED')",
    ),
    db.prepare(
      "INSERT INTO conversations(id,section_id,title,context,sort_order,status) VALUES (601,501,'Ảnh gia đình','Hai người xem ảnh.',1,'PUBLISHED'),(602,501,'Thiếu âm thanh',NULL,2,'PUBLISHED'),(603,501,'Bản nháp',NULL,3,'DRAFT'),(604,502,'Bài nháp',NULL,1,'PUBLISHED')",
    ),
    db.prepare(
      `INSERT INTO conversation_lines(conversation_id,speaker,japanese,hiragana,translation,audio_url,sort_order) VALUES
        (601,'B','はい、父です。','はい、ちちです。','Vâng, là bố tôi.','${audio(2)}',2),
        (601,'A','この人は誰ですか。','このひとはだれですか。','Người này là ai?','${audio(1)}',1),
        (602,'A','こんにちは。',NULL,'Xin chào.','${audio(3)}',1),
        (602,'B','こんにちは。',NULL,'Xin chào.',NULL,2),
        (603,'A','さようなら。',NULL,'Tạm biệt.','${audio(4)}',1),
        (604,'A','ありがとう。',NULL,'Cảm ơn.','${audio(5)}',1)`,
    ),
  ]);
  const dialogues = await content().dialogues('N5');
  assert.deepEqual(
    dialogues.map(d => d.id),
    [601],
    'only published dialogues of published lessons, every line recorded',
  );
  assert.deepEqual(
    dialogues[0].lines.map(l => [l.speaker, l.japanese, l.audioUrl]),
    [
      ['A', 'この人は誰ですか。', audio(1)],
      ['B', 'はい、父です。', audio(2)],
    ],
    'lines in order',
  );
  assert.equal(dialogues[0].moduleId, 1);
  assert.equal((await content().dialogue(601)).title, 'Ảnh gia đình');
  for (const id of [602, 603, 604, 9999]) assert.equal(await content().dialogue(id), null);

  const { readContent } = await load('content');
  const env = { DB: db, QUIZ_REVISION_SECRET: 'x' };
  const read = path => readContent(new Request(origin + '/api/v1/reference/' + path), env);
  assert.equal((await read('dialogues?level=N5')).data.length, 1);
  assert.equal((await read('dialogue?id=601')).data.lines.length, 2);
  await assert.rejects(read('dialogues?level=N9'), { status: 400 });
  await assert.rejects(read('dialogue?id=abc'), { status: 400 });
  await assert.rejects(read('dialogue?id=602'), { status: 404 });

  const list = await page('/shadowing');
  assert.match(list.title, /^Luyện shadowing tiếng Nhật N5: 1 bài hội thoại/);
  assert.match(list.body, /href="\/shadowing\?bai=601"/);
  assert.match(list.body, /href="\/shadowing\?cap=N4"/);
  const one = await page('/shadowing?bai=601');
  assert.equal(one.path, '/shadowing?bai=601');
  assert.match(one.title, /^Shadowing N5: Ảnh gia đình/);
  assert.match(one.body, /この人は誰ですか。.*Người này là ai\?/s);
  assert.match(one.body, /href="\/learning\?moduleId=1"/);
  assert.equal((await page('/shadowing?bai=602')).status, 404);
  assert.equal((await page('/shadowing?cap=N9')).status, 404);

  const xml = await (
    await serveSitemap(new Request(origin + '/sitemap.xml'), { ...env, FRONTEND_URL: origin }, () => {})
  ).text();
  assert.match(xml, /<loc>https:\/\/learnjp.dev\/shadowing<\/loc>/);
  assert.match(xml, /\/shadowing\?bai=601<\/loc>/);
  assert.doesNotMatch(xml, /\/shadowing\?bai=60[234]/);
});
