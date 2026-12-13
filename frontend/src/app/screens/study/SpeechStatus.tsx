import type { SpeechState } from './ttsHelper';

// Floats above the lesson's bottom bar, so showing or hiding it never moves the page.
export function SpeechStatus({ playing, error, stop }: SpeechState & { stop: () => void }) {
  if (!playing && !error) return null;
  return (
    <div className="fixed left-0 right-0 bottom-24 z-30 flex flex-col items-center gap-2 px-4 text-sm pointer-events-none">
      {playing && (
        <button
          type="button"
          onClick={stop}
          className="pointer-events-auto rounded-full border border-border bg-card shadow-md px-4 min-h-11 enabled:hover:bg-muted enabled:hover:border-foreground/40"
        >
          Dừng giọng đọc
        </button>
      )}
      {error && (
        <p
          role="alert"
          className="pointer-events-auto max-w-md rounded-lg border border-destructive/30 bg-card shadow-md px-4 py-2 text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
