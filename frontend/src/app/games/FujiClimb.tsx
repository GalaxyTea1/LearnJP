import { useRef, useState } from 'react';
import { ArrowRight, Flag, Lightbulb, Mountain, RefreshCw, Scissors, Share2 } from 'lucide-react';
import { useAuth } from '../components/auth/AuthProvider';
import {
  CLIMB_STEPS,
  LEVELS,
  SAFE_STEPS,
  STAGES,
  fallTo,
  halve,
  makeQuestion,
  newSeed,
  random,
  resolve,
  stepTier,
  verdict,
  type Level,
  type Question,
  type Tier,
} from './questions';
import { PoolState, QuestionCard, saveScore, shareText, showGame, usePool } from './shared';
import { Link, referencePath, wordPath } from '../utils/referenceLinks';

// The Fuji climb: fifteen questions in the level the learner picks, in three stages that get harder
// (steps 1–5, 6–10, 11–15). A wrong answer drops the climber to the last safe station passed (step 5
// or 10); stopping keeps every step climbed. Three helps per climb, each once.
type Help = 'half' | 'hint' | 'swap';
type End = { steps: number; stopped: boolean };
const LEVEL_KEY = 'learnjp_fuji_level';
function savedLevel(): Level {
  try {
    const value = localStorage.getItem(LEVEL_KEY) as Level | null;
    return value && LEVELS.includes(value) ? value : 'N5';
  } catch {
    return 'N5';
  }
}
const TIERS: Tier[] = [3, 2, 1];

/** Where to read about the item a question was on. */
function itemPath(q: Question) {
  if (q.kind === 'gm') return referencePath('grammar', { id: q.ids[q.answer], name: '' });
  if (q.kind === 'ko' || q.kind === 'kk') return referencePath('kanji', { id: 0, name: q.prompt });
  return wordPath(q.prompt);
}

export function FujiClimb() {
  const { user } = useAuth();
  const [level, setLevel] = useState<Level>(savedLevel);
  const { pool, failed, retry } = usePool(level);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(1);
  const [question, setQuestion] = useState<Question | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [used, setUsed] = useState<Help[]>([]);
  const [hidden, setHidden] = useState<number[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [end, setEnd] = useState<End | null>(null);
  const [shareStatus, setShareStatus] = useState('');
  const rng = useRef(random(1));
  const seen = useRef(new Set<string>());

  const next = (at: number) => {
    if (!pool) return;
    const spec = makeQuestion(pool, stepTier(at), rng.current, seen.current);
    setQuestion(spec && resolve(pool, spec));
    setChosen(null);
    setHidden([]);
    setHint(null);
  };
  const choose = (value: Level) => {
    setLevel(value);
    setEnd(null);
    try {
      localStorage.setItem(LEVEL_KEY, value);
    } catch {}
  };
  const start = () => {
    if (!pool) return;
    rng.current = random(newSeed());
    seen.current = new Set();
    setPlaying(true);
    setStep(1);
    setUsed([]);
    setEnd(null);
    setShareStatus('');
    next(1);
    showGame();
  };
  const finish = (result: End) => {
    setEnd(result);
    setPlaying(false);
    saveScore(!!user, 'FUJI', result.steps, { level, stopped: result.stopped });
  };
  const advance = () => {
    if (!question || chosen === null) return;
    if (chosen !== question.answer) return finish({ steps: fallTo(step), stopped: false });
    if (step === CLIMB_STEPS) return finish({ steps: CLIMB_STEPS, stopped: false });
    setStep(step + 1);
    next(step + 1);
  };
  const help = (kind: Help) => {
    if (!question || chosen !== null || used.includes(kind)) return;
    setUsed([...used, kind]);
    if (kind === 'half') setHidden(halve(question));
    else if (kind === 'hint') {
      // Grammar has no hint of its own: the help removes one wrong option instead.
      if (question.hint) setHint(question.hint);
      else setHidden([[0, 1, 2, 3].find(i => i !== question.answer && !hidden.includes(i))!]);
    } else next(step);
  };

  const result = end && verdict(end.steps, level);
  const share = async () => {
    if (!end) return;
    setShareStatus(
      await shareText(
        `Mình leo được ${end.steps}/${CLIMB_STEPS} bậc núi Phú Sĩ tiếng Nhật ${level} trên LearnJP. Bạn leo được bao nhiêu?`,
        `${window.location.origin}/tro-choi?choi=phu-si`,
      ),
    );
  };

  // —— Choosing a level, and the result of the last climb ——
  if (!playing)
    return (
      <div className="flex flex-col gap-6">
        {end && result && (
          <div className="border border-border bg-card rounded-lg p-5 md:p-6 flex flex-col gap-3" role="status">
            <span className="text-xs font-semibold text-accent">
              {level} ·{' '}
              {end.stopped ? 'Bạn đã dừng lại' : end.steps === CLIMB_STEPS ? 'Lên tới đỉnh!' : 'Trượt chân rồi'}
            </span>
            <p className="text-3xl font-bold">
              {end.steps}/{CLIMB_STEPS} bậc
            </p>
            <p>{result.text}</p>
            {!end.stopped && end.steps < CLIMB_STEPS && question && (
              <p className="text-sm text-muted-foreground">
                Câu vừa rồi: <span lang={question.japanesePrompt ? 'ja' : undefined}>{question.prompt}</span> →{' '}
                <span lang={question.japaneseOptions ? 'ja' : undefined} className="text-foreground font-semibold">
                  {question.options[question.answer]}
                </span>
                .{' '}
                <Link href={itemPath(question)} className="text-accent underline">
                  Xem lại
                </Link>
              </p>
            )}
            {!user && (
              <p className="text-sm text-muted-foreground">Đăng nhập để điểm được tính vào bảng xếp hạng tuần.</p>
            )}
            <div className="flex flex-wrap gap-3 mt-1">
              {result.next ? (
                <button onClick={() => choose(result.next!)} className="btn-accent px-5">
                  Chọn {result.next} <ArrowRight size={16} />
                </button>
              ) : (
                <button onClick={start} disabled={!pool} className="btn-accent px-5 disabled:opacity-50">
                  <RefreshCw size={16} /> Leo lại {level}
                </button>
              )}
              <button onClick={share} className="btn-outline px-5">
                <Share2 size={16} /> Chia sẻ kết quả
              </button>
            </div>
            {shareStatus && (
              <p className="text-sm text-muted-foreground" role="status">
                {shareStatus}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Chọn cấp độ</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Cấp độ">
            {LEVELS.map(l => (
              <button
                key={l}
                role="radio"
                aria-checked={level === l}
                onClick={() => choose(l)}
                className={`px-5 min-h-11 rounded-full border text-sm font-semibold ${
                  level === l ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-card'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p>
            Leo 15 bậc, mỗi bậc một câu hỏi {level}. Càng lên cao câu hỏi càng khó, chia làm ba chặng với hai trạm nghỉ:
          </p>
          <ol className="flex flex-col gap-2">
            {([1, 2, 3] as Tier[]).map(t => (
              <li key={t} className="flex gap-3 text-sm">
                <span className="font-semibold w-36 shrink-0 whitespace-nowrap">
                  {STAGES[t].name}{' '}
                  <span className="text-muted-foreground font-normal">
                    · bậc {t * 5 - 4}–{t * 5}
                  </span>
                </span>
                <span className="text-muted-foreground">{STAGES[t].text}</span>
              </li>
            ))}
          </ol>
          <ul className="text-sm text-muted-foreground flex flex-col gap-1.5 list-disc pl-5">
            <li>Trả lời sai: trượt về trạm nghỉ gần nhất đã qua (bậc 5 hoặc bậc 10).</li>
            <li>Muốn chắc ăn: bấm "Dừng lại" để giữ số bậc đã leo.</li>
            <li>Ba quyền trợ giúp, mỗi quyền dùng một lần: bỏ 2 đáp án sai, gợi ý, đổi câu khác.</li>
          </ul>
        </div>

        {pool || !failed ? (
          <button onClick={start} disabled={!pool} className="btn-accent px-6 self-start disabled:opacity-60">
            <Mountain size={18} /> {pool ? `Bắt đầu leo ${level}` : 'Đang chuẩn bị câu hỏi…'}
            {pool && <ArrowRight size={16} />}
          </button>
        ) : (
          <PoolState failed retry={retry} />
        )}
      </div>
    );

  // —— Climbing ——
  const tier = stepTier(step);
  return (
    <div className="flex flex-col md:flex-row gap-6">
      <ol className="hidden md:flex flex-col gap-0.5 w-40 shrink-0 text-sm" aria-label="Các bậc">
        {TIERS.map(t => (
          <li key={t} className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-muted-foreground px-3 pt-2 pb-1">{STAGES[t].name}</span>
            <ol className="flex flex-col gap-0.5">
              {Array.from({ length: 5 }, (_, i) => t * 5 - i).map(s => (
                <li
                  key={s}
                  className={`flex justify-between items-center px-3 py-1 rounded ${
                    s === step
                      ? 'bg-accent text-accent-foreground font-semibold'
                      : s < step
                        ? 'text-success'
                        : 'text-muted-foreground'
                  }`}
                >
                  <span>Bậc {s}</span>
                  {SAFE_STEPS.includes(s) && <Flag size={12} aria-label="trạm nghỉ" />}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
      <div className="flex-1 flex flex-col gap-5 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">
            {level} · Bậc {step}/{CLIMB_STEPS}
            <span className="text-muted-foreground font-normal"> · {STAGES[tier].name}</span>
          </span>
          <button
            onClick={() => finish({ steps: step - 1, stopped: true })}
            disabled={chosen !== null}
            className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-40"
          >
            Dừng lại ({step - 1} bậc)
          </button>
        </div>
        <span className="h-1.5 w-full rounded-full bg-muted overflow-hidden flex md:hidden">
          <span className="h-full bg-accent" style={{ width: `${((step - 1) / CLIMB_STEPS) * 100}%` }} />
        </span>
        {question ? (
          <QuestionCard question={question} chosen={chosen} hidden={hidden} hint={hint} onChoose={setChosen} />
        ) : (
          <p className="text-muted-foreground">Không tạo được câu hỏi cho bậc này.</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['half', '50:50', Scissors],
              ['hint', 'Gợi ý', Lightbulb],
              ['swap', 'Đổi câu', RefreshCw],
            ] as const
          ).map(([kind, label, Icon]) => (
            <button
              key={kind}
              onClick={() => help(kind)}
              disabled={used.includes(kind) || chosen !== null || !question}
              className="btn-outline px-4 text-sm disabled:opacity-40"
            >
              <Icon size={15} /> {label}
            </button>
          ))}
          {chosen !== null && (
            <button onClick={advance} className="btn-accent px-5 ml-auto">
              {chosen === question?.answer ? (step === CLIMB_STEPS ? 'Lên đỉnh' : 'Bậc tiếp') : 'Xem kết quả'}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
