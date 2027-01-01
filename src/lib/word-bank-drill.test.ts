import { describe, expect, it } from "vitest";
import { ALL_LESSONS } from "@/content/morli";
import type { KidProgress } from "@/content/types";
import { WORD_BANK, wordBankByGroup } from "@/content/word-bank";
import { emptyKidProgress, hydrateKid } from "./progress";
import { taughtWordBankWords, wordBankDrill, wordBankDrillChoices } from "./word-bank-drill";

function through(lessonId: string): KidProgress {
  const progress = emptyKidProgress();
  for (const lesson of ALL_LESSONS) {
    progress.completedLessons[lesson.id] = 1;
    if (lesson.id === lessonId) break;
  }
  return progress;
}

describe("Word Bank practice uses only taught letters and vowel signs", () => {
  it("does not quiz a new child or a child who has only learned vowels", () => {
    expect(wordBankDrill(emptyKidProgress(), "all").words).toEqual([]);
    for (const group of wordBankByGroup()) {
      expect(wordBankDrill(emptyKidProgress(), group.tag).words).toEqual([]);
    }
    expect(wordBankDrill(through("u2-1"), "all").words).toEqual([]);
  });

  it("limits every question and answer choice to learned characters at every lesson", () => {
    const learned = new Set<string>();
    const progress = emptyKidProgress();
    for (const lesson of ALL_LESSONS) {
      progress.completedLessons[lesson.id] = 1;
      for (const item of lesson.items) {
        if (item.kind === "letter") for (const ch of item.gu) learned.add(ch);
        if (item.matraBlend) learned.add(item.matraBlend.matra);
      }
      if (lesson.id === "u5-4") learned.add("ૈ");
      if (lesson.id === "u5-4b") learned.add("ૌ");
      for (const tag of ["all", ...wordBankByGroup().map((g) => g.tag)]) {
        const drill = wordBankDrill(progress, tag);
        for (const word of drill.words) {
          if (tag !== "all") expect(word.groupTag).toBe(tag);
          const choices = wordBankDrillChoices(word, drill.pool);
          expect(choices).toContainEqual(word);
          expect(choices.length).toBeGreaterThanOrEqual(2);
          expect(choices.length).toBeLessThanOrEqual(4);
          for (const choice of choices) {
            for (const ch of choice.gu) {
              expect(learned.has(ch), lesson.id + " " + tag + " " + choice.gu + " untaught " + ch).toBe(true);
            }
          }
        }
      }
    }
  });

  it("does not let a group filter open a future unit", () => {
    const progress = through("u2-4");
    expect(wordBankDrill(progress, "all").words.length).toBe(6);
    expect(wordBankDrill(progress, "u2-c").words.length).toBe(6);
    expect(wordBankDrill(progress, "u3-c").words).toEqual([]);
    expect(wordBankDrill(progress, "u6-num").words).toEqual([]);
  });

  it("keeps older saved progress, including letters recorded only in spaced review", () => {
    const old = hydrateKid({
      completedLessons: { "u1-1": 3, "u2-1": 2 },
      stars: 9,
      xp: 110,
      spaced: {},
    });
    expect(wordBankDrill(old, "all").words).toEqual([]);
    expect(old.stars).toBe(9);
    expect(old.xp).toBe(110);

    const previous = through("u5-2");
    const longEe = ALL_LESSONS.find((l) => l.id === "u5-2b")!.items.find((i) => i.matraBlend)!;
    previous.spaced[longEe.id] = { itemId: longEe.id, intervalDays: 1, streak: 1, lastReviewedAt: 1, nextDueAt: 2 };
    expect(taughtWordBankWords(previous).some((w) => w.gu.includes("ી"))).toBe(true);
  });

  it("offers the whole Word Bank after finishing every lesson", () => {
    const progress = through(ALL_LESSONS[ALL_LESSONS.length - 1].id);
    expect(taughtWordBankWords(progress)).toEqual(WORD_BANK);
  });
});
