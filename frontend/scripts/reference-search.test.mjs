import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { transform } from 'esbuild';

// Only the pure helpers: cut the file at the component.
const source = await readFile(new URL('../src/app/components/ReferenceSearch.tsx', import.meta.url), 'utf8');
const helpers = source.slice(source.indexOf('/** Lower case'), source.indexOf('const PER_KIND'));
const { code } = await transform(helpers, { loader: 'ts', format: 'esm' });
const { fold, matchScore } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

test('fold drops Vietnamese tone marks and đ', () => {
  assert.equal(fold('  Học Đông '), 'hoc dong');
});

test('exact beats starts-with beats contains, across fields and slash-separated meanings', () => {
  assert.equal(matchScore('hoc', ['学', 'HỌC', 'học, việc học']), 3);
  assert.equal(matchScore('hoc', ['学生', 'học sinh']), 2);
  assert.equal(matchScore('hoc', ['大学', 'đại học']), 1);
  assert.equal(matchScore('student', ['学生', 'student / học sinh']), 3);
  assert.equal(matchScore(fold('がく'), ['学', 'がく']), 3); // the component folds the query first
  assert.equal(matchScore('xyz', ['学', undefined]), 0);
  assert.equal(matchScore('hoc', ['泣', 'KHẤP', 'khấp, khóc']), 0);
  assert.equal(matchScore('学', ['大学']), 1);
});
