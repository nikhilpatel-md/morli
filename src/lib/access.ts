import { isNativeMorliApp } from "./native-app";
import { FREE_LETTER_COUNT, FREE_UNIT_ID } from "./morli-config";

/** Website sample mode is off unless MORLI_WEB_SAMPLE=1 is set at build time. */
export function isWebSampleMode(): boolean {
  return process.env.NEXT_PUBLIC_MORLI_WEB_SAMPLE === "1";
}

/**
 * Family TestFlight builds set MORLI_UNLOCK_ALL=1 so every unit is open and the paywall stays hidden.
 * Leave the flag off for the later App Store build, which brings the Unit 1 sample and paywall back.
 */
export function isUnlockAllBuild(): boolean {
  return process.env.NEXT_PUBLIC_MORLI_UNLOCK_ALL === "1";
}

/** iOS uses the free Unit 1 sample until unlocked, unless this build unlocks everything. The live website stays fully free by default. */
export function isSampleExperience(): boolean {
  if (isUnlockAllBuild()) return false;
  return isNativeMorliApp() || isWebSampleMode();
}

export function isUnitOpen(levelId: number, unlocked: boolean): boolean {
  if (!isSampleExperience() || unlocked) return true;
  return levelId === FREE_UNIT_ID;
}

export function isLetterOpen(letterIndex: number, unlocked: boolean): boolean {
  if (!isSampleExperience() || unlocked) return true;
  return letterIndex >= 0 && letterIndex < FREE_LETTER_COUNT;
}

export function openLetterCount(unlocked: boolean, total: number): number {
  if (!isSampleExperience() || unlocked) return total;
  return Math.min(FREE_LETTER_COUNT, total);
}
