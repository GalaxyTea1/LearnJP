import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Flag, Lightbulb, Mountain, RefreshCw, Scissors, Share2 } from 'lucide-react';
import { useAuth } from '../components/auth/AuthProvider';
import {
  CLIMB_STEPS,
  LEVELS,
  SAFE_STEPS,
  estimate,
  fallTo,
  halve,
  makeQuestion,
  random,
  resolve,
  stepLevel,
  type Question,
} from './questions';
import { PoolState, QuestionCard, saveScore, shareText, showGame, usePool } from './shared';
import { Link } from '../utils/referenceLinks';

// The Fuji climb: fifteen questions, three per level from N5 to N1. A wrong answer drops the climber to
// the last safe station passed (step 5 or 10); stopping keeps every step climbed. Three helps per climb.
type Help = 'half' | 'hint' | 'swap';
type End = { steps: number; stopped: boolean };

export function FujiClimb() {
  const { pool, failed, retry } = usePool();
  const { user } = useAuth();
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
    // A level with too few items borrows from the next level down, so the climb never stalls.
    const levels = LEVELS.slice(0, LEVELS.indexOf(stepLevel(at)) + 1).reverse();
    let spec = null;
    for (const level of levels) if ((spec = makeQuestion(pool, level, rng.current, seen.current))) break;
    const q = spec && resolve(pool, spec);
    setQuestion(q);
    setChosen(null);
    setHidden([]);
    setHint(null);
  };
  const start = () => {
    rng.current = random((Date.now() ^ (Math.random() * 2 ** 32)) >>> 0);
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
    saveScore(!!user, 'FUJI', result.steps, { stopped: result.stopped });
  };
  const choose = (i: number) => {
    if (!question || chosen !== null) return;
    setChosen(i);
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
      else setHidden([[0, 1, 2, 3].find(i => i !== question.answer)!]);
    } else next(step);
  };

  const result = end && estimate(end.steps);
  const share = async () => {
    if (!end || !result) return;
    const level = result.level ? ` (trình độ khoảng ${result.level})` : '';
    setShareStatus(
      await shareText(
        `Mình leo được ${end.steps}/${CLIMB_STEPS} bậc núi Phú Sĩ tiếng Nhật trên LearnJP${level}. Bạn leo được bao nhiêu?`,
        `${window.location.origin}/tro-choi?choi=phu-si`,
      ),
    );
  };
  const ladder = useMemo(() => Array.from({ length: CLIMB_STEPS }, (_, i) => CLIMB_STEPS - i), []);

  if (!pool) return <PoolState failed={failed} retry={retry} />;

  if (!playing)
    return (
      <div className="flex flex-col gap-6">
        {end && result ? (
          <div className="border border-border bg-card rounded-lg p-5 md:p-6 flex flex-col gap-3" role="status">
            <span className="text-xs font-semibold text-accent">
              {end.stopped ? 'Bạn đã dừng lại' : end.steps === CLIMB_STEPS ? 'Lên tới đỉnh!' : 'Trượt chân rồi'}
            </span>
            <p className="text-3xl font-bold">
              {end.steps}/{CLIMB_STEPS} bậc
            </p>
            <p>{result.text}</p>
            {!end.stopped && end.steps < CLIMB_STEPS && question && (
              <p className="text-sm text-muted-foreground">
                Câu vừa rồi: <span lang="ja">{question.prompt}</span> → {question.options[question.answer]}.
                {(question.kind === 'hv' || question.kind === 'km') && (
                  <>
                    {' '}
                    <Link href={`/kanji?chu=${encodeURIComponent(question.prompt)}`} className="text-accent underline">
                      Xem chữ này
                    </Link>
                  </>
                )}
              </p>
            )}
            {!user && (
              <p className="text-sm text-muted-foreground">Đăng nhập để điểm được tính vào bảng xếp hạng tuần.</p>
            )}
            <div className="flex flex-wrap gap-3 mt-1">
              <button onClick={start} className="btn-accent px-5">
                <RefreshCw size={16} /> Leo lại
              </button>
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
        ) : (
          <div className="flex flex-col gap-4">
            <p>
              Leo 15 bậc lên đỉnh Phú Sĩ, mỗi bậc một câu hỏi. Ba bậc đầu là N5, rồi khó dần qua N4, N3, N2 và ba bậc
              cuối là N1. Bạn dừng ở bậc nào, đó là trình độ hiện tại của bạn.
            </p>
            <ul className="text-sm text-muted-foreground flex flex-col gap-1.5 list-disc pl-5">
              <li>Trả lời sai: trượt về trạm nghỉ gần nhất đã qua (bậc 5 hoặc bậc 10).</li>
              <li>Muốn chắc ăn: bấm "Dừng lại" để giữ số bậc đã leo.</li>
              <li>Ba quyền trợ giúp, mỗi quyền dùng một lần: bỏ 2 đáp án sai, gợi ý, đổi câu khác.</li>
            </ul>
          </div>
        )}
        {!end && (
          <button onClick={start} className="btn-accent px-6 self-start">
            <Mountain size={18} /> Bắt đầu leo <ArrowRight size={16} />
          </button>
        )}
      </div>
    );

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <ol className="hidden md:flex flex-col gap-0.5 w-36 shrink-0 text-sm" aria-label="Các bậc">
        {ladder.map(s => (
          <li
            key={s}
            className={`flex justify-between px-3 py-1 rounded ${
              s === step
                ? 'bg-accent text-accent-foreground font-semibold'
                : s < step
                  ? 'text-success'
                  : 'text-muted-foreground'
            }`}
          >
            <span>
              Bậc {s}
              {SAFE_STEPS.includes(s) && <Flag size={12} className="inline ml-1 align-[-1px]" aria-label="trạm nghỉ" />}
            </span>
            <span>{stepLevel(s)}</span>
          </li>
        ))}
      </ol>
      <div className="flex-1 flex flex-col gap-5 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">
            Bậc {step}/{CLIMB_STEPS}
            <span className="md:hidden text-muted-foreground font-normal"> · {stepLevel(step)}</span>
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
          <QuestionCard question={question} chosen={chosen} hidden={hidden} hint={hint} onChoose={choose} />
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
              disabled={used.includes(kind) || chosen !== null}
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
