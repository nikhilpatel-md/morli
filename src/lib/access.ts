import { isNativeMorliApp } from "./native-app";
import { FREE_LETTER_COUNT, FREE_UNIT_ID } from "./morli-config";

/** Website sample mode is off unless MORLI_WEB_SAMPLE=1 is set at build time. */
export function isWebSampleMode(): boolean {
  return process.env.NEXT_PUBLIC_MORLI_WEB_SAMPLE === "1";
}

/** iOS always uses the free Unit 1 sample until unlocked. The live website stays fully free by default. */
export function isSampleExperience(): boolean {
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
