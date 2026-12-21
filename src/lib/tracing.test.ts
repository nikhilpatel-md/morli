import { describe, expect, it } from "vitest";
import { getTraceRoundStage, scoreFullLetter, TRACE_ROUNDS_DEFAULT } from "./tracing";

type Grid = boolean[][];

function blank(rows: number, cols: number): Grid {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

function fill(grid: Grid, x0: number, y0: number, x1: number, y1: number) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) grid[y]![x] = true;
}

/** Stylized અ on a 48x48 mask: left bowl (left half) + right vertical stem. */
function letterA(): Grid {
  const g = blank(48, 48);
  fill(g, 8, 10, 12, 36); // left bowl vertical
  fill(g, 8, 10, 26, 14); // top of bowl
  fill(g, 8, 32, 26, 36); // bottom of bowl
  fill(g, 22, 14, 26, 32); // bowl right curve
  fill(g, 26, 22, 34, 26); // middle bridge
  fill(g, 34, 6, 38, 42); // right vertical stem
  return g;
}

describe("Whole-letter tracing completion (Morli v5.4)", () => {
  it("does NOT complete when only the left bowl of અ is traced", () => {
    const guide = letterA();
    const ink = blank(48, 48);
    fill(ink, 7, 9, 27, 37); // left bowl only
    const score = scoreFullLetter(guide, ink, 2);
    expect(score.pass).toBe(false);
    expect(score.regionsComplete).toBe(false);
    expect(score.progressPct).toBeLessThanOrEqual(85);
  });

  it("completes when the left bowl AND the right vertical stem are traced", () => {
    const guide = letterA();
    const ink = blank(48, 48);
    fill(ink, 7, 9, 27, 37);
    fill(ink, 26, 21, 35, 27);
    fill(ink, 33, 5, 39, 43);
    const score = scoreFullLetter(guide, ink, 2);
    expect(score.coverage).toBeGreaterThanOrEqual(0.78);
    expect(score.regionsComplete).toBe(true);
    expect(score.pass).toBe(true);
    expect(score.progressPct).toBe(100);
  });

});

describe("Progressive 3-round letter writing stages (Morli v5.8)", () => {
  it("steps through Guided (1.0) -> Light Guide (0.4) -> Write It! (0.16)", () => {
    expect(TRACE_ROUNDS_DEFAULT).toBe(3);

    const r1 = getTraceRoundStage(1);
    expect(r1.mode).toBe("guided");
    expect(r1.label).toBe("Guided");
    expect(r1.guideOpacity).toBe(1);
    expect(r1.showIdleBead).toBe(true);

    const r2 = getTraceRoundStage(2);
    expect(r2.mode).toBe("light");
    expect(r2.label).toBe("Light Guide");
    expect(r2.guideOpacity).toBeCloseTo(0.4, 2);
    expect(r2.showIdleBead).toBe(false);

    const r3 = getTraceRoundStage(3);
    expect(r3.mode).toBe("independent");
    expect(r3.label).toBe("Write It!");
    expect(r3.guideOpacity).toBeCloseTo(0.16, 2);
    expect(r3.showIdleBead).toBe(false);
  });

  it("clamps out-of-range round numbers safely", () => {
    expect(getTraceRoundStage(0).round).toBe(1);
    expect(getTraceRoundStage(99).round).toBe(3);
  });
});
