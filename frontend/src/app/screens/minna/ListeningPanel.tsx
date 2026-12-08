import { useState } from 'react';
import { Eye, EyeOff, Headphones, Pause, Play, RotateCcw } from 'lucide-react';
import { plainText } from '../../data/minna/text';
import type { MinnaLesson } from '../../data/minna/types';
import { QuestionCard } from './QuestionCard';
import { Ruby } from './Ruby';
import { useLinePlayer } from './useLinePlayer';

interface Props {
  listening: MinnaLesson['listening'];
  done: boolean;
  onDone: () => void;
}

// Listen first with the script hidden, answer, then read the script to check what was missed.
export function ListeningPanel({ listening, done, onDone }: Props) {
  const speech = useLinePlayer();
  const [plays, setPlays] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showScript, setShowScript] = useState(false);
  const total = listening.questions.length;
  const answered = Object.keys(answers).length;
  const correct = listening.questions.filter((q, i) => answers[i] === q.answer).length;
  const finished = answered === total;

  const listen = () => {
    if (speech.playing) return speech.stop();
    setPlays(n => n + 1);
    void speech.play(listening.lines.map(([, jp]) => plainText(jp)));
  };

  const choose = (index: number, option: number) => {
    const next = { ...answers, [index]: option };
    setAnswers(next);
    if (Object.keys(next).length === total && !done) onDone();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <span className="h-14 w-14 shrink-0 rounded-2xl bg-accent-soft text-accent flex items-center justify-center">
          <Headphones size={26} />
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold">{listening.title}</h3>
          <p className="text-sm text-muted-foreground">
            Nghe đoạn hội thoại rồi trả lời câu hỏi. Thử trả lời khi chưa xem lời thoại nhé.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={listen}
            className="min-h-11 px-5 rounded-xl bg-accent text-accent-foreground text-sm font-medium flex items-center gap-2"
          >
            {speech.playing ? <Pause size={16} /> : plays ? <RotateCcw size={16} /> : <Play size={16} />}
            {speech.playing ? 'Dừng' : plays ? 'Nghe lại' : 'Bắt đầu nghe'}
          </button>
        </div>
      </div>
      {speech.error && (
        <p role="alert" className="text-sm text-destructive">
          {speech.error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {listening.questions.map((question, index) => (
          <div key={index} className="w-full md:w-[calc(50%-0.375rem)] min-w-0">
            <QuestionCard index={index} question={question} chosen={answers[index]} onChoose={o => choose(index, o)} />
          </div>
        ))}
      </div>

      {finished && (
        <div
          role="status"
          className="rounded-2xl border border-border bg-muted/40 p-4 flex flex-wrap items-center gap-3"
        >
          <p className="text-sm flex-1 min-w-0">
            Bạn đúng{' '}
            <strong>
              {correct}/{total}
            </strong>{' '}
            câu{correct === total ? ' — nghe rất tốt!' : '.'}
          </p>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="min-h-10 px-4 rounded-xl border border-border text-sm hover:bg-muted"
          >
            Làm lại
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setShowScript(v => !v)}
          className="self-start min-h-10 px-4 rounded-xl border border-border text-sm flex items-center gap-2 hover:bg-muted"
        >
          {showScript ? <EyeOff size={15} /> : <Eye size={15} />}
          {showScript ? 'Ẩn lời thoại' : finished ? 'Xem lời thoại' : 'Xem lời thoại (nên trả lời trước)'}
        </button>
        {showScript && (
          <ol className="flex flex-col gap-2">
            {listening.lines.map(([speaker, jp, vi], index) => (
              <li
                key={index}
                className={`rounded-xl border p-3 flex gap-3 ${speech.activeLine === index ? 'border-accent bg-accent-soft/60' : 'border-border bg-card'}`}
              >
                <span className="h-7 w-7 shrink-0 rounded-full bg-muted text-xs font-bold flex items-center justify-center">
                  {speaker}
                </span>
                <div className="min-w-0">
                  <p className="text-base leading-loose break-words">
                    <Ruby text={jp} />
                  </p>
                  <p className="text-sm text-muted-foreground">{vi}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
