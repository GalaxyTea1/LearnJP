import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import useWordModal from '../components/ui/useWordModal';
import WordModal from '../components/ui/WordModal';
import { hiragana, katakana } from '../data/basicData';

// The Japanese alphabet page: both kana tables with stroke order and hand-writing practice per letter,
// and a ten-question check of the readings.
type Script = 'hiragana' | 'katakana';
const TABLES: Record<Script, { char: string; rom: string }[]> = { hiragana, katakana };
const INFO: Record<Script, string> = {
  hiragana:
    'Hiragana (ひらがな) gồm 46 chữ cơ bản, dùng cho đuôi động từ, trợ từ và những từ thuần Nhật. Đây là bảng chữ cần học đầu tiên.',
  katakana:
    'Katakana (カタカナ) cũng gồm 46 chữ, cùng cách đọc với Hiragana nhưng dùng cho từ mượn nước ngoài, tên riêng và tiếng tượng thanh.',
};

export default function WritingPage() {
  const { word, openHiragana, openKatakana, close } = useWordModal();
  const [script, setScript] = useState<Script>('hiragana');
  const open = (char: string, rom: string) => (script === 'hiragana' ? openHiragana : openKatakana)(char, rom);

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 flex flex-col gap-10">
      {word && <WordModal word={word} onClose={close} />}
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl md:text-4xl font-medium text-foreground">
          Bảng chữ cái tiếng Nhật: Hiragana và Katakana
        </h1>
        <p className="text-muted-foreground max-w-[70ch] leading-relaxed">
          Tiếng Nhật dùng ba loại chữ: Hiragana, Katakana và Kanji (chữ Hán). Người mới bắt đầu học Hiragana trước, rồi
          Katakana, mỗi bảng 46 chữ. Bấm vào một chữ để nghe cách đọc, xem thứ tự nét và tập viết ngay trên màn hình.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <div className="flex border border-border w-fit" role="tablist" aria-label="Bảng chữ">
          {(['hiragana', 'katakana'] as const).map(tab => (
            <button
              key={tab}
              role="tab"
              aria-selected={script === tab}
              onClick={() => setScript(tab)}
              className={`px-6 min-h-11 text-sm font-medium transition-colors ${script === tab ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
            >
              {tab === 'hiragana' ? 'Hiragana' : 'Katakana'}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground max-w-[70ch]">{INFO[script]}</p>
        <div className="flex flex-wrap gap-2">
          {TABLES[script].map((k, i) =>
            k.rom ? (
              <button
                key={i}
                onClick={() => open(k.char, k.rom)}
                aria-label={`${k.char}, đọc là ${k.rom}`}
                className="w-[calc(20%-0.4rem)] sm:w-[calc(10%-0.45rem)] bg-card border border-border flex flex-col items-center justify-center py-3 hover:border-accent hover:bg-accent/5 group"
              >
                <span
                  lang="ja"
                  className="text-xl text-foreground leading-none mb-1 group-hover:scale-110 transition-transform"
                >
                  {k.char}
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">{k.rom}</span>
              </button>
            ) : (
              <span key={i} className="w-[calc(20%-0.4rem)] sm:w-[calc(10%-0.45rem)]" aria-hidden="true" />
            ),
          )}
        </div>
      </section>

      <KanaQuiz key={script} script={script} />
    </div>
  );
}

const QUESTIONS = 10;
const shuffle = <T,>(items: T[]) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function KanaQuiz({ script }: { script: Script }) {
  const letters = useMemo(() => TABLES[script].filter(k => k.rom), [script]);
  const [round, setRound] = useState(0);
  const questions = useMemo(
    () =>
      shuffle(letters)
        .slice(0, QUESTIONS)
        .map(answer => ({
          answer,
          options: shuffle([answer, ...shuffle(letters.filter(k => k.rom !== answer.rom)).slice(0, 3)]),
        })),
    [letters, round],
  );
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  useEffect(() => {
    setAt(0);
    setPicked(null);
    setScore(0);
  }, [questions]);

  const finished = at >= questions.length;
  const q = questions[at];
  return (
    <section className="flex flex-col gap-4 border border-border rounded-lg bg-card p-5 max-w-xl" aria-live="polite">
      <div>
        <h2 className="text-xl font-semibold">Kiểm tra nhanh {script === 'hiragana' ? 'Hiragana' : 'Katakana'}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {QUESTIONS} chữ ngẫu nhiên: chọn cách đọc đúng của mỗi chữ.
        </p>
      </div>
      {finished ? (
        <div className="flex flex-col gap-3">
          <p className="text-lg">
            Bạn đúng <strong>{score}</strong>/{questions.length} chữ.{' '}
            {score === questions.length
              ? 'Rất tốt, bạn đã sẵn sàng cho bài học đầu tiên.'
              : 'Bấm vào những chữ còn nhầm trong bảng để xem lại, rồi làm thêm một lượt.'}
          </p>
          <button onClick={() => setRound(r => r + 1)} className="btn-accent self-start min-h-11 px-5 text-sm">
            <RotateCcw size={15} /> Làm lượt mới
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">
            Câu {at + 1}/{questions.length} · Đúng {score}
          </p>
          <p lang="ja" className="text-6xl text-center py-2">
            {q.answer.char}
          </p>
          <div className="flex flex-wrap gap-2">
            {q.options.map(o => {
              const right = o.rom === q.answer.rom;
              const state = picked === null ? '' : right ? 'right' : picked === o.rom ? 'wrong' : '';
              return (
                <button
                  key={o.rom}
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(o.rom);
                    if (right) setScore(s => s + 1);
                  }}
                  className={`flex-1 basis-[calc(50%-0.25rem)] min-h-12 border font-mono text-lg flex items-center justify-center gap-2 ${state === 'right' ? 'border-green-600 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300' : state === 'wrong' ? 'border-rose-600 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300' : 'border-border enabled:hover:border-foreground/40'}`}
                >
                  {state === 'right' && <Check size={16} />}
                  {state === 'wrong' && <X size={16} />}
                  {o.rom}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <button
              onClick={() => {
                setAt(n => n + 1);
                setPicked(null);
              }}
              className="btn-solid self-end min-h-11 px-5 text-sm"
              autoFocus
            >
              {at + 1 < questions.length ? 'Câu tiếp' : 'Xem kết quả'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
