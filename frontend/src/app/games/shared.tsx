import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { contentApi, gamesApi, type GameType } from '../services/api';
import type { Pool, Question } from './questions';
import { VOCAB_LEVELS } from './questions';

// What the games share: the question pool, one question on screen, saving a round, and sharing.

/** Brings the game into view when a round starts, so the answers are not below the page header on a phone. */
export function showGame() {
  // After React has drawn the first question. (Not requestAnimationFrame: it does not run in a background tab.)
  window.setTimeout(
    () => document.getElementById('game-area')?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
    0,
  );
}

let poolPromise: Promise<Pool> | null = null;
/** Kanji, grammar and the N5/N4 word lists: the edge-cached reference indexes the app already uses. */
export function loadPool() {
  poolPromise ??= Promise.all([
    contentApi.getReference('kanji'),
    contentApi.getReference('grammar'),
    ...VOCAB_LEVELS.map(level => contentApi.getVocabList(level)),
  ]).then(
    ([kanji, grammar, ...vocab]) => ({
      kanji: kanji.data,
      grammar: grammar.data,
      vocab: Object.fromEntries(VOCAB_LEVELS.map((level, i) => [level, vocab[i].data])),
    }),
    error => {
      poolPromise = null;
      throw error;
    },
  );
  return poolPromise;
}
export function usePool() {
  const [pool, setPool] = useState<Pool | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setFailed(false);
    loadPool().then(
      value => active && setPool(value),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  return { pool, failed, retry: () => setAttempt(n => n + 1) };
}

export function PoolState({ failed, retry }: { failed: boolean; retry: () => void }) {
  return failed ? (
    <div className="flex flex-col items-start gap-3 py-8">
      <p className="text-muted-foreground">Không tải được câu hỏi. Kiểm tra kết nối mạng rồi thử lại.</p>
      <button onClick={retry} className="btn-outline px-5">
        Thử lại
      </button>
    </div>
  ) : (
    <p className="text-muted-foreground py-8" role="status">
      Đang chuẩn bị câu hỏi…
    </p>
  );
}

const LETTERS = ['A', 'B', 'C', 'D'];
/** One question: the prompt in large type and four options. After an answer, right and wrong are marked. */
export function QuestionCard({
  question,
  chosen,
  hidden = [],
  hint,
  onChoose,
}: {
  question: Question;
  chosen: number | null;
  hidden?: number[];
  hint?: string | null;
  onChoose: (index: number) => void;
}) {
  const done = chosen !== null;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-2 text-center py-4">
        <span className="text-xs font-semibold text-muted-foreground">
          {question.level} · {question.ask}
        </span>
        <span
          lang="ja"
          className={`font-jp font-semibold break-words max-w-full ${question.prompt.length > 8 ? 'text-2xl md:text-3xl' : 'text-5xl md:text-6xl'}`}
        >
          {question.prompt}
        </span>
        {hint && <span className="text-sm text-accent">{hint}</span>}
      </div>
      <div className="flex flex-col md:flex-row md:flex-wrap gap-3">
        {question.options.map((option, i) => {
          const right = done && i === question.answer,
            wrong = done && i === chosen && i !== question.answer;
          const gone = hidden.includes(i) && !right;
          return (
            <button
              key={i}
              disabled={done || gone}
              onClick={() => onChoose(i)}
              aria-label={`${LETTERS[i]}. ${option}`}
              className={`md:basis-[calc(50%-0.375rem)] min-h-14 px-4 py-3 rounded-lg border text-left flex items-center gap-3 transition-colors ${
                right
                  ? 'border-success bg-success-soft'
                  : wrong
                    ? 'border-seal bg-seal-soft'
                    : gone
                      ? 'border-border opacity-30'
                      : 'border-border bg-card hover:border-foreground disabled:hover:border-border'
              }`}
            >
              <span className="text-xs font-semibold text-muted-foreground w-4 shrink-0">{LETTERS[i]}</span>
              <span lang={question.kind === 'vr' ? 'ja' : undefined} className={`flex-1 ${gone ? 'invisible' : ''}`}>
                {option}
              </span>
              {right && <Check size={18} className="text-success shrink-0" aria-label="Đúng" />}
              {wrong && <X size={18} className="text-seal shrink-0" aria-label="Sai" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Saves a finished round for a signed-in learner; guests and failures are silent. */
export function saveScore(signedIn: boolean, game: GameType, score: number, details?: Record<string, unknown>) {
  if (!signedIn) return;
  gamesApi.score(game, score, details).catch(() => {});
}

/** Opens the share sheet, or copies the text where there is none. Returns a message to show, if any. */
export async function shareText(text: string, url: string): Promise<string> {
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      return '';
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    return 'Đã sao chép, dán vào nơi bạn muốn chia sẻ.';
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return '';
    return 'Không chia sẻ được trên trình duyệt này.';
  }
}
