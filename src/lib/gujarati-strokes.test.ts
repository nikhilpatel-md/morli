import { describe, expect, it } from "vitest";
import { LETTERS } from "@/content/morli";
import {
  advanceCurveProgress,
  buildSmoothSvgPath,
  evaluateStrokeProgress,
  getLetterStrokes,
  GUJARATI_STROKES,
  isNearStrokeStart,
  mapStrokeToPixels,
  samplePolyline,
  type GlyphBounds,
} from "./gujarati-strokes";

describe("Noto Sans Gujarati medial-axis strokes & Duolingo-ABC curve tracking", () => {
  it("defines smooth multi-point centerlines for every taught letter in LETTERS plus ષ and ણ", () => {
    const required = [...new Set([...LETTERS.map((l) => l.gu), "ષ", "ણ"])];
    for (const ch of required) {
      const spec = GUJARATI_STROKES[ch];
      expect(spec, `Missing stroke spec for ${ch}`).toBeDefined();
      expect(spec.strokes.length, `No strokes for ${ch}`).toBeGreaterThan(0);
      for (const stroke of spec.strokes) {
        expect(stroke.points.length).toBeGreaterThanOrEqual(18);
        for (const p of stroke.points) {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x).toBeLessThanOrEqual(1);
          expect(p.y).toBeGreaterThanOrEqual(0);
          expect(p.y).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("starts અ at its top-left loop and draws right vertical stem top-to-bottom", () => {
    const a = getLetterStrokes("અ");
    expect(a.strokes.length).toBeGreaterThanOrEqual(2);
    // Stroke 1 starts top-left
    expect(a.strokes[0].points[0].x).toBeLessThan(0.35);
    expect(a.strokes[0].points[0].y).toBeLessThan(0.35);
    // Final stroke is the right vertical stem going top-to-bottom
    const stem = a.strokes[a.strokes.length - 1];
    expect(stem.points[0].x).toBeGreaterThan(0.65);
    expect(stem.points[0].y).toBeLessThan(0.25);
    expect(stem.points[stem.points.length - 1].y).toBeGreaterThan(0.75);
  });

  it("tracks monotonic progressive curve fill and rejects wrong-end starts", () => {
    const bounds: GlyphBounds = { minX: 60, minY: 40, maxX: 260, maxY: 240, width: 200, height: 200 };
    const ka = getLetterStrokes("ક");
    const stroke1Px = mapStrokeToPixels(ka.strokes[0], bounds);
    const samples = samplePolyline(stroke1Px, 48);

    // Near Start Dot 1 -> true; far corner -> false
    expect(isNearStrokeStart(samples[0], samples, 46)).toBe(true);
    expect(isNearStrokeStart({ x: 60, y: 240 }, samples, 46)).toBe(false);

    // Monotonic curve progression advances smoothly without jumping ahead
    let idx = 0;
    for (const pt of samples) {
      idx = advanceCurveProgress(pt, samples, idx, 44, 12);
    }
    expect(idx).toBe(samples.length - 1);

    // Jumping directly to the end from 0 does NOT teleport past maxLookahead
    const jumped = advanceCurveProgress(samples[samples.length - 1], samples, 0, 20, 8);
    expect(jumped).toBeLessThan(samples.length - 1);

    // Smooth SVG path uses quadratic Bezier curves (Q)
    expect(buildSmoothSvgPath(samples)).toContain(" Q ");

    // Forward trace passes, reverse trace fails
    expect(evaluateStrokeProgress(samples, stroke1Px, 44).passed).toBe(true);
    expect(evaluateStrokeProgress([...samples].reverse(), stroke1Px, 24).passed).toBe(false);
  });
});
