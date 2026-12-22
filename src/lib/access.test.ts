import { describe, expect, it } from "vitest";
import { isLetterOpen, isUnitOpen, isWebSampleMode, openLetterCount } from "./access";

describe("sample access defaults", () => {
  it("keeps the website fully free unless the sample flag is on", () => {
    expect(isWebSampleMode()).toBe(false);
    expect(isUnitOpen(0, false)).toBe(true);
    expect(isUnitOpen(3, false)).toBe(true);
    expect(isLetterOpen(20, false)).toBe(true);
    expect(openLetterCount(false, 43)).toBe(43);
  });
});
