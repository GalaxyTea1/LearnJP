import { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Undo2, XCircle } from 'lucide-react';
import type { MinnaLesson, MinnaOrder } from '../../data/minna/types';
import { PASS_PERCENT } from './progress';
import { QuestionCard } from './QuestionCard';

interface Props {
  lesson: MinnaLesson;
  best: number;
  stamped: boolean;
  onScore: (percent: number) => void;
}

function shuffled(tokens: string[]): number[] {
  const order = tokens.map((_, i) => i);
  if (tokens.length < 2) return order;
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((value, i) => value === i));
  return order;
}

/** Tap the pieces in order; checking locks the answer. Pieces with the same text count as equal. */
function OrderCard({
  index,
  item,
  result,
  onCheck,
}: {
  index: number;
  item: MinnaOrder;
  result: boolean | undefined;
  onCheck: (correct: boolean) => void;
}) {
  const pool = useMemo(() => shuffled(item.tokens), [item]);
  const [picked, setPicked] = useState<number[]>([]);
  const checked = result !== undefined;
  const sentence = picked.map(i => item.tokens[i]).join('');
  const answer = item.tokens.join('');

  return (
    <div
      role="group"
      aria-label={`Sắp xếp câu ${index + 1}`}
      className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3"
    >
      <p className="text-sm">
        <span className="text-xs font-mono text-muted-foreground mr-2">Sắp xếp {index + 1}</span>
        {item.vi}
      </p>
      <div
        className={`min-h-14 rounded-xl border-2 border-dashed p-2 flex flex-wrap gap-2 items-center ${checked ? (result ? 'border-green-600 bg-green-600/5' : 'border-destructive bg-destructive/5') : 'border-border'}`}
        aria-label="Câu bạn ghép"
      >
        {picked.length === 0 && (
          <span className="text-xs text-muted-foreground px-1">Bấm các mảnh bên dưới theo thứ tự</span>
        )}
        {picked.map((tokenIndex, position) => (
          <button
            key={position}
            type="button"
            disabled={checked}
            onClick={() => setPicked(list => list.filter((_, i) => i !== position))}
            className="min-h-10 px-3 rounded-lg bg-accent-soft text-foreground text-base"
            lang="ja"
            style={{ fontFamily: 'var(--font-jp)' }}
          >
            {item.tokens[tokenIndex]}
          </button>
        ))}
      </div>
      {!checked && (
        <div className="flex flex-wrap gap-2">
          {pool.map(tokenIndex => (
            <button
              key={tokenIndex}
              type="button"
              disabled={picked.includes(tokenIndex)}
              onClick={() => setPicked(list => [...list, tokenIndex])}
              className="min-h-10 px-3 rounded-lg border border-border text-base disabled:opacity-30 enabled:hover:border-accent/60"
              lang="ja"
              style={{ fontFamily: 'var(--font-jp)' }}
            >
              {item.tokens[tokenIndex]}
            </button>
          ))}
        </div>
      )}
      {checked ? (
        <p className="text-xs rounded-lg p-2.5 bg-muted/60 flex gap-2 items-start">
          {result ? (
            <CheckCircle2 size={15} className="text-green-600 shrink-0" />
          ) : (
            <XCircle size={15} className="text-destructive shrink-0" />
          )}
          <span>
            <strong>{result ? 'Chính xác! ' : 'Câu đúng: '}</strong>
            {!result && (
              <span lang="ja" style={{ fontFamily: 'var(--font-jp)' }}>
                {answer}
              </span>
            )}
          </span>
        </p>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={picked.length === 0}
            onClick={() => setPicked(list => list.slice(0, -1))}
            className="min-h-10 px-3 rounded-lg border border-border text-sm flex items-center gap-1.5 disabled:opacity-40"
          >
            <Undo2 size={14} /> Bỏ mảnh cuối
          </button>
          <button
            type="button"
            disabled={picked.length !== item.tokens.length}
            onClick={() => onCheck(sentence === answer)}
            className="min-h-10 px-4 rounded-lg bg-accent text-accent-foreground text-sm font-medium disabled:opacity-40"
          >
            Kiểm tra
          </button>
        </div>
      )}
    </div>
  );
}

export function PracticePanel({ lesson, best, stamped, onScore }: Props) {
  const [round, setRound] = useState(0);
  const [choices, setChoices] = useState<Record<number, number>>({});
  const [orders, setOrders] = useState<Record<number, boolean>>({});
  const [result, setResult] = useState<number | null>(null);

  const total = lesson.practice.length + lesson.order.length;
  const answered = Object.keys(choices).length + Object.keys(orders).length;
  const correct =
    lesson.practice.filter((q, i) => choices[i] === q.answer).length + Object.values(orders).filter(Boolean).length;

  const finish = (nextChoices = choices, nextOrders = orders) => {
    if (Object.keys(nextChoices).length + Object.keys(nextOrders).length < total) return;
    const right =
      lesson.practice.filter((q, i) => nextChoices[i] === q.answer).length +
      Object.values(nextOrders).filter(Boolean).length;
    const percent = Math.round((right / total) * 100);
    setResult(percent);
    onScore(percent);
  };

  const retry = () => {
    setChoices({});
    setOrders({});
    setResult(null);
    setRound(n => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-card border border-border rounded-2xl p-5 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[12rem]">
          <h3 className="text-lg font-bold">Bài tập tổng hợp</h3>
          <p className="text-sm text-muted-foreground">
            Đúng từ {PASS_PERCENT}% trở lên để bài được đóng dấu 済. {best > 0 && `Điểm cao nhất của bạn: ${best}%.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {answered}/{total} câu
          </span>
          <div className="w-28 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-accent transition-all" style={{ width: `${(answered / total) * 100}%` }} />
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-3" key={`mc-${round}`}>
        <h4 className="text-sm font-semibold text-muted-foreground">Chọn đáp án đúng</h4>
        <div className="flex flex-wrap gap-3">
          {lesson.practice.map((question, index) => (
            <div key={index} className="w-full md:w-[calc(50%-0.375rem)] min-w-0">
              <QuestionCard
                index={index}
                question={question}
                chosen={choices[index]}
                onChoose={option => {
                  const next = { ...choices, [index]: option };
                  setChoices(next);
                  finish(next, orders);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3" key={`order-${round}`}>
        <h4 className="text-sm font-semibold text-muted-foreground">Sắp xếp thành câu đúng</h4>
        {lesson.order.map((item, index) => (
          <OrderCard
            key={index}
            index={index}
            item={item}
            result={orders[index]}
            onCheck={ok => {
              const next = { ...orders, [index]: ok };
              setOrders(next);
              finish(choices, next);
            }}
          />
        ))}
      </section>

      {result !== null && (
        <div
          role="status"
          className={`rounded-2xl border p-5 flex flex-col sm:flex-row items-center gap-4 ${result >= PASS_PERCENT ? 'border-seal/30 bg-seal-soft/60' : 'border-border bg-muted/40'}`}
        >
          {result >= PASS_PERCENT ? (
            <span className="hanko hanko-land h-16 w-16 shrink-0 text-3xl" lang="ja" aria-hidden="true">
              済
            </span>
          ) : (
            <span className="h-16 w-16 shrink-0 rounded-full bg-muted flex items-center justify-center">
              <Award size={28} className="text-muted-foreground" />
            </span>
          )}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-2xl font-bold">
              {result}%{' '}
              <span className="text-base font-medium text-muted-foreground">
                ({correct}/{total} câu đúng)
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              {result >= PASS_PERCENT
                ? `Tuyệt vời! Bài ${lesson.n} đã được đóng dấu hoàn thành.`
                : stamped
                  ? 'Bài này đã được đóng dấu từ lần trước. Làm lại để củng cố nhé.'
                  : `Cần ${PASS_PERCENT}% để đóng dấu. Xem lại ngữ pháp rồi thử lần nữa nhé.`}
            </p>
          </div>
          <button
            type="button"
            onClick={retry}
            className="min-h-11 px-5 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-muted"
          >
            <RotateCcw size={16} /> Làm lại
          </button>
        </div>
      )}
    </div>
  );
}
