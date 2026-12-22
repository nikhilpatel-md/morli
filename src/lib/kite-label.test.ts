import { describe, expect, it } from "vitest";
import { kiteLabelFontSize, kiteLabelNeedsWrap } from "@/components/games/KiteCatchGame";

describe("Kite Catch labels stay readable (v6.2 Uttarayan fix)", () => {
  it("single letters keep the large size", () => {
    expect(kiteLabelFontSize("અ")).toBe(24);
    expect(kiteLabelFontSize("ક્ષ")).toBeGreaterThanOrEqual(19);
  });
  it("short words scale down slightly and never wrap", () => {
    expect(kiteLabelFontSize("મોર")).toBeLessThanOrEqual(24);
    expect(kiteLabelNeedsWrap("સુપ્રભાત")).toBe(false);
    expect(kiteLabelNeedsWrap("ગાડી")).toBe(false);
  });
  it("long phrases may wrap only between words", () => {
    expect(kiteLabelNeedsWrap("મારું નામ માયા છે")).toBe(true);
    expect(kiteLabelFontSize("મારું નામ માયા છે")).toBeLessThanOrEqual(16);
  });
});
