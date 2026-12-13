import { useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import StrokeAnimation, { useKanjiStrokes } from './StrokeAnimation';
import { navigateUrl } from '../../services/navigation';
import { hanVietChar } from '../../utils/hanViet';

// How to write one kanji, opened from a word in a lesson without leaving it. The kanji's own page
// (stroke order, readings, the words that use it) is one link away.
export default function StrokeDialog({ char, onClose }: { char: string; onClose: () => void }) {
  const strokes = useKanjiStrokes(char);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  const hanViet = hanVietChar(char);
  const page = `/kanji?chu=${encodeURIComponent(char)}`;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Cách viết chữ ${char}`}
        className="bg-card border border-border rounded-2xl shadow-lg w-full max-w-xs p-5 flex flex-col items-center gap-4"
      >
        <div className="w-full flex items-center justify-between">
          <p className="text-sm font-semibold">
            Cách viết <span lang="ja">{char}</span>
            {hanViet && <span className="ml-2 text-xs text-accent">{hanViet}</span>}
          </p>
          <button
            ref={closeRef}
            onClick={onClose}
            className="w-9 h-9 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground"
            aria-label="Đóng"
          >
            <X size={16} />
          </button>
        </div>
        {strokes === null ? (
          <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">Đang tải…</div>
        ) : strokes.length ? (
          <StrokeAnimation key={char} char={char} strokes={strokes.length} paths={strokes} autoPlay />
        ) : (
          <p className="text-sm text-muted-foreground py-8">Chưa có dữ liệu thứ tự nét cho chữ này.</p>
        )}
        <a
          href={page}
          onClick={e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            onClose();
            navigateUrl(page);
          }}
          className="text-sm text-accent hover:underline flex items-center gap-1"
        >
          Xem trang chữ này: âm đọc, từ có chữ này <ArrowRight size={14} />
        </a>
      </div>
    </div>
  );
}
