import { useEffect, useRef, useState } from 'react';
import { ArrowRight, RefreshCw, Swords, Timer } from 'lucide-react';
import { useAuth } from '../components/auth/AuthProvider';
import {
  DUEL_QUESTIONS,
  DUEL_TIERS,
  LEVELS,
  newSeed,
  decodeChallenge,
  encodeChallenge,
  makeQuestion,
  random,
  resolve,
  type Level,
  type Question,
  type Spec,
} from './questions';
import { PoolState, QuestionCard, saveScore, shareText, showGame, usePool } from './shared';
import { navigateUrl } from '../services/navigation';

// A challenge between friends without playing at the same time: the ten questions and the
// challenger's score travel in the link, so the friend answers exactly the same questions.
const NAME_KEY = 'learnjp_duel_name';
const DUEL_LEVELS = LEVELS;
const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
};
const seconds = (ms: number) => Math.max(0, Math.round(ms / 1000));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type Result = { score: number; seconds: number; specs: Spec[]; level: Level };

export function Duel({ link }: { link: string | null }) {
  const { user } = useAuth();
  const challenge = decodeChallenge(link);
  const own = user?.displayName && user.displayName !== user.username ? user.displayName : '';
  const [name, setName] = useState(() => readName() || own);
  const [level, setLevel] = useState<Level>(challenge?.level ?? 'N5');
  // A challenge's questions come from its own level.
  const { pool, failed, retry } = usePool(challenge?.level ?? level);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [now, setNow] = useState(Date.now());
  const [shareStatus, setShareStatus] = useState('');
  const started = useRef(0);
  const timer = useRef<number>();

  // The clock while playing.
  useEffect(() => {
    if (!questions || result) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [questions, result]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!pool) return <PoolState failed={failed} retry={retry} />;
  const accepted = challenge && challenge.specs.map(s => resolve(pool, s));
  const broken = !!accepted && accepted.some(q => !q);

  const begin = (list: Question[], lvl: Level) => {
    try {
      if (name.trim()) localStorage.setItem(NAME_KEY, name.trim());
    } catch {}
    setLevel(lvl);
    setQuestions(list);
    setIndex(0);
    setChosen(null);
    setScore(0);
    setPicks([]);
    setResult(null);
    setShareStatus('');
    started.current = Date.now();
    setNow(Date.now());
    showGame();
  };
  const fresh = () => {
    const rng = random(newSeed()),
      used = new Set<string>();
    const specs = DUEL_TIERS.map(tier => makeQuestion(pool, tier, rng, used));
    if (specs.some(s => !s)) return;
    begin(
      specs.map(s => resolve(pool, s!)!),
      level,
    );
  };
  const choose = (i: number) => {
    if (!questions || chosen !== null) return;
    setChosen(i);
    const right = i === questions[index].answer;
    const total = score + (right ? 1 : 0);
    setScore(total);
    setPicks([...picks, i]);
    // A short look at the answer (longer after a wrong one, to read the right answer), then the next question.
    timer.current = window.setTimeout(
      () => {
        if (index + 1 < questions.length) {
          setIndex(index + 1);
          setChosen(null);
        } else {
          const r = { score: total, seconds: seconds(Date.now() - started.current), specs: questions, level };
          setResult(r);
          saveScore(!!user, 'DUEL', total, { seconds: r.seconds, level });
        }
      },
      right ? 800 : 1800,
    );
  };
  const share = async () => {
    if (!result) return;
    const payload = encodeChallenge({ ...result, name: name.trim() });
    const url = `${window.location.origin}/tro-choi?thach=${encodeURIComponent(payload)}`;
    setShareStatus(
      await shareText(
        `Mình đúng ${result.score}/${DUEL_QUESTIONS} câu tiếng Nhật ${result.level} trong ${clock(result.seconds)}. Dám đấu với mình không?`,
        url,
      ),
    );
  };

  // —— Playing ——
  if (questions && !result) {
    const q = questions[index];
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold">
            Câu {index + 1}/{questions.length}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground tabular-nums">
            <Timer size={15} /> {clock(seconds(now - started.current))}
          </span>
          <span className="text-muted-foreground">Đúng {score}</span>
        </div>
        <span className="h-1.5 w-full rounded-full bg-muted overflow-hidden flex">
          <span className="h-full bg-accent" style={{ width: `${(index / questions.length) * 100}%` }} />
        </span>
        <QuestionCard question={q} chosen={chosen} onChoose={choose} />
      </div>
    );
  }

  // —— Result ——
  if (result) {
    const versus = challenge && !broken ? challenge : null;
    const won =
      versus && (result.score > versus.score || (result.score === versus.score && result.seconds < versus.seconds));
    const tie = versus && result.score === versus.score && result.seconds === versus.seconds;
    return (
      <div className="flex flex-col gap-5">
        <div className="border border-border bg-card rounded-lg p-5 md:p-6 flex flex-col gap-4" role="status">
          {versus ? (
            <>
              <span className="text-xs font-semibold text-accent">
                {tie ? 'Hòa!' : won ? 'Bạn thắng!' : `${versus.name} thắng lần này`}
              </span>
              <div className="flex gap-3">
                {[
                  ['Bạn', result.score, result.seconds, won || tie],
                  [versus.name, versus.score, versus.seconds, !won || tie],
                ].map(([who, s, t, best]) => (
                  <div
                    key={String(who)}
                    className={`flex-1 rounded-lg border p-4 flex flex-col gap-1 ${best ? 'border-accent bg-accent-soft' : 'border-border'}`}
                  >
                    <span className="text-sm font-semibold truncate">{who}</span>
                    <span className="text-2xl font-bold">
                      {s}/{DUEL_QUESTIONS}
                    </span>
                    <span className="text-sm text-muted-foreground">{clock(Number(t))}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">Bằng điểm thì ai nhanh hơn thắng.</p>
            </>
          ) : (
            <>
              <span className="text-xs font-semibold text-accent">Xong {result.level}</span>
              <p className="text-3xl font-bold">
                {result.score}/{DUEL_QUESTIONS} câu đúng
              </p>
              <p className="text-muted-foreground">Thời gian: {clock(result.seconds)}</p>
            </>
          )}
          <p className="text-sm">Gửi link cho bạn bè: họ sẽ trả lời đúng 10 câu này và thấy ngay ai giỏi hơn.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={share} className="btn-accent px-5">
              <Swords size={16} /> {versus ? 'Thách đấu lại' : 'Gửi lời thách đấu'}
            </button>
            <button
              onClick={() => {
                if (link) navigateUrl('/tro-choi?choi=thach-dau');
                setResult(null);
                setQuestions(null);
              }}
              className="btn-outline px-5"
            >
              <RefreshCw size={16} /> Chơi bộ câu mới
            </button>
          </div>
          {shareStatus && (
            <p className="text-sm text-muted-foreground" role="status">
              {shareStatus}
            </p>
          )}
          {!user && (
            <p className="text-sm text-muted-foreground">Đăng nhập để điểm được tính vào bảng xếp hạng tuần.</p>
          )}
        </div>
        {questions && picks.some((p, i) => p !== questions[i].answer) && (
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold">Các câu trả lời sai</h3>
            <ul className="flex flex-col gap-2">
              {questions.map((q, i) =>
                picks[i] === q.answer ? null : (
                  <li key={i} className="border border-border rounded-lg px-4 py-3 flex flex-col gap-1 text-sm">
                    <span
                      lang={q.japanesePrompt ? 'ja' : undefined}
                      className={q.japanesePrompt ? 'font-jp text-lg' : ''}
                    >
                      {q.prompt}
                    </span>
                    <span>
                      Đáp án: <strong lang={q.japaneseOptions ? 'ja' : undefined}>{q.options[q.answer]}</strong>
                      {picks[i] !== undefined && (
                        <span className="text-muted-foreground">
                          {' '}
                          · bạn chọn <span lang={q.japaneseOptions ? 'ja' : undefined}>{q.options[picks[i]]}</span>
                        </span>
                      )}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // —— Setup ——
  const nameField = (
    <label className="flex flex-col gap-1.5 text-sm max-w-xs">
      <span className="font-semibold">Tên của bạn (hiện cho người nhận link)</span>
      <input
        value={name}
        onChange={e => setName(e.target.value.slice(0, 24))}
        placeholder="Ví dụ: Lan Anh"
        className="border border-border bg-card rounded-lg px-3 py-2.5 text-base"
        maxLength={24}
      />
    </label>
  );
  if (challenge && !broken)
    return (
      <div className="flex flex-col gap-5">
        <div className="border border-accent bg-accent-soft rounded-lg p-5 flex flex-col gap-2">
          <span className="text-xs font-semibold text-accent">Lời thách đấu · {challenge.level}</span>
          <p className="text-lg">
            <strong>{challenge.name}</strong> đúng {challenge.score}/{DUEL_QUESTIONS} câu trong{' '}
            {clock(challenge.seconds)}.
          </p>
          <p className="text-sm text-muted-foreground">
            Bạn sẽ trả lời đúng 10 câu đó. Nhiều câu đúng hơn thì thắng, bằng điểm thì ai nhanh hơn thắng.
          </p>
        </div>
        {nameField}
        <button onClick={() => begin(accepted as Question[], challenge.level)} className="btn-accent px-6 self-start">
          <Swords size={18} /> Nhận lời thách đấu <ArrowRight size={16} />
        </button>
      </div>
    );
  return (
    <div className="flex flex-col gap-5">
      {broken && (
        <p className="text-sm text-seal">
          Link thách đấu này dùng câu hỏi không còn trong kho. Bạn có thể chơi một bộ câu mới.
        </p>
      )}
      <p>
        Trả lời 10 câu thật nhanh, rồi gửi link cho bạn bè qua Zalo hay Messenger. Họ sẽ gặp đúng 10 câu đó, có tính
        giờ, và thấy ngay ai thắng.
      </p>
      <p className="text-sm text-muted-foreground">
        10 câu khó dần trong cấp bạn chọn: nghĩa của từ và mẫu ngữ pháp, rồi cách đọc và âm On, cuối cùng là âm Kun và
        các bài cuối cấp.
      </p>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Cấp độ</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Cấp độ">
          {DUEL_LEVELS.map(l => (
            <button
              key={l}
              role="radio"
              aria-checked={level === l}
              onClick={() => setLevel(l)}
              className={`px-4 min-h-11 rounded-full border text-sm font-semibold ${
                level === l ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-card'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      {nameField}
      <button onClick={fresh} className="btn-accent px-6 self-start">
        <Swords size={18} /> Bắt đầu <ArrowRight size={16} />
      </button>
    </div>
  );
}
