import { describe, expect, test } from "vitest";
import { ALL_LESSONS, LETTERS } from "@/content/morli";
import {
  DAY_MS,
  completeLesson,
  emptyKidProgress,
  getDueReviewIds,
  getLatinMode,
  getNextLessonAfter,
  getNextLetterIndex,
  getNextRecommendedLetterIndex,
  recordLetterPractice,
  recordSpacedReview,
} from "./progress";

describe("spaced repetition & reader track transliteration fade", () => {
  test("advances 1 day -> 3 days -> 7 days and resets to 1 day on miss", () => {
    const t0 = 1_700_000_000_000;
    let spaced = recordSpacedReview({}, "g-jsn", true, t0);
    expect(spaced["g-jsn"].intervalDays).toBe(1);
    expect(spaced["g-jsn"].nextDueAt).toBe(t0 + 1 * DAY_MS);

    spaced = recordSpacedReview(spaced, "g-jsn", true, t0 + 1 * DAY_MS);
    expect(spaced["g-jsn"].intervalDays).toBe(3);
    expect(spaced["g-jsn"].nextDueAt).toBe(t0 + 4 * DAY_MS);

    spaced = recordSpacedReview(spaced, "g-jsn", true, t0 + 4 * DAY_MS);
    expect(spaced["g-jsn"].intervalDays).toBe(7);

    // Missed review resets to 1 day
    spaced = recordSpacedReview(spaced, "g-jsn", false, t0 + 11 * DAY_MS);
    expect(spaced["g-jsn"].intervalDays).toBe(1);
    expect(spaced["g-jsn"].streak).toBe(0);
  });

  test("completeLesson seeds items, awards XP & streak, and getDueReviewIds finds them after 1 day", () => {
    const t0 = 1_700_000_000_000;
    const lesson = ALL_LESSONS[0];
    const p = completeLesson(emptyKidProgress(), lesson, 3, t0);
    expect(p.stars).toBe(3);
    expect(p.xp).toBe(20);
    expect(p.streakDays).toBe(1);
    expect(getDueReviewIds(p, t0 + 1000)).toEqual([]);
    expect(getDueReviewIds(p, t0 + 1 * DAY_MS + 1000).length).toBe(lesson.items.length);
  });

  test("young track always sees transliteration; reader track fades visible -> peek -> hidden", () => {
    const l01 = ALL_LESSONS[0];
    const l0Check = ALL_LESSONS.find((l) => l.levelId === 0 && l.isCheck)!;
    let p = emptyKidProgress();

    // young track: always visible
    expect(getLatinMode("young", p, l01, false)).toBe("visible");
    expect(getLatinMode("young", p, l01, true)).toBe("visible");

    // reader track on new lesson: visible on Teach, peek on Practice
    expect(getLatinMode("reader", p, l01, false)).toBe("visible");
    expect(getLatinMode("reader", p, l01, true)).toBe("peek");

    // reader track after completing lesson once: peek even on Teach
    p = completeLesson(p, l01);
    expect(getLatinMode("reader", p, l01, false)).toBe("peek");

    // reader track after passing Level 0 Check: hidden (with manual Show Hint toggle)
    p = completeLesson(p, l0Check);
    expect(getLatinMode("reader", p, l01, false)).toBe("hidden");
  });
});

describe("Duolingo letter auto-advance & lesson progression", () => {
  test("getNextLetterIndex auto-advances sequentially and wraps cleanly at the end", () => {
    expect(getNextLetterIndex(0)).toBe(1);
    expect(getNextLetterIndex(1)).toBe(2);
    expect(getNextLetterIndex(LETTERS.length - 2)).toBe(LETTERS.length - 1);
    expect(getNextLetterIndex(LETTERS.length - 1)).toBe(0);
  });

  test("recordLetterPractice marks letter practiced, awards +5 XP, and advances recommended letter", () => {
    const t0 = 1_700_000_000_000;
    let p = emptyKidProgress();
    expect(getNextRecommendedLetterIndex(p)).toBe(0);

    p = recordLetterPractice(p, LETTERS[0].gu, t0);
    expect(p.practicedLetters[LETTERS[0].gu]).toBe(1);
    expect(p.xp).toBe(5);
    expect(p.streakDays).toBe(1);
    expect(getNextRecommendedLetterIndex(p)).toBe(1);

    p = recordLetterPractice(p, LETTERS[1].gu, t0 + DAY_MS);
    expect(p.practicedLetters[LETTERS[1].gu]).toBe(1);
    expect(p.xp).toBe(10);
    expect(p.streakDays).toBe(2);
    expect(getNextRecommendedLetterIndex(p)).toBe(2);
  });

  test("getNextLessonAfter returns next lesson in sequence and null on the final lesson", () => {
    expect(getNextLessonAfter(ALL_LESSONS[0].id)?.id).toBe(ALL_LESSONS[1].id);
    expect(getNextLessonAfter(ALL_LESSONS[ALL_LESSONS.length - 1].id)).toBeNull();
  });
});
