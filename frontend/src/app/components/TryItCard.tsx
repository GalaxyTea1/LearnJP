import { useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, Volume2 } from 'lucide-react';
import { useJapaneseSpeech } from '../screens/study/useJapaneseSpeech';

// A first taste of a lesson on the home page: hear a greeting from N5 Bài 1 and pick its meaning.
// The words and meanings are the lesson's own.
const WORDS = [
  { jp: 'おはようございます', romaji: 'ohayou gozaimasu', meaning: 'Chào buổi sáng' },
  { jp: 'こんにちは', romaji: 'konnichiwa', meaning: 'Xin chào (ban ngày)' },
  { jp: 'こんばんは', romaji: 'konbanwa', meaning: 'Chào buổi tối' },
  { jp: 'さようなら', romaji: 'sayounara', meaning: 'Tạm biệt' },
  { jp: 'ありがとう', romaji: 'arigatou', meaning: 'Cảm ơn' },
  { jp: 'すみません', romaji: 'sumimasen', meaning: 'Xin lỗi' },
];

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TryItCard({ onStart, startLabel, words }: { onStart: () => void; startLabel: string; words: number }) {
  const speech = useJapaneseSpeech('home-try');
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { word, options } = useMemo(() => {
    const [word, ...rest] = shuffle(WORDS);
    return { word, options: shuffle([word, ...rest.slice(0, 2)]) };
  }, [round]);
  const answered = picked !== null;
  const right = answered && options[picked].jp === word.jp;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-accent">Thử ngay · 10 giây</p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => speech.speakJapanese(word.jp)}
          className="shrink-0 size-12 rounded-full bg-accent-soft text-accent flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label={`Nghe ${word.jp}`}
        >
          <Volume2 size={20} />
        </button>
        <div className="min-w-0">
          {/* A nine-letter greeting only fits one line of a phone card when it scales with the screen. */}
          <p
            lang="ja"
            className={`jp-display sm:text-4xl text-foreground break-keep ${word.jp.length > 7 ? 'text-[min(1.875rem,6vw)]' : 'text-3xl'}`}
          >
            {word.jp}
          </p>
          <p className="text-sm text-muted-foreground">{word.romaji}</p>
        </div>
      </div>
      <p className="text-sm font-medium">Câu này nghĩa là gì?</p>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label={`Nghĩa của ${word.jp}`}>
        {options.map((o, i) => {
          const isAnswer = o.jp === word.jp;
          const state = !answered
            ? 'border-border bg-card hover:border-accent'
            : isAnswer
              ? 'border-success bg-success-soft text-success font-semibold'
              : i === picked
                ? 'border-destructive/60 text-destructive'
                : 'border-border bg-card opacity-60';
          return (
            <button
              key={o.jp}
              role="radio"
              aria-checked={picked === i}
              disabled={answered}
              onClick={() => {
                setPicked(i);
                if (o.jp !== word.jp) speech.speakJapanese(word.jp);
              }}
              className={`min-h-11 px-4 rounded-xl border text-left text-sm transition-colors ${state}`}
            >
              {o.meaning}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="flex items-center gap-3" role="status">
          {right && (
            <span className="hanko hanko-land h-10 w-10 text-base shrink-0" aria-hidden="true">
              済
            </span>
          )}
          <p className="text-sm">
            {right ? 'Đúng rồi! ' : `Chưa đúng: ${word.jp} là “${word.meaning}”. `}
            Bài 1 có {words} từ như thế này, kèm phát âm, Hán tự và ngữ pháp.
          </p>
        </div>
      )}
      {answered && (
        <div className="flex flex-wrap gap-2">
          <button onClick={onStart} className="btn-accent px-5 text-sm">
            {startLabel} <ArrowRight size={16} />
          </button>
          <button
            onClick={() => {
              setPicked(null);
              setRound(r => r + 1);
            }}
            className="btn-outline px-4 text-sm"
          >
            <RefreshCw size={14} /> Câu khác
          </button>
        </div>
      )}
      {speech.error && <p className="text-xs text-muted-foreground">{speech.error}</p>}
    </div>
  );
}
