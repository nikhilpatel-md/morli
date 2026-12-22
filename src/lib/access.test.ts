import { afterEach, describe, expect, it } from "vitest";
import { isLetterOpen, isSampleExperience, isUnitOpen, isUnlockAllBuild, isWebSampleMode, openLetterCount } from "./access";

describe("sample access defaults", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_MORLI_UNLOCK_ALL;
  });

  it("keeps the website fully free unless the sample flag is on", () => {
    expect(isWebSampleMode()).toBe(false);
    expect(isUnlockAllBuild()).toBe(false);
    expect(isUnitOpen(0, false)).toBe(true);
    expect(isUnitOpen(3, false)).toBe(true);
    expect(isLetterOpen(20, false)).toBe(true);
    expect(openLetterCount(false, 43)).toBe(43);
  });

  it("opens every unit when the TestFlight unlock-all flag is on", () => {
    process.env.NEXT_PUBLIC_MORLI_UNLOCK_ALL = "1";
    expect(isUnlockAllBuild()).toBe(true);
    expect(isSampleExperience()).toBe(false);
    expect(isUnitOpen(5, false)).toBe(true);
    expect(isLetterOpen(40, false)).toBe(true);
    expect(openLetterCount(false, 43)).toBe(43);
  });
});
