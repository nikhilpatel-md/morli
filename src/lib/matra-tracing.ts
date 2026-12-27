import { samplePolyline, type StrokePoint } from "./gujarati-strokes";

export const MATRA_STEP_COVERAGE = 0.72;

/** Fraction of each stroke that the child's ink follows, within a finger-friendly tolerance. */
export function strokeCoverage(
  stroke: StrokePoint[],
  inkAt: (x: number, y: number) => boolean,
  tolerance: number
): number {
  if (stroke.length === 0) return 0;
  const samples = samplePolyline(stroke, 32);
  let covered = 0;
  const offsets: [number, number][] = [[0, 0]];
  for (const radius of [tolerance * 0.5, tolerance]) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      offsets.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }
  }
  for (const p of samples) {
    if (offsets.some(([dx, dy]) => inkAt(p.x + dx, p.y + dy))) covered++;
  }
  return covered / samples.length;
}

export function traceGroupCoverage(
  group: StrokePoint[][],
  inkAt: (x: number, y: number) => boolean,
  tolerance: number
): number {
  if (!group.length) return 0;
  // Every stroke in the group must be traced; a short vowel sign cannot be skipped.
  return Math.min(...group.map((stroke) => strokeCoverage(stroke, inkAt, tolerance)));
}

/** Advance only through consecutive completed steps. Never skip an unfinished step. */
export function advanceMatraTrace(current: number, coverages: number[]): number {
  let next = Math.max(0, Math.min(current, coverages.length));
  while (next < coverages.length && coverages[next] >= MATRA_STEP_COVERAGE) next++;
  return next;
}
