import { describe, expect, it } from "vitest";
import { ALL_LESSONS, LETTERS, LESSON_BY_ID } from "@/content/morli";
import { buildLessonQueue } from "./lesson-queue";
import {
  getLetterStrokes,
  getMatraTraceGroups,
  GUJARATI_STROKES,
  hasLetterStrokes,
  mapStrokeToPixels,
  MATRA_TRACE_LETTERS,
  samplePolyline,
  type StrokePoint,
} from "./gujarati-strokes";
import { advanceMatraTrace, MATRA_STEP_COVERAGE, traceGroupCoverage } from "./matra-tracing";

function inkFor(strokes: StrokePoint[][], radius = 9) {
  const points = strokes.flatMap((s) => samplePolyline(s, 100));
  return (x: number, y: number) => points.some((p) => Math.hypot(p.x - x, p.y - y) <= radius);
}

describe("Multi-stroke matra tracing", () => {
  it("asks the child to write the full vowel-sign form in every matra lesson", () => {
    const expected: Record<string, string[]> = {
      "u5-1": ["મા", "કા"],
      "u5-2": ["કિ", "દિ"],
      "u5-2b": ["પી", "પા"],
      "u5-3": ["ડુ", "કુ"],
      "u5-3b": ["ફૂ", "દૂ"],
      "u5-4": ["કે", "પૈ"],
      "u5-4b": ["મો", "રો"],
      "u5-4c": ["કં", "રં"],
      "u5-5": ["બા", "શા"],
      "u5-6": ["કા"],
    };
    for (const kid of ["young", "reader"]) {
      for (const [id, chars] of Object.entries(expected)) {
        const traces = buildLessonQueue(LESSON_BY_ID[id], kid).filter((e) => e.kind === "trace");
        expect(traces.map((e) => (e.kind === "trace" ? e.char : "")), id).toEqual(chars);
      }
    }
    for (const lesson of ALL_LESSONS) {
      for (const item of lesson.items) {
        if (item.kind === "matra" && item.matraBlend) {
          expect(item.traceChar, item.id).toBe(item.matraBlend.result);
        }
      }
    }
  });

  it("provides real, in-bounds strokes for every lesson and letter-practice tracing item", () => {
    const chars = new Set(LETTERS.map((l) => l.gu));
    for (const lesson of ALL_LESSONS) {
      for (const kid of ["young", "reader"]) {
        for (const e of buildLessonQueue(lesson, kid)) {
          if (e.kind === "trace") chars.add(e.char);
        }
      }
    }
    for (const ch of [...Object.keys(GUJARATI_STROKES), ...MATRA_TRACE_LETTERS]) chars.add(ch);
    for (const ch of chars) {
      expect(hasLetterStrokes(ch), "Missing strokes for " + ch).toBe(true);
      const spec = getLetterStrokes(ch);
      expect(spec.strokes.length, ch).toBeGreaterThan(0);
      for (const stroke of spec.strokes) {
        expect(stroke.points.length, ch).toBeGreaterThanOrEqual(2);
        for (const p of stroke.points) {
          expect(Number.isFinite(p.x) && Number.isFinite(p.y), ch).toBe(true);
          expect(p.x, ch).toBeGreaterThanOrEqual(0);
          expect(p.x, ch).toBeLessThanOrEqual(1);
          expect(p.y, ch).toBeGreaterThanOrEqual(0);
          expect(p.y, ch).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("adds separate vowel-sign steps for every consonant and vowel sign", () => {
    const marks = ["ા", "િ", "ી", "ુ", "ૂ", "ૃ", "ે", "ૈ", "ો", "ૌ", "ં", "ઃ", "્"];
    for (const base of Object.keys(GUJARATI_STROKES).slice(10, 44)) {
      for (const mark of marks) {
        const groups = getMatraTraceGroups(base + mark);
        expect(groups, base + mark).not.toBeNull();
        expect(groups!.length, base + mark).toBeGreaterThanOrEqual(2);
        for (const group of groups!) expect(group.length, base + mark).toBeGreaterThan(0);
      }
    }
    const kaa = getMatraTraceGroups("કા")!;
    expect(kaa).toHaveLength(2);
    const line = kaa[1][0].points;
    expect(line[0].x).toBeGreaterThan(0.75);
    expect(line[line.length - 1].y - line[0].y).toBeGreaterThan(0.5);
    expect(Math.max(...kaa[0].flatMap((s) => s.points.map((p) => p.x)))).toBeLessThan(line[0].x);
  });

  it.each(["કા", "મા", "કિ", "પી", "ફૂ", "ડુ", "કે", "મો", "શા", "બા", "કં", "કૈ", "કૌ", "કૃ", "કઃ", "ક્", "હૃ", "રૂ"])(
    "%s advances step by step and completes only after every part",
    (ch) => {
      const bounds = { minX: 30, minY: 30, maxX: 270, maxY: 270, width: 240, height: 240 };
      const groups = getMatraTraceGroups(ch)!.map((g) => g.map((s) => mapStrokeToPixels(s, bounds)));
      const coverage = (drawn: StrokePoint[][]) => {
        const ink = inkFor(drawn);
        return groups.map((g, i) => {
          if (i !== 0) return traceGroupCoverage(g, ink, 14);
          const values = g.map((s) => traceGroupCoverage([s], ink, 14));
          return values.reduce((a, b) => a + b, 0) / values.length;
        });
      };

      expect(advanceMatraTrace(0, coverage([]))).toBe(0);
      // Drawing only the vowel sign must not skip the base letter.
      expect(advanceMatraTrace(0, coverage(groups.slice(1).flat()))).toBe(0);

      let step = 0;
      const drawn: StrokePoint[][] = [];
      for (let i = 0; i < groups.length; i++) {
        drawn.push(...groups[i]);
        const values = coverage(drawn);
        expect(values[i], ch + " step " + (i + 1)).toBeGreaterThanOrEqual(MATRA_STEP_COVERAGE);
        step = advanceMatraTrace(step, values);
        expect(step, ch + " after step " + (i + 1)).toBe(i + 1);
      }
      expect(step).toBe(groups.length);
    }
  );
});
