import { useState } from 'react';
import { CheckCircle2, Eye, Pause, Play, Theater, Volume2 } from 'lucide-react';
import { plainText } from '../../data/minna/text';
import type { MinnaLesson } from '../../data/minna/types';
import { Ruby } from './Ruby';
import { useLinePlayer } from './useLinePlayer';

interface Props {
  kaiwa: MinnaLesson['kaiwa'];
  done: boolean;
  onDone: () => void;
}

// Read along, or take one role: that speaker's lines stay hidden until the learner has said them.
export function KaiwaPanel({ kaiwa, done, onDone }: Props) {
  const speech = useLinePlayer();
  const [furigana, setFurigana] = useState(true);
  const [translation, setTranslation] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const speakers = [...new Set(kaiwa.lines.map(([speaker]) => speaker))];

  const chooseRole = (speaker: string | null) => {
    speech.stop();
    setRole(speaker);
    setRevealed(new Set());
  };

  const toggle = (active: boolean, label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-9 px-3 rounded-lg border text-xs font-medium ${active ? 'bg-accent-soft border-accent/40 text-accent' : 'border-border text-muted-foreground hover:text-foreground'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-2">
        <h3 className="text-lg font-bold">{kaiwa.title}</h3>
        <p className="text-sm text-muted-foreground">{kaiwa.context}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => (speech.playing ? speech.stop() : speech.play(kaiwa.lines.map(([, jp]) => plainText(jp))))}
          className="min-h-10 px-4 rounded-xl bg-accent text-accent-foreground text-sm font-medium flex items-center gap-2"
        >
          {speech.playing ? <Pause size={16} /> : <Play size={16} />}
          {speech.playing ? 'Dừng' : 'Nghe cả đoạn'}
        </button>
        {toggle(furigana, 'Furigana', () => setFurigana(v => !v))}
        {toggle(translation, 'Bản dịch', () => setTranslation(v => !v))}
      </div>
      {speech.error && (
        <p role="alert" className="text-sm text-destructive">
          {speech.error}
        </p>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-accent/40 bg-accent-soft/40 p-4">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Theater size={16} className="text-accent" /> Luyện đóng vai
        </p>
        <p className="text-xs text-muted-foreground">
          Chọn một nhân vật. Lời của nhân vật đó sẽ bị che, bạn tự nói to rồi bấm để so lại.
        </p>
        <div className="flex flex-wrap gap-2">
          {toggle(role === null, 'Không đóng vai', () => chooseRole(null))}
          {speakers.map(speaker => (
            <span key={speaker}>{toggle(role === speaker, `Vai ${speaker}`, () => chooseRole(speaker))}</span>
          ))}
        </div>
      </div>

      <ol className="flex flex-col gap-3">
        {kaiwa.lines.map(([speaker, jp, vi], index) => {
          const hidden = role === speaker && !revealed.has(index);
          const mine = role === speaker;
          return (
            <li
              key={index}
              className={`flex gap-3 rounded-2xl border p-4 transition-colors ${speech.activeLine === index ? 'border-accent bg-accent-soft/60' : 'border-border bg-card'} ${mine ? 'sm:ml-10' : ''}`}
            >
              <span
                className={`h-9 shrink-0 min-w-9 px-2 rounded-full text-[11px] font-bold flex items-center justify-center ${mine ? 'bg-accent text-accent-foreground' : 'bg-muted text-foreground'}`}
                lang="ja"
              >
                {speaker}
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                {hidden ? (
                  <button
                    type="button"
                    onClick={() => setRevealed(set => new Set(set).add(index))}
                    className="self-start min-h-10 px-3 rounded-lg border border-dashed border-accent/50 text-sm text-accent flex items-center gap-2"
                  >
                    <Eye size={15} /> Lượt của bạn: nói xong rồi bấm để xem
                  </button>
                ) : (
                  <>
                    <p className="text-lg leading-loose break-words">
                      <Ruby text={jp} furigana={furigana} />
                    </p>
                    {translation && <p className="text-sm text-muted-foreground">{vi}</p>}
                  </>
                )}
                {hidden && translation && <p className="text-sm text-muted-foreground">Gợi ý: {vi}</p>}
              </div>
              {!hidden && (
                <button
                  type="button"
                  onClick={() => speech.play([plainText(jp)], index)}
                  aria-label="Nghe câu này"
                  className="h-9 w-9 shrink-0 rounded-lg bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground flex items-center justify-center"
                >
                  <Volume2 size={16} />
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {!done && (
        <button
          type="button"
          onClick={onDone}
          className="self-center min-h-11 px-6 rounded-xl bg-accent text-accent-foreground font-medium flex items-center gap-2"
        >
          <CheckCircle2 size={18} /> Đã luyện xong hội thoại
        </button>
      )}
    </div>
  );
}
