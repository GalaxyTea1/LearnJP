import { CheckCircle2, XCircle } from 'lucide-react';
import type { MinnaQuestion } from '../../data/minna/types';

interface Props {
  index: number;
  question: MinnaQuestion;
  chosen: number | undefined;
  onChoose: (option: number) => void;
}

/** One multiple-choice question. Answering locks it and shows right/wrong with the explanation. */
export function QuestionCard({ index, question, chosen, onChoose }: Props) {
  const answered = chosen !== undefined;
  const correct = chosen === question.answer;
  return (
    <div
      role="group"
      aria-label={`Câu ${index + 1}`}
      className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3"
    >
      <p className="text-sm">
        <span className="text-xs font-mono text-muted-foreground mr-2">Câu {index + 1}</span>
        <span lang="ja" className="text-base" style={{ fontFamily: 'var(--font-jp)' }}>
          {question.q}
        </span>
      </p>
      <div className="flex flex-col gap-2">
        {question.options.map((option, optionIndex) => {
          const isAnswer = optionIndex === question.answer;
          const isChosen = optionIndex === chosen;
          const state = !answered
            ? 'border-border hover:border-accent/60 hover:bg-accent-soft/40'
            : isAnswer
              ? 'border-green-600 bg-green-600/10 text-foreground'
              : isChosen
                ? 'border-destructive bg-destructive/10'
                : 'border-border opacity-60';
          return (
            <button
              key={optionIndex}
              type="button"
              disabled={answered}
              onClick={() => onChoose(optionIndex)}
              className={`min-h-11 text-left px-3 py-2 rounded-xl border text-sm flex items-center justify-between gap-2 ${state}`}
            >
              <span lang="ja" style={{ fontFamily: 'var(--font-jp)' }}>
                {option}
              </span>
              {answered && isAnswer && <CheckCircle2 size={16} className="text-green-600 shrink-0" />}
              {answered && isChosen && !isAnswer && <XCircle size={16} className="text-destructive shrink-0" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className={`text-xs rounded-lg p-2.5 ${correct ? 'bg-green-600/10' : 'bg-muted/60'}`}>
          <strong>{correct ? 'Chính xác! ' : 'Chưa đúng. '}</strong>
          {question.explain}
        </p>
      )}
    </div>
  );
}
