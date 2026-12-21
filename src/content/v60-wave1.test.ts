import { describe, expect, it } from "vitest";
import { ALL_LESSONS, GREETING_OPTIONS, ITEM_BY_ID, LETTERS, greetingById } from "./morli";
import { STORIES } from "./stories";
import { buildLessonQueue } from "@/lib/lesson-queue";
import {
  generateParentChallenge,
  matchesChildNameForReset,
  verifyParentAnswer,
} from "@/lib/parent-gate";

describe("Morli v6.0 Wave 1 teaching & safety checks", () => {
  it("#6: retroflex vs dental letter pairs have distinct sound hints everywhere", () => {
    const expected: Record<string, string> = {
      "ટ": "Ta (curl)",
      "ત": "ta (teeth)",
      "ઠ": "Tha (curl)",
      "થ": "tha (teeth)",
      "ડ": "Da (curl)",
      "દ": "da (teeth)",
      "ઢ": "Dha (curl)",
      "ધ": "dha (teeth)",
      "ળ": "La (curl)",
      "લ": "la (front)",
    };
    for (const [gu, latin] of Object.entries(expected)) {
      const info = LETTERS.find((l) => l.gu === gu);
      expect(info?.latin, `LETTERS[${gu}]`).toBe(latin);
      const item = Object.values(ITEM_BY_ID).find((it) => it.kind === "letter" && it.gu === gu);
      expect(item?.latin, `ITEM_BY_ID[${gu}]`).toBe(latin);
    }
  });

  it("#7: Lesson 1.1 quizzes ONLY અ and આ (2 choices, zero untaught letters)", () => {
    const l11 = ALL_LESSONS[0];
    const q = buildLessonQueue(l11, "young");
    const quizzes = q.filter((e) => e.kind === "hear-pick" || e.kind === "picture-to-letter");
    expect(quizzes.length).toBeGreaterThanOrEqual(4);
    for (const ex of quizzes) {
      if (ex.kind === "hear-pick" || ex.kind === "picture-to-letter") {
        expect(ex.options.length).toBe(2);
        expect(ex.options.map((o) => o.gu).sort()).toEqual(["અ", "આ"].sort());
      }
    }
  });

  it("#8: ગ is introduced with ગાય (cow) and bonus words are clearly labeled", () => {
    const gaLetter = LETTERS.find((l) => l.gu === "ગ");
    expect(gaLetter?.word.gu).toBe("ગાય");
    expect(gaLetter?.word.en).toBe("cow");
    expect(ITEM_BY_ID["c-ga"]?.startWord?.gu).toBe("ગાય");

    for (const bonusId of ["w-gaj", "w-khag", "w-tan", "w-kanak"]) {
      expect(ITEM_BY_ID[bonusId]?.isBonus, bonusId).toBe(true);
    }
    expect(ITEM_BY_ID["v-ai"]?.startWord?.isBonus).toBe(true);
    expect(ITEM_BY_ID["v-au"]?.startWord?.isBonus).toBe(true);
  });

  it("#10: ફ uses 'fa' consistently matching ફળ ('fal')", () => {
    expect(LETTERS.find((l) => l.gu === "ફ")?.latin).toBe("fa");
    expect(ITEM_BY_ID["c-pha"]?.latin).toBe("fa");
    expect(ITEM_BY_ID["c-pha"]?.startWord?.latin).toBe("fal");
  });

  it("#11: 'આવો, બેસો' replaces 'આવો આભાર' and મામા is labeled mom's brother", () => {
    const allSentences = ALL_LESSONS.flatMap((l) => l.sentences);
    expect(allSentences.some((s) => s.gu === "આવો આભાર")).toBe(false);
    expect(allSentences.some((s) => s.gu === "આવો, બેસો")).toBe(true);
    expect(ITEM_BY_ID["w-mama"]?.en).toBe("mom's brother");

    const storyTokens = STORIES.flatMap((s) => s.lines.flatMap((ln) => ln.tokens));
    const mamaTokens = storyTokens.filter((t) => t.gu === "મામા");
    expect(mamaTokens.length).toBeGreaterThan(0);
    for (const t of mamaTokens) {
      expect(t.en).toBe("mom's brother");
    }
  });

  it("#24: family greeting supports Jai Swaminarayan, Namaste, and Kem Chho", () => {
    expect(GREETING_OPTIONS.map((g) => g.id)).toEqual(["jsn", "namaste", "kemchho"]);
    expect(greetingById("namaste").gu).toBe("નમસ્તે!");
    expect(greetingById("kemchho").gu).toBe("કેમ છો!");
    expect(greetingById("jsn").gu).toBe("જય સ્વામિનારાયણ!");
  });

  it("#5: grown-up math gate and child-name-typed reset confirmation work accurately", () => {
    const c = generateParentChallenge(() => 0.5); // 7 × 7 = 49
    expect(c.a).toBeGreaterThanOrEqual(4);
    expect(c.b).toBeGreaterThanOrEqual(4);
    expect(verifyParentAnswer(c, String(c.answer))).toBe(true);
    expect(verifyParentAnswer(c, String(c.answer + 1))).toBe(false);
    expect(verifyParentAnswer(c, "")).toBe(false);

    expect(matchesChildNameForReset("Maya", "Maya")).toBe(true);
    expect(matchesChildNameForReset("Maya", "  maya  ")).toBe(true);
    expect(matchesChildNameForReset("Maya", "Dev")).toBe(false);
    expect(matchesChildNameForReset("Maya", "")).toBe(false);
  });
});
