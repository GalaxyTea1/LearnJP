// Checks one hand-drawn stroke against the model stroke, both in the 109 × 109 KanjiVG box.
// A stroke passes when it starts and ends near the model's ends, runs the same way, and keeps close
// to the model along its length. The limits are loose on purpose: a finger on a phone is not a brush.
export type Point = [number, number];

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const pathLength = (points: Point[]) => points.slice(1).reduce((sum, p, i) => sum + dist(points[i], p), 0);

/** `count` points spaced evenly along the line through `points`. */
export function resample(points: Point[], count: number): Point[] {
  if (points.length === 0) return [];
  const total = pathLength(points);
  if (total === 0) return Array.from({ length: count }, () => points[0]);
  const out: Point[] = [points[0]];
  const step = total / (count - 1);
  let carried = 0;
  for (let i = 1; i < points.length && out.length < count; i++) {
    let [a, b] = [points[i - 1], points[i]];
    let segment = dist(a, b);
    while (carried + segment >= step && out.length < count) {
      const t = (step - carried) / segment;
      const p: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      out.push(p);
      a = p;
      segment = dist(a, b);
      carried = 0;
    }
    carried += segment;
  }
  while (out.length < count) out.push(points[points.length - 1]);
  return out;
}

export const END_LIMIT = 24;
export const MEAN_LIMIT = 15;
const SAMPLES = 24;

export function strokeMatches(drawn: Point[], model: Point[]) {
  if (drawn.length < 2 || model.length < 2) return false;
  const short = pathLength(model) < 18;
  // A dot or a tick: only where it is matters.
  if (short)
    return (
      dist(drawn[0], model[0]) < END_LIMIT && dist(drawn[drawn.length - 1], model[model.length - 1]) < END_LIMIT + 6
    );
  const a = resample(drawn, SAMPLES),
    b = resample(model, SAMPLES);
  if (dist(a[0], b[0]) > END_LIMIT || dist(a[SAMPLES - 1], b[SAMPLES - 1]) > END_LIMIT) return false;
  const mean = a.reduce((sum, p, i) => sum + dist(p, b[i]), 0) / SAMPLES;
  return mean < MEAN_LIMIT;
}
