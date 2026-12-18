import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Headphones,
  Mic,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import type { Dialogue } from '../services/api';
import { reviewApi } from '../services/api';
import { useAuth } from '../components/auth/AuthProvider';
import { Link } from '../utils/referenceLinks';
import {
  SPEEDS,
  TEXT_STEPS,
  isMine,
  loadSettings,
  markPractised,
  nextLine,
  saveSettings,
  shownText,
  speakersOf,
  speakingGap,
  type Settings,
} from './practice';
import { canRecord, createRecorder, micError, type Recorder } from './recorder';

type Phase = 'idle' | 'playing' | 'speaking' | 'recording';
const MAX_TAKE_MS = 15000;

/** A bar that fills over the pause left for speaking. */
function GapBar({ ms }: { ms: number }) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setFull(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden" aria-hidden>
      <div className="h-full bg-accent" style={{ width: full ? '100%' : '0%', transition: `width ${ms}ms linear` }} />
    </div>
  );
}

function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map(o => (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`px-3 min-h-10 rounded-full border text-sm ${
              value === o.value
                ? 'border-accent bg-accent text-accent-foreground font-semibold'
                : 'border-border bg-card hover:border-foreground'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ShadowingPlayer({ dialogue, next }: { dialogue: Dialogue; next?: Dialogue | null }) {
  const { user } = useAuth();
  const lines = dialogue.lines;
  const speakers = useMemo(() => speakersOf(lines), [lines]);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [role, setRole] = useState<string | null>(null);
  const [loop, setLoop] = useState(false);
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [gap, setGap] = useState(0);
  const [takes, setTakes] = useState<Record<number, string>>({});
  const [peek, setPeek] = useState<Set<number>>(new Set());
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState('');
  const recordable = useMemo(canRecord, []);

  // The running session reads the latest choices, so a change applies from the next line.
  const live = useRef({ settings, role, loop });
  live.current = { settings, role, loop };
  const generation = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const stopClip = useRef<(() => void) | null>(null);
  const endGap = useRef<((spoken: boolean) => void) | null>(null);
  const recorder = useRef<Recorder | null>(null);
  const takeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const takesRef = useRef(takes);
  takesRef.current = takes;
  const lineRefs = useRef(new Map<number, HTMLLIElement>());

  const update = (change: Partial<Settings>) =>
    setSettings(old => {
      const value = { ...old, ...change };
      saveSettings(value);
      return value;
    });

  useEffect(() => {
    return () => {
      generation.current++;
      stopClip.current?.();
      endGap.current?.(false);
      clearTimeout(takeTimer.current);
      recorder.current?.close();
      Object.values(takesRef.current).forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (phase === 'idle') return;
    lineRefs.current.get(current)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [current, phase]);

  /** Plays one clip; true when it ended, false when stopped. */
  const playClip = (url: string, rate: number) =>
    new Promise<boolean>((resolve, reject) => {
      stopClip.current?.();
      const element = (audio.current ??= new Audio());
      let settled = false;
      const settle = (ended: boolean, failure?: Error) => {
        if (settled) return;
        settled = true;
        element.onended = null;
        element.onerror = null;
        if (stopClip.current === stop) stopClip.current = null;
        if (failure) reject(failure);
        else resolve(ended);
      };
      const stop = () => {
        element.pause();
        settle(false);
      };
      stopClip.current = stop;
      element.onended = () => settle(true);
      element.onerror = () => settle(false, new Error('Không tải được âm thanh của câu này.'));
      element.src = url;
      element.defaultPlaybackRate = rate;
      element.playbackRate = rate;
      element.play().catch((failure: unknown) => {
        if (failure instanceof Error && failure.name === 'AbortError') settle(false);
        else settle(false, new Error('Không phát được âm thanh. Hãy bấm phát lại.'));
      });
    });

  const wait = (ms: number) =>
    new Promise<boolean>(resolve => {
      const timer = setTimeout(() => finish(true), ms);
      const finish = (spoken: boolean) => {
        clearTimeout(timer);
        if (endGap.current === finish) endGap.current = null;
        resolve(spoken);
      };
      endGap.current = finish;
    });

  const keepTake = (lineId: number, blob: Blob | null) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setTakes(old => {
      if (old[lineId]) URL.revokeObjectURL(old[lineId]);
      return { ...old, [lineId]: url };
    });
  };

  const startTake = async () => {
    recorder.current ??= createRecorder();
    try {
      await recorder.current.start();
      return true;
    } catch (failure) {
      setError(micError(failure));
      update({ autoRecord: false });
      return false;
    }
  };

  /** Stops whatever is happening: playback, the pause and a take (which is discarded). */
  const halt = () => {
    generation.current++;
    stopClip.current?.();
    endGap.current?.(false);
    clearTimeout(takeTimer.current);
    if (recorder.current?.recording) void recorder.current.stop();
    setPhase('idle');
  };

  const complete = () => {
    setFinished(true);
    markPractised(dialogue.id);
    if (user) reviewApi.checkin().catch(() => undefined);
  };

  /** Plays the dialogue from a line on, with a pause after each of the learner's lines. */
  const run = async (from: number) => {
    halt();
    const session = generation.current;
    setError('');
    setFinished(false);
    let index: number | null = from;
    try {
      while (index !== null && session === generation.current) {
        const line = lines[index];
        const { settings: s, role: r, loop: l } = live.current;
        setCurrent(index);
        setPhase('playing');
        const started = performance.now();
        if (!(await playClip(line.audioUrl, s.speed)) || session !== generation.current) return;
        const played = performance.now() - started;
        if (s.mode === 'repeat' && isMine(line, r)) {
          const ms = speakingGap(played);
          setGap(ms);
          setPhase('speaking');
          const recording = s.autoRecord && recordable && (await startTake());
          const spoken = await wait(ms);
          if (recording) {
            const blob = await recorder.current!.stop();
            if (spoken) keepTake(line.id, blob);
          }
          if (!spoken || session !== generation.current) return;
        } else if (s.mode === 'repeat') {
          await wait(400);
          if (session !== generation.current) return;
        }
        index = nextLine(index, lines.length, l);
      }
      if (session === generation.current) {
        setPhase('idle');
        if (index === null) complete();
      }
    } catch (failure) {
      if (session !== generation.current) return;
      setPhase('idle');
      setError(failure instanceof Error ? failure.message : 'Không phát được âm thanh.');
    }
  };

  /** Plays a list of clips once, for listening to one line, a take, or both. */
  const playOnly = async (index: number, urls: [string, number][]) => {
    halt();
    const session = generation.current;
    setError('');
    setCurrent(index);
    setPhase('playing');
    try {
      for (const [url, rate] of urls) {
        if (!(await playClip(url, rate)) || session !== generation.current) return;
        await new Promise(resolve => setTimeout(resolve, 250));
      }
    } catch (failure) {
      if (session === generation.current)
        setError(failure instanceof Error ? failure.message : 'Không phát được âm thanh.');
    }
    if (session === generation.current) setPhase('idle');
  };

  const toggleTake = async (index: number) => {
    const line = lines[index];
    if (phase === 'recording' && current === index) {
      clearTimeout(takeTimer.current);
      const blob = await recorder.current?.stop();
      keepTake(line.id, blob ?? null);
      setPhase('idle');
      return;
    }
    halt();
    setError('');
    setCurrent(index);
    if (!(await startTake())) return;
    setPhase('recording');
    const session = generation.current;
    takeTimer.current = setTimeout(async () => {
      if (session !== generation.current) return;
      keepTake(line.id, (await recorder.current?.stop()) ?? null);
      setPhase('idle');
    }, MAX_TAKE_MS);
  };

  const active = phase === 'playing' || phase === 'speaking';
  const stepIndex = TEXT_STEPS.findIndex(s => s.key === settings.step);
  const harder = TEXT_STEPS[stepIndex + 1];

  return (
    <div className="flex flex-col gap-6">
      <div className="border border-border rounded-xl bg-card p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          <Choice
            label="Cách luyện"
            value={settings.mode}
            options={[
              { value: 'repeat', label: 'Nghe rồi nói lại' },
              { value: 'overlap', label: 'Nói đuổi theo' },
            ]}
            onChange={mode => update({ mode })}
          />
          <Choice
            label="Hiện chữ"
            value={settings.step}
            options={TEXT_STEPS.map(s => ({ value: s.key, label: s.label }))}
            onChange={step => {
              update({ step });
              setPeek(new Set());
            }}
          />
          <Choice
            label="Tốc độ"
            value={settings.speed}
            options={SPEEDS.map(s => ({ value: s, label: `${s}×` }))}
            onChange={speed => {
              update({ speed });
              if (audio.current) audio.current.playbackRate = speed;
            }}
          />
          {speakers.length > 1 && (
            <Choice
              label="Bạn nói vai"
              value={role ?? ''}
              options={[{ value: '', label: 'Tất cả' }, ...speakers.map(s => ({ value: s, label: s }))]}
              onChange={value => setRole(value || null)}
            />
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {settings.mode === 'repeat'
            ? role
              ? `Sau mỗi câu của vai ${role}, máy dừng một lúc để bạn nói lại. Câu của vai khác phát liền.`
              : 'Sau mỗi câu, máy dừng một lúc để bạn nói lại đúng nhịp và ngữ điệu.'
            : 'Bài phát liền mạch, bạn nói cùng lúc với giọng đọc, chậm hơn nửa nhịp. Nên đeo tai nghe.'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {active ? (
            <button onClick={halt} className="btn-accent px-5">
              <Pause size={16} /> Dừng
            </button>
          ) : (
            <button onClick={() => run(finished ? 0 : current)} className="btn-accent px-5">
              <Play size={16} /> {finished || current === 0 ? 'Bắt đầu' : `Tiếp từ câu ${current + 1}`}
            </button>
          )}
          <button
            onClick={() => (active ? run(Math.max(0, current - 1)) : setCurrent(c => Math.max(0, c - 1)))}
            disabled={current === 0}
            className="btn-outline px-3 disabled:opacity-40"
            aria-label="Câu trước"
          >
            <SkipBack size={16} />
          </button>
          <button
            onClick={() =>
              active ? run(Math.min(lines.length - 1, current + 1)) : setCurrent(c => Math.min(lines.length - 1, c + 1))
            }
            disabled={current >= lines.length - 1}
            className="btn-outline px-3 disabled:opacity-40"
            aria-label="Câu sau"
          >
            <SkipForward size={16} />
          </button>
          <button
            onClick={() => setLoop(l => !l)}
            aria-pressed={loop}
            className={`btn-outline px-3 ${loop ? 'border-accent text-accent' : ''}`}
          >
            <Repeat size={16} /> Lặp câu
          </button>
          {recordable && settings.mode === 'repeat' && (
            <label className="flex items-center gap-2 text-sm min-h-11 px-1 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoRecord}
                onChange={event => update({ autoRecord: event.target.checked })}
                className="size-4 accent-[var(--accent)]"
              />
              Tự ghi âm khi đến lượt nói
            </label>
          )}
        </div>
        {phase === 'speaking' && (
          <div className="flex flex-col gap-2" role="status">
            <div className="flex items-center justify-between gap-3 text-sm font-semibold text-accent">
              <span className="flex items-center gap-2">
                <Mic size={16} /> Đến lượt bạn nói
                {settings.autoRecord && recordable ? ' (đang ghi âm)' : ''}
              </span>
              <button onClick={() => endGap.current?.(true)} className="text-sm underline underline-offset-4">
                Xong, sang câu sau
              </button>
            </div>
            <GapBar key={`${current}-${gap}`} ms={gap} />
          </div>
        )}
        {error && (
          <p className="text-sm text-rose-700" role="alert">
            {error}
          </p>
        )}
      </div>

      <ol className="flex flex-col gap-2">
        {lines.map((line, index) => {
          const shown = peek.has(line.id) ? shownText(line, 'full') : shownText(line, settings.step);
          const hidden = !shown.japanese;
          const isCurrent = index === current;
          const take = takes[line.id];
          const mine = isMine(line, role);
          const recordingThis = phase === 'recording' && isCurrent;
          return (
            <li
              key={line.id}
              ref={element => {
                if (element) lineRefs.current.set(index, element);
                else lineRefs.current.delete(index);
              }}
              className={`border rounded-xl p-3 sm:p-4 flex flex-col gap-2 transition-colors ${
                isCurrent ? 'border-accent bg-accent-soft' : 'border-border bg-card'
              } ${mine ? '' : 'opacity-70'}`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => setCurrent(index)}
                  className={`shrink-0 min-w-9 h-9 px-2 rounded-full text-sm font-semibold flex items-center justify-center ${
                    isCurrent ? 'bg-accent text-accent-foreground' : 'bg-muted text-foreground'
                  }`}
                  aria-label={`Chọn câu ${index + 1} của ${line.speaker}`}
                >
                  {line.speaker || index + 1}
                </button>
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  {shown.japanese && (
                    <p lang="ja" className="text-lg leading-relaxed break-words">
                      {shown.japanese}
                    </p>
                  )}
                  {shown.reading && (
                    <p lang="ja" className="text-sm text-muted-foreground break-words">
                      {shown.reading}
                    </p>
                  )}
                  {shown.translation && <p className="text-sm text-muted-foreground">{shown.translation}</p>}
                  {hidden && (
                    <button
                      onClick={() => setPeek(old => new Set(old).add(line.id))}
                      className="self-start flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground min-h-9"
                    >
                      <Eye size={14} /> Xem chữ câu này
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pl-12">
                <button
                  onClick={() => playOnly(index, [[line.audioUrl, settings.speed]])}
                  className="btn-outline px-3 min-h-9 text-sm"
                >
                  <Volume2 size={14} /> Nghe
                </button>
                {recordable && (
                  <button
                    onClick={() => toggleTake(index)}
                    className={`btn-outline px-3 min-h-9 text-sm ${recordingThis ? 'border-rose-600 text-rose-700' : ''}`}
                  >
                    {recordingThis ? <Square size={14} /> : <Mic size={14} />}
                    {recordingThis ? 'Dừng ghi' : take ? 'Ghi lại' : 'Ghi âm'}
                  </button>
                )}
                {take && (
                  <>
                    <button onClick={() => playOnly(index, [[take, 1]])} className="btn-outline px-3 min-h-9 text-sm">
                      <Headphones size={14} /> Giọng bạn
                    </button>
                    <button
                      onClick={() =>
                        playOnly(index, [
                          [line.audioUrl, settings.speed],
                          [take, 1],
                        ])
                      }
                      className="btn-outline px-3 min-h-9 text-sm"
                    >
                      <Repeat size={14} /> So sánh
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {finished && (
        <div className="border border-accent rounded-xl bg-accent-soft p-5 flex flex-col gap-3" role="status">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 size={18} className="text-accent" /> Bạn đã luyện hết bài này.
          </p>
          <p className="text-sm">
            {harder
              ? `Luyện lại với ít chữ hơn để nghe kỹ hơn: mức tiếp theo là «${harder.label}».`
              : 'Bạn đã luyện ở mức khó nhất, không nhìn chữ. Hãy thử tốc độ 1× hoặc sang bài tiếp theo.'}
            {!user && ' Đăng nhập để buổi luyện được tính vào chuỗi ngày học.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {harder && (
              <button
                onClick={() => {
                  update({ step: harder.key });
                  setPeek(new Set());
                  void run(0);
                }}
                className="btn-accent px-5"
              >
                <Play size={16} /> Luyện lại: {harder.label}
              </button>
            )}
            {next && (
              <Link href={`/shadowing?bai=${next.id}`} className="btn-outline px-5">
                Bài tiếp theo: {next.title} <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Bản ghi âm chỉ nằm tạm trong trình duyệt của bạn, không gửi lên máy chủ và mất khi rời trang.
      </p>
    </div>
  );
}
