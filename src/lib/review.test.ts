import { describe, expect, test } from "vitest";
import { ALL_LESSONS } from "@/content/morli";
import { emptyKidProgress } from "./progress";
import { reviewChoices, taughtReviewPool } from "./review";

describe("Morli v6.3 taught-only review", () => {
  test("after any number of lessons, review choices never include an untaught item", () => {
    const progress = emptyKidProgress();
    const taught = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      progress.completedLessons[lesson.id] = 1;
      for (const it of lesson.items) taught.add(it.id);
      const pool = taughtReviewPool(progress);
      expect(pool.length).toBe(taught.size);
      pool.forEach((target, i) => {
        const choices = reviewChoices(target, pool, i);
        expect(choices).toContain(target);
        expect(choices.length).toBe(Math.min(3, choices.length));
        if (taught.size >= 2) expect(choices.length).toBeGreaterThanOrEqual(2);
        expect(new Set(choices.map((c) => c.gu)).size).toBe(choices.length);
        expect(new Set(choices.map((c) => c.en.toLowerCase())).size).toBe(choices.length);
        for (const c of choices) expect(taught.has(c.id), `${c.id} is not taught yet`).toBe(true);
      });
    }
  });

  test("the right answer lands in every spot about equally", () => {
    const progress = emptyKidProgress();
    for (const lesson of ALL_LESSONS.slice(0, 6)) progress.completedLessons[lesson.id] = 1;
    const pool = taughtReviewPool(progress);
    const spots = [0, 0, 0];
    for (let seed = 0; seed < 900; seed++) spots[reviewChoices(pool[0], pool, seed).indexOf(pool[0])]++;
    for (const n of spots) expect(n / 900).toBeGreaterThan(0.25);
  });
});
