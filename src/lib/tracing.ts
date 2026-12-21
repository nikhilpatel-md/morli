export interface TraceScore {
  coverage: number;
  precision: number;
  score: number;
  pass: boolean;
}

/**
 * Tolerant shape match. `coverage` is how much of the guide sits near the
 * child's ink. `precision` is how much of the ink sits near the guide.
 * A scribble that only dots the page fails the minimum-ink check.
 */
export function scoreMasks(
  guide: boolean[][],
  ink: boolean[][],
  tolerance = 2,
): TraceScore {
  const height = guide.length;
  const width = guide[0]?.length ?? 0;
  if (!height || !width || ink.length !== height || (ink[0]?.length ?? 0) !== width) {
    return { coverage: 0, precision: 0, score: 0, pass: false };
  }

  const near = (grid: boolean[][], x: number, y: number, rad: number) => {
    for (let yy = Math.max(0, y - rad); yy <= Math.min(height - 1, y + rad); yy++) {
      for (let xx = Math.max(0, x - rad); xx <= Math.min(width - 1, x + rad); xx++) {
        if (grid[yy]?.[xx]) return true;
      }
    }
    return false;
  };

  let guideCount = 0;
  let covered = 0;
  let inkCount = 0;
  let precise = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (guide[y]?.[x]) {
        guideCount++;
        if (near(ink, x, y, tolerance)) covered++;
      }
      if (ink[y]?.[x]) {
        inkCount++;
        if (near(guide, x, y, tolerance)) precise++;
      }
    }
  }

  if (guideCount === 0 || inkCount < 4) {
    return { coverage: 0, precision: 0, score: 0, pass: false };
  }

  const coverage = covered / guideCount;
  const precision = precise / inkCount;
  const score = 0.7 * coverage + 0.3 * precision;
  const pass = coverage >= 0.5 && precision >= 0.28 && score >= 0.5;
  return { coverage, precision, score, pass };
}

export interface GuidePoint {
  x: number;
  y: number;
}

/** A glowing path over the letter body. This is a hint, not official stroke order. */
export function tracePathFromMask(grid: boolean[][], maxPoints = 28): GuidePoint[] {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const cells: GuidePoint[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y]?.[x]) cells.push({ x, y });
    }
  }
  if (cells.length === 0) return [];

  const unused = new Set(cells.map((_, i) => i));
  let current = 0;
  for (const index of unused) {
    const cell = cells[index]!;
    const best = cells[current]!;
    if (cell.y < best.y || (cell.y === best.y && cell.x < best.x)) current = index;
  }

  const path: GuidePoint[] = [];
  while (unused.size && path.length < maxPoints) {
    unused.delete(current);
    path.push(cells[current]!);
    let best = -1;
    let bestDist = Infinity;
    for (const index of unused) {
      const cell = cells[index]!;
      const here = cells[current]!;
      const dist = (cell.x - here.x) ** 2 + (cell.y - here.y) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    }
    if (best < 0) break;
    current = best;
  }

  return path.map((point) => ({
    x: (point.x + 0.5) / width,
    y: (point.y + 0.5) / height,
  }));
}

export function downsample(
  alphaAt: (x: number, y: number) => number,
  width: number,
  height: number,
  cols = 48,
  rows = 48,
  threshold = 40,
): boolean[][] {
  const grid: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (let row = 0; row < rows; row++) {
    const y0 = Math.floor((row * height) / rows);
    const y1 = Math.max(y0 + 1, Math.floor(((row + 1) * height) / rows));
    for (let col = 0; col < cols; col++) {
      const x0 = Math.floor((col * width) / cols);
      const x1 = Math.max(x0 + 1, Math.floor(((col + 1) * width) / cols));
      let on = false;
      for (let y = y0; y < y1 && !on; y += Math.max(1, Math.floor((y1 - y0) / 3))) {
        for (let x = x0; x < x1; x += Math.max(1, Math.floor((x1 - x0) / 3))) {
          if (alphaAt(x, y) > threshold) {
            on = true;
            break;
          }
        }
      }
      grid[row]![col] = on;
    }
  }
  return grid;
}

export const FULL_LETTER_COVERAGE = 0.78;
export const REGION_COVERAGE = 0.55;
export const REGION_MIN_SHARE = 0.08;
export const REGION_COLS = 2;
export const REGION_ROWS = 3;

export interface FullLetterScore extends TraceScore {
  /** True when every meaningful region of the letter is covered. */
  regionsComplete: boolean;
  /** Meaningful regions that are still mostly untraced. */
  missingRegions: number;
  /** Honest 0..100 progress toward finishing the whole letter. */
  progressPct: number;
}

/**
 * Whole-letter completion check.
 * Requires >= 78% of the glyph ink covered AND, on a 2x3 grid over the glyph's
 * own ink bounding box, every cell holding >= 8% of the ink to be >= 55% covered.
 * This stops early celebration when a stem or top matra is still blank.
 */
export function scoreFullLetter(
  guide: boolean[][],
  ink: boolean[][],
  tolerance = 2,
): FullLetterScore {
  const base = scoreMasks(guide, ink, tolerance);
  const height = guide.length;
  const width = guide[0]?.length ?? 0;
  const empty: FullLetterScore = { ...base, pass: false, regionsComplete: false, missingRegions: 0, progressPct: 0 };
  if (!height || !width) return empty;

  const near = (grid: boolean[][], x: number, y: number, rad: number) => {
    for (let yy = Math.max(0, y - rad); yy <= Math.min(height - 1, y + rad); yy++) {
      for (let xx = Math.max(0, x - rad); xx <= Math.min(width - 1, x + rad); xx++) {
        if (grid[yy]?.[xx]) return true;
      }
    }
    return false;
  };

  let minX = width, minY = height, maxX = -1, maxY = -1, total = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (guide[y]?.[x]) {
        total++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (total === 0) return empty;

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const cellGuide = Array.from({ length: REGION_COLS * REGION_ROWS }, () => 0);
  const cellCovered = Array.from({ length: REGION_COLS * REGION_ROWS }, () => 0);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!guide[y]?.[x]) continue;
      const cx = Math.min(REGION_COLS - 1, Math.floor(((x - minX) / bw) * REGION_COLS));
      const cy = Math.min(REGION_ROWS - 1, Math.floor(((y - minY) / bh) * REGION_ROWS));
      const idx = cy * REGION_COLS + cx;
      cellGuide[idx]!++;
      if (near(ink, x, y, tolerance)) cellCovered[idx]!++;
    }
  }

  let meaningful = 0;
  let missing = 0;
  let worstRegionRatio = 1;
  for (let i = 0; i < cellGuide.length; i++) {
    if (cellGuide[i]! / total < REGION_MIN_SHARE) continue;
    meaningful++;
    const ratio = cellCovered[i]! / cellGuide[i]!;
    worstRegionRatio = Math.min(worstRegionRatio, ratio);
    if (ratio < REGION_COVERAGE) missing++;
  }
  const regionsComplete = meaningful > 0 && missing === 0;

  const pass = base.coverage >= FULL_LETTER_COVERAGE && base.precision >= 0.28 && regionsComplete;
  let progressPct = Math.round(Math.min(1, base.coverage / FULL_LETTER_COVERAGE) * 100);
  if (!regionsComplete) progressPct = Math.min(progressPct, 85);
  if (pass) progressPct = 100;

  return {
    coverage: base.coverage,
    precision: base.precision,
    score: base.score,
    pass,
    regionsComplete,
    missingRegions: missing,
    progressPct,
  };
}

export type TraceRoundMode = "guided" | "light" | "independent";

export interface TraceRoundStage {
  round: number;
  totalRounds: number;
  mode: TraceRoundMode;
  label: string;
  prompt: string;
  guideOpacity: number;
  showIdleBead: boolean;
}

export const TRACE_ROUNDS_DEFAULT = 3;

/**
 * Progressive 3-round letter writing stages:
 *  - Round 1 (Guided): full letter outline + Start Dot 1 + animated guide bead
 *  - Round 2 (Light Guide): ~40% outline + Start Dot 1 for muscle memory
 *  - Round 3 (Write It!): ~16% faint ghost outline + Start Dot 1 for independent writing
 */
export function getTraceRoundStage(
  round: number,
  totalRounds = TRACE_ROUNDS_DEFAULT,
): TraceRoundStage {
  const safeTotal = Math.max(1, totalRounds);
  const clamped = Math.max(1, Math.min(safeTotal, round));
  if (clamped === 1) {
    return {
      round: 1,
      totalRounds: safeTotal,
      mode: "guided",
      label: "Guided",
      prompt: "Follow the green dot 1 and trace the letter",
      guideOpacity: 1,
      showIdleBead: true,
    };
  }
  if (clamped === 2) {
    return {
      round: 2,
      totalRounds: safeTotal,
      mode: "light",
      label: "Light Guide",
      prompt: "Lighter guide, trace from memory!",
      guideOpacity: 0.4,
      showIdleBead: false,
    };
  }
  return {
    round: clamped,
    totalRounds: safeTotal,
    mode: "independent",
    label: "Write It!",
    prompt: "Write the letter mostly on your own!",
    guideOpacity: 0.16,
    showIdleBead: false,
  };
}
