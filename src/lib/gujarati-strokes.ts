/**
 * Authentic Gujarati handwriting stroke-order centerlines extracted from Noto Sans Gujarati (700)
 * + Duolingo-ABC-style monotonic progressive curve tracking.
 */
import { RAW_GUJARATI_STROKES } from "./gujarati-strokes-data";
import { RAW_MATRA_STROKES } from "./gujarati-matra-data";

export interface StrokePoint {
  x: number;
  y: number;
}

export interface StrokeDef {
  points: StrokePoint[];
  label?: string;
}

export interface LetterStrokeSpec {
  letter: string;
  strokes: StrokeDef[];
}

export interface GlyphBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export const GUJARATI_STROKES: Record<string, LetterStrokeSpec> = Object.fromEntries(
  Object.entries(RAW_GUJARATI_STROKES).map(([letter, rawStrokes]) => [
    letter,
    {
      letter,
      strokes: rawStrokes.map((pts, i) => ({
        label: `Stroke ${i + 1}`,
        points: pts.map(([x, y]) => ({ x, y })),
      })),
    },
  ])
);

const MATRA_TRACE_GROUPS: Record<string, StrokeDef[][]> = Object.fromEntries(
  Object.entries(RAW_MATRA_STROKES).map(([letter, raw]) => {
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    let base: StrokeDef[];
    if (raw.customBase) {
      base = raw.customBase.map((pts, i) => ({
        label: "Stroke " + (i + 1),
        points: pts.map(([x, y]) => ({ x, y })),
      }));
    } else {
      const [ox, oy, sx, sy] = raw.transform!;
      base = GUJARATI_STROKES[raw.base].strokes.map((stroke) => ({
        label: stroke.label,
        points: stroke.points.map((p) => ({ x: clamp(ox + p.x * sx), y: clamp(oy + p.y * sy) })),
      }));
    }
    const marks = raw.marks.map((pts, i) => [
      {
        label: "Vowel sign " + (i + 1),
        points: pts.map(([x, y]) => ({ x, y })),
      },
    ]);
    return [letter, [base, ...marks]];
  })
);

const MATRA_SPECS: Record<string, LetterStrokeSpec> = Object.fromEntries(
  Object.entries(MATRA_TRACE_GROUPS).map(([letter, groups]) => [
    letter,
    {
      letter,
      strokes: groups.flat().map((stroke, i) => ({ ...stroke, label: "Stroke " + (i + 1) })),
    },
  ])
);

export const MATRA_TRACE_LETTERS = Object.keys(MATRA_SPECS);

/** Step 1 is the familiar base consonant; each following step adds a vowel-sign stroke. */
export function getMatraTraceGroups(letter: string): StrokeDef[][] | null {
  return MATRA_TRACE_GROUPS[letter.normalize("NFC")] ?? null;
}

export function hasLetterStrokes(letter: string): boolean {
  const key = letter.normalize("NFC");
  return Boolean(GUJARATI_STROKES[key] || MATRA_SPECS[key]);
}

export function getLetterStrokes(letter: string): LetterStrokeSpec {
  const key = letter.normalize("NFC");
  const exact = GUJARATI_STROKES[key] ?? MATRA_SPECS[key];
  if (exact) return exact;
  return {
    letter,
    strokes: [
      {
        label: "Stroke 1",
        points: [
          { x: 0.2, y: 0.2 },
          { x: 0.5, y: 0.5 },
          { x: 0.8, y: 0.8 },
        ],
      },
    ],
  };
}

/** Measures the exact ink bounding box of a rendered glyph on a 2D canvas. */
export function measureGlyphBounds(
  alphaAt: (x: number, y: number) => number,
  width: number,
  height: number,
  threshold = 20
): GlyphBounds {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alphaAt(x, y) > threshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    return {
      minX: width * 0.22,
      minY: height * 0.14,
      maxX: width * 0.78,
      maxY: height * 0.86,
      width: width * 0.56,
      height: height * 0.72,
    };
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

/** Maps normalized 0..1 stroke points into CSS pixel coordinates inside the measured glyph ink box. */
export function mapStrokeToPixels(stroke: StrokeDef, bounds: GlyphBounds): StrokePoint[] {
  return stroke.points.map((p) => ({
    x: bounds.minX + p.x * bounds.width,
    y: bounds.minY + p.y * bounds.height,
  }));
}

export function dist(a: StrokePoint, b: StrokePoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Resamples a polyline uniformly by arc length into N smooth points from start to end. */
export function samplePolyline(points: StrokePoint[], count = 48): StrokePoint[] {
  if (points.length === 0) return [];
  if (points.length === 1 || count <= 1) return [points[0]];
  const segLengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const len = dist(points[i - 1], points[i]);
    segLengths.push(len);
    total += len;
  }
  if (total === 0) return Array.from({ length: count }, () => points[0]);

  const out: StrokePoint[] = [];
  for (let k = 0; k < count; k++) {
    const target = (k / (count - 1)) * total;
    let acc = 0;
    let placed = false;
    for (let i = 0; i < segLengths.length; i++) {
      const seg = segLengths[i];
      if (acc + seg >= target || i === segLengths.length - 1) {
        const t = seg === 0 ? 0 : Math.min(1, Math.max(0, (target - acc) / seg));
        const p0 = points[i];
        const p1 = points[i + 1];
        out.push({ x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t });
        placed = true;
        break;
      }
      acc += seg;
    }
    if (!placed) out.push(points[points.length - 1]);
  }
  return out;
}

/** Builds a silky-smooth SVG path using quadratic Bezier curves through segment midpoints. */
export function buildSmoothSvgPath(points: StrokePoint[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/** Returns true if the child's touchdown point starts near the active stroke's Start Dot. */
export function isNearStrokeStart(
  point: StrokePoint,
  strokePixels: StrokePoint[],
  radiusPx: number
): boolean {
  if (strokePixels.length === 0) return false;
  return dist(point, strokePixels[0]) <= radiusPx;
}

/**
 * Duolingo-ABC-style monotonic curve tracker:
 * Advances currentIdx smoothly along the active stroke's resampled curve as long as the child's
 * finger stays within corridorRadiusPx, using a bounded lookahead window so it never jumps across loops.
 */
export function advanceCurveProgress(
  pointer: StrokePoint,
  curveSamples: StrokePoint[],
  currentIdx: number,
  corridorRadiusPx: number,
  maxLookahead = 12
): number {
  if (curveSamples.length === 0) return 0;
  const clamped = Math.max(0, Math.min(curveSamples.length - 1, currentIdx));
  const end = Math.min(curveSamples.length - 1, clamped + maxLookahead);
  let bestIdx = clamped;
  for (let j = clamped; j <= end; j++) {
    if (dist(pointer, curveSamples[j]) <= corridorRadiusPx) {
      bestIdx = j;
    }
  }
  return bestIdx;
}

/** Evaluates overall directional progress (0..1) of a path against a stroke (used in tests & fallback). */
export function evaluateStrokeProgress(
  drawnPoints: StrokePoint[],
  strokePixels: StrokePoint[],
  tolerancePx: number
): { progress: number; passed: boolean; reachedIndex: number; totalSamples: number } {
  const samples = samplePolyline(strokePixels, 40);
  if (samples.length === 0 || drawnPoints.length === 0) {
    return { progress: 0, passed: false, reachedIndex: 0, totalSamples: samples.length };
  }
  let idx = 0;
  for (const pt of drawnPoints) {
    idx = advanceCurveProgress(pt, samples, idx, tolerancePx, 8);
  }
  const progress = Math.min(1, idx / Math.max(1, samples.length - 1));
  return {
    progress,
    passed: progress >= 0.85,
    reachedIndex: idx,
    totalSamples: samples.length,
  };
}
