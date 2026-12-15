// Splits a Japanese sentence into plain text and links: the longest known word that contains a kanji,
// else a single kanji that has a page. Kana-only words (です, の) are never linked.
export interface Segment {
  text: string;
  word?: boolean;
  kanji?: boolean;
}
const HAN = /\p{Script=Han}/u;
const MAX_WORD = 8;
// Kanji right before these are a name (田中さん): left as text rather than split into wrong words.
const NAME_SUFFIX = /^(さん|くん|君|ちゃん|さま|様|氏)/;
// The same after a name written in kanji (田中先生): the name stays text, the title is still linked.
const HAN_TITLES = ['先生', '様', '氏', '君'];

export function linkSegments(text: string, words: Set<string>, kanji: Set<string>, self = ''): Segment[] {
  const chars = [...text];
  const out: Segment[] = [];
  const plain = (s: string) => {
    const last = out[out.length - 1];
    if (last && !last.word && !last.kanji) last.text += s;
    else out.push({ text: s });
  };
  for (let i = 0; i < chars.length;) {
    if (HAN.test(chars[i]) && (i === 0 || !HAN.test(chars[i - 1]))) {
      let end = i;
      while (end < chars.length && HAN.test(chars[end])) end++;
      if (NAME_SUFFIX.test(chars.slice(end).join(''))) {
        plain(chars.slice(i, end).join(''));
        i = end;
        continue;
      }
      const run = chars.slice(i, end).join('');
      const title = HAN_TITLES.find(t => run.endsWith(t) && run.length > t.length);
      if (title) {
        plain(run.slice(0, run.length - title.length));
        i = end - [...title].length;
        continue;
      }
    }
    let matched = 0;
    for (let n = Math.min(MAX_WORD, chars.length - i); n >= 1; n--) {
      const candidate = chars.slice(i, i + n).join('');
      // The page's own word stays whole and unlinked.
      if (n > 1 && candidate === self) {
        plain(candidate);
        matched = n;
        break;
      }
      if (candidate !== self && HAN.test(candidate) && words.has(candidate)) {
        out.push({ text: candidate, word: true });
        matched = n;
        break;
      }
    }
    if (matched) {
      i += matched;
      continue;
    }
    const ch = chars[i];
    if (HAN.test(ch) && kanji.has(ch) && ch !== self) out.push({ text: ch, kanji: true });
    else plain(ch);
    i++;
  }
  return out;
}
