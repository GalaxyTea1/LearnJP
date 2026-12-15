import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { strokeMatches, type Point } from '../../utils/strokeMatch';

// Write the kanji by hand, stroke by stroke, over a faint model (or from memory). Each stroke is
// checked against the model in order; after three misses the stroke is shown and the learner moves on.
const SIZE = 109;
const SAMPLE_POINTS = 48;
const MISSES_BEFORE_HELP = 3;

/** Points along each model path, read from the browser's own SVG geometry. */
function modelPoints(paths: string[]): Point[][] {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  svg.appendChild(path);
  return paths.map(d => {
    path.setAttribute('d', d);
    const total = path.getTotalLength();
    return Array.from({ length: SAMPLE_POINTS }, (_, i) => {
      const p = path.getPointAtLength((total * i) / (SAMPLE_POINTS - 1));
      return [p.x, p.y] as Point;
    });
  });
}

/** `stacked` keeps the controls under the box, for narrow places such as a dialog column. */
export default function TracePractice({
  char,
  strokes,
  stacked = false,
}: {
  char: string;
  strokes: string[];
  stacked?: boolean;
}) {
  const [done, setDone] = useState(0);
  const [misses, setMisses] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [helped, setHelped] = useState(0);
  const [drawing, setDrawing] = useState<Point[] | null>(null);
  const [wrong, setWrong] = useState(false);
  const [showModel, setShowModel] = useState(true);
  const models = useMemo(() => modelPoints(strokes), [strokes]);
  const box = useRef<SVGSVGElement>(null);

  useEffect(() => {
    reset();
  }, [char, strokes]);

  function reset() {
    setDone(0);
    setMisses(0);
    setFirstTry(0);
    setHelped(0);
    setDrawing(null);
    setWrong(false);
  }
  const finished = done >= strokes.length;

  const toBox = (event: React.PointerEvent): Point => {
    const r = box.current!.getBoundingClientRect();
    return [((event.clientX - r.left) / r.width) * SIZE, ((event.clientY - r.top) / r.height) * SIZE];
  };
  const finish = () => {
    if (!drawing) return;
    const ok = strokeMatches(drawing, models[done]);
    setDrawing(null);
    if (ok) {
      if (misses === 0) setFirstTry(n => n + 1);
      setDone(n => n + 1);
      setMisses(0);
      setWrong(false);
      return;
    }
    setWrong(true);
    if (misses + 1 >= MISSES_BEFORE_HELP) {
      setHelped(n => n + 1);
      setDone(n => n + 1);
      setMisses(0);
    } else setMisses(m => m + 1);
  };

  const next = models[done];
  return (
    <div className="flex flex-col gap-3">
      <div className={`flex flex-col gap-4 ${stacked ? 'items-center' : 'sm:flex-row sm:items-start'}`}>
        <svg
          ref={box}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-64 h-64 max-w-full border border-border bg-card rounded-lg touch-none select-none cursor-crosshair shrink-0"
          role="img"
          aria-label={`Ô luyện viết chữ ${char}`}
          onPointerDown={event => {
            if (finished) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setWrong(false);
            setDrawing([toBox(event)]);
          }}
          onPointerMove={event => drawing && setDrawing([...drawing, toBox(event)])}
          onPointerUp={finish}
          onPointerCancel={() => setDrawing(null)}
        >
          <g stroke="currentColor" strokeWidth={0.5} className="text-border" strokeDasharray="2 2">
            <line x1={SIZE / 2} y1={0} x2={SIZE / 2} y2={SIZE} />
            <line x1={0} y1={SIZE / 2} x2={SIZE} y2={SIZE / 2} />
          </g>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {showModel &&
              strokes.map(
                (d, i) =>
                  i >= done && (
                    <path key={i} d={d} stroke="currentColor" strokeWidth={4} className="text-foreground/10" />
                  ),
              )}
            {strokes.slice(0, done).map((d, i) => (
              <path key={i} d={d} stroke="currentColor" strokeWidth={4} className="text-foreground" />
            ))}
            {drawing && drawing.length > 1 && (
              <polyline
                points={drawing.map(p => p.join(',')).join(' ')}
                stroke="currentColor"
                strokeWidth={4}
                className="text-accent"
              />
            )}
          </g>
          {!finished && next && showModel && (
            <circle cx={next[0][0]} cy={next[0][1]} r={3} className={wrong ? 'fill-rose-600' : 'fill-accent'} />
          )}
        </svg>
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-medium" aria-live="polite">
            {finished
              ? `Xong chữ ${char}: ${firstTry}/${strokes.length} nét đúng ngay lần đầu${helped ? `, ${helped} nét được gợi ý` : ''}.`
              : `Nét ${done + 1}/${strokes.length}`}
          </p>
          {!finished && (
            <p className={wrong ? 'text-rose-700' : 'text-muted-foreground'}>
              {wrong
                ? 'Nét chưa đúng. Bắt đầu từ chấm đỏ và viết theo hướng của nét mẫu.'
                : showModel
                  ? 'Viết đè lên nét mờ, bắt đầu từ chấm tròn.'
                  : 'Viết theo trí nhớ, đúng thứ tự nét.'}
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-1">
            <button onClick={reset} className="btn-outline min-h-11 px-4 text-sm">
              <RotateCcw size={15} /> Viết lại
            </button>
            <button
              onClick={() => setShowModel(v => !v)}
              className="btn-outline min-h-11 px-4 text-sm"
              aria-pressed={!showModel}
            >
              {showModel ? <EyeOff size={15} /> : <Eye size={15} />} {showModel ? 'Ẩn chữ mờ' : 'Hiện chữ mờ'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
