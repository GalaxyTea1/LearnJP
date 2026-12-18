import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Share2 } from 'lucide-react';
import { useAuth } from '../components/auth/AuthProvider';
import { contentApi } from '../services/api';
import { hanVietOf } from '../utils/hanViet';
import { Link, kanjiMeaning } from '../utils/referenceLinks';
import { DAILY_TRIES, dailyShare, dayNumber, guessMatches, kanjiOfDay, maskReading, meaningClue, plain } from './daily';
import { PoolState, saveScore, shareText, useKanjiList } from './shared';

// Kanji of the day: the same kanji for everyone in Vietnam each day. A clue is shown, the learner types
// the Han-Viet reading (marks optional), and every wrong guess opens the next clue. The last clue is the
// kanji itself. Progress is kept on the device; a signed-in result also counts on the weekly board.
const STATE_KEY = 'learnjp_kanji_daily_v1';
const STATS_KEY = 'learnjp_kanji_daily_stats_v1';
type Saved = { day: number; guesses: string[]; done: boolean; won: boolean };
type Stats = { played: number; won: number; streak: number; best: number; lastWin: number };
type Detail = {
  character: string;
  meaning: string;
  onyomi?: string | null;
  kunyomi?: string | null;
  strokeCount?: number | null;
  radical?: string | null;
  level: string;
  exampleWords?: { jp: string; en: string }[] | null;
};
function read<T>(key: string, fallback: T): T {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) || 'null') };
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
const NO_STATS: Stats = { played: 0, won: 0, streak: 0, best: 0, lastWin: 0 };

/** The clues, easiest last. Each hides the reading so only the guess can name it. */
function clues(d: Detail) {
  const char = d.character;
  const example = (d.exampleWords ?? []).find(w => w.jp.includes(char));
  const radical = d.radical
    ? d.radical === char
      ? 'Chữ này tự nó là một bộ thủ.'
      : `Bộ thủ: ${d.radical}`
    : 'Không có bộ thủ riêng.';
  return [
    `Kanji ${d.level}${d.strokeCount ? `, viết với ${d.strokeCount} nét` : ''}.`,
    radical,
    `Nghĩa: ${meaningClue(d.meaning, char)}`,
    `Âm On: ${d.onyomi || '—'} · Âm Kun: ${d.kunyomi || '—'}`,
    example
      ? `Từ ví dụ: ${example.jp.split(char).join('◯')}: ${maskReading(example.en, char)}`
      : `Nghĩa đầy đủ: ${maskReading(kanjiMeaning(d.meaning), char)}`,
    `Chữ hôm nay là ${char}`,
  ];
}
function untilMidnight(now: number) {
  const local = now + 7 * 3600_000;
  const ms = 86_400_000 - (local % 86_400_000);
  return `${Math.floor(ms / 3600_000)} giờ ${Math.floor((ms % 3600_000) / 60_000)} phút`;
}

export function KanjiDaily() {
  const { list: kanjiList, failed, retry } = useKanjiList();
  const { user } = useAuth();
  const day = useMemo(() => dayNumber(), []);
  const target = kanjiList ? kanjiOfDay(kanjiList, day) : null;
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailFailed, setDetailFailed] = useState(false);
  const [saved, setSaved] = useState<Saved>(() => {
    const s = read<Saved>(STATE_KEY, { day, guesses: [], done: false, won: false });
    return s.day === day ? s : { day, guesses: [], done: false, won: false };
  });
  const [stats, setStats] = useState<Stats>(() => read(STATS_KEY, NO_STATS));
  const [guess, setGuess] = useState('');
  const [note, setNote] = useState('');
  const [shareStatus, setShareStatus] = useState('');

  useEffect(() => {
    if (!target) return;
    let active = true;
    contentApi.getKanjiById(target.id).then(
      r => active && setDetail(r.data as Detail),
      () => active && setDetailFailed(true),
    );
    return () => {
      active = false;
    };
  }, [target?.id]);

  if (!kanjiList) return <PoolState failed={failed} retry={retry} />;
  if (!target) return <p className="text-muted-foreground py-8">Chưa có chữ cho hôm nay.</p>;
  if (!detail)
    return detailFailed ? (
      <PoolState failed retry={() => window.location.reload()} />
    ) : (
      <p className="text-muted-foreground py-8" role="status">
        Đang chuẩn bị chữ hôm nay…
      </p>
    );

  const list = clues(detail);
  const shown = saved.done ? list.length : Math.min(list.length, saved.guesses.length + 1);
  const reading = hanVietOf(detail.character);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const g = guess.trim();
    if (!g || saved.done) return;
    if (saved.guesses.some(x => x.toLocaleLowerCase('vi') === g.toLocaleLowerCase('vi'))) {
      setNote('Bạn đã đoán từ này rồi.');
      return;
    }
    setNote('');
    const won = guessMatches(g, detail.character);
    const guesses = [...saved.guesses, g];
    const done = won || guesses.length >= DAILY_TRIES;
    const next = { day, guesses, done, won };
    setSaved(next);
    write(STATE_KEY, next);
    setGuess('');
    if (!won && !done) setNote('Chưa đúng. Đã mở thêm một gợi ý.');
    if (done) {
      const s = {
        played: stats.played + 1,
        won: stats.won + (won ? 1 : 0),
        streak: won ? (stats.lastWin === day - 1 ? stats.streak + 1 : 1) : 0,
        best: 0,
        lastWin: won ? day : stats.lastWin,
      };
      s.best = Math.max(stats.best, s.streak);
      setStats(s);
      write(STATS_KEY, s);
      saveScore(!!user, 'KANJI_DAILY', won ? DAILY_TRIES + 1 - guesses.length : 0, { day });
    }
  };
  const share = async () =>
    setShareStatus(
      await shareText(
        dailyShare(day, saved.guesses.length, saved.won),
        `${window.location.origin}/tro-choi?choi=kanji`,
      ),
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">Chữ #{day}</span>
        <span className="text-sm text-muted-foreground">
          {saved.done ? 'Đã xong' : `Còn ${DAILY_TRIES - saved.guesses.length} lượt đoán`}
        </span>
      </div>
      <ol className="flex flex-col gap-2">
        {list.slice(0, shown).map((clue, i) => (
          <li
            key={i}
            className={`rounded-lg border px-4 py-3 flex gap-3 ${i === shown - 1 && !saved.done ? 'border-accent bg-accent-soft' : 'border-border bg-card'}`}
          >
            <span className="text-xs font-semibold text-muted-foreground w-5 shrink-0 pt-0.5">{i + 1}</span>
            <span lang={i === 3 ? 'ja' : undefined} className={i === 5 ? 'text-lg' : ''}>
              {clue}
            </span>
          </li>
        ))}
      </ol>
      {saved.guesses.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Các lượt đã đoán">
          {saved.guesses.map((g, i) => {
            const right = saved.won && i === saved.guesses.length - 1;
            return (
              <span
                key={i}
                className={`px-3 py-1 rounded-full text-sm border ${right ? 'border-success bg-success-soft' : 'border-seal bg-seal-soft line-through'}`}
              >
                {g}
              </span>
            );
          })}
        </div>
      )}
      {saved.done ? (
        <div className="border border-border bg-card rounded-lg p-5 md:p-6 flex flex-col gap-4" role="status">
          <div className="flex items-center gap-5">
            <span lang="ja" className="font-jp text-6xl font-semibold">
              {detail.character}
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-accent">
                {saved.won ? `Đoán đúng sau ${saved.guesses.length} lượt!` : 'Hết lượt rồi'}
              </span>
              <span className="text-xl font-bold">{reading}</span>
              <span className="text-muted-foreground">
                {/* Some stored meanings are only the reading ("run / tẩu"): then the English says more. */}
                {plain(kanjiMeaning(detail.meaning)) === plain(reading)
                  ? detail.meaning.replace(/^[^—]*—\s*/, '')
                  : kanjiMeaning(detail.meaning)}
              </span>
            </div>
          </div>
          <div className="flex gap-6 text-sm">
            {[
              ['Đã chơi', stats.played],
              ['Đoán đúng', stats.won],
              ['Chuỗi ngày', stats.streak],
              ['Chuỗi dài nhất', stats.best],
            ].map(([label, value]) => (
              <span key={label} className="flex flex-col">
                <span className="text-lg font-bold">{value}</span>
                <span className="text-muted-foreground">{label}</span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={share} className="btn-accent px-5">
              <Share2 size={16} /> Chia sẻ kết quả
            </button>
            <Link href={`/kanji?chu=${encodeURIComponent(detail.character)}`} className="btn-outline px-5">
              Học chữ này <ArrowRight size={16} />
            </Link>
          </div>
          {shareStatus && (
            <p className="text-sm text-muted-foreground" role="status">
              {shareStatus}
            </p>
          )}
          <p className="text-sm text-muted-foreground">Chữ mới sau {untilMidnight(Date.now())}.</p>
          {!user && (
            <p className="text-sm text-muted-foreground">Đăng nhập để điểm được tính vào bảng xếp hạng tuần.</p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <label htmlFor="kanji-guess" className="text-sm font-semibold">
            Âm Hán Việt của chữ hôm nay là gì?
          </label>
          <div className="flex gap-2">
            <input
              id="kanji-guess"
              value={guess}
              onChange={e => setGuess(e.target.value.slice(0, 20))}
              placeholder="Ví dụ: học, nhật, tâm"
              autoComplete="off"
              autoCapitalize="off"
              className="flex-1 min-w-0 border border-border bg-card rounded-lg px-3 py-2.5 text-base"
            />
            <button type="submit" disabled={!guess.trim()} className="btn-accent px-5 disabled:opacity-50">
              Đoán
            </button>
          </div>
          <p className="text-sm text-muted-foreground" role="status">
            {note || 'Gõ có dấu hay không dấu đều được.'}
          </p>
        </form>
      )}
    </div>
  );
}
