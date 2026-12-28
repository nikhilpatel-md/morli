import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { ALL_LESSONS, LEVELS } from "./morli";
import { WORD_BANK, wordBankByGroup } from "./word-bank";
import { STORIES } from "./stories";
import { MATRA_LADDER_CONSONANTS, buildBarakhadiLadder, matraDrillSpokenLines } from "./matra-drills";
import forbidden from "./forbidden.json";
import { speechKey } from "@/lib/clip-plan";
import { buildLessonQueue } from "@/lib/lesson-queue";
import { ARCADE_GAMES } from "@/lib/arcade";
import {
  aksharFallbackBase,
  splitNameIntoPieces,
  transliterateNameToGujarati,
} from "@/lib/name-transliterate";

const ROOT = path.resolve(__dirname, "../..");
const VOICE_DIR = path.join(ROOT, "public/voice/gu");

describe("Morli v7.0 Update: Words, Pacing, Explanations, Stories, Name Jigsaw & Interactive Games", () => {
  test("Word Bank has >= 200 unique kid words, strictly vegetarian & taught-letters-only per unit", () => {
    expect(WORD_BANK.length).toBeGreaterThanOrEqual(200);
    const unique = new Set(WORD_BANK.map((w) => w.gu));
    expect(unique.size).toBe(WORD_BANK.length);
    expect(wordBankByGroup().length).toBeGreaterThanOrEqual(10);

    // Build taught character set per levelId
    const taughtByLevel: Record<number, Set<string>> = {};
    const acc = new Set<string>();
    for (const lv of LEVELS) {
      for (const l of lv.lessons) {
        for (const it of l.items) {
          if (it.kind === "letter") {
            for (const ch of it.gu) acc.add(ch);
          }
          if (it.matraBlend) acc.add(it.matraBlend.matra);
        }
      }
      if (lv.id >= 4) {
        for (const m of ["ા", "િ", "ી", "ુ", "ૂ", "ે", "ૈ", "ો", "ૌ", "ં"]) acc.add(m);
      }
      if (lv.id >= 5) {
        for (const m of ["્", "ઃ"]) acc.add(m);
      }
      taughtByLevel[lv.id] = new Set(acc);
    }

    const enFood = new RegExp("\\b(" + forbidden.en.join("|") + ")s?\\b", "i");
    for (const w of WORD_BANK) {
      const allowed = taughtByLevel[w.levelId];
      for (const ch of w.gu) {
        expect(allowed.has(ch), `Word ${w.gu} (L${w.levelId}) has untaught char ${ch}`).toBe(true);
      }
      for (const fg of forbidden.gu) {
        expect(w.gu.includes(fg), `Forbidden Gujarati word in ${w.gu}`).toBe(false);
      }
      expect(enFood.test(w.en), `Forbidden English word in ${w.en}`).toBe(false);
    }
  });

  test("100% of Word Bank & Barakhadi Matra Drill audio clips exist in Chirp 3 HD manifest", () => {
    const manifest = JSON.parse(readFileSync(path.join(VOICE_DIR, "manifest.json"), "utf8")) as {
      clips: string[];
    };
    const have = new Set(manifest.clips);
    const missing: string[] = [];
    for (const text of [...WORD_BANK.map((w) => w.gu), ...matraDrillSpokenLines()]) {
      const key = speechKey(text);
      const file = path.join(VOICE_DIR, key + ".mp3");
      if (!have.has(key) || !existsSync(file) || statSync(file).size < 1000) {
        missing.push(text);
      }
    }
    expect(missing).toEqual([]);
  });

  test("Pacing: Units 1-2 untouched; middle consonant lessons teach <= 2 new letters each", () => {
    expect(LEVELS[0].lessons.length).toBe(6);
    expect(LEVELS[1].lessons.length).toBe(6);
    expect(LEVELS[2].lessons.length).toBe(7);
    expect(LEVELS[3].lessons.length).toBe(11);
    expect(LEVELS[4].lessons.length).toBe(10);
    expect(LEVELS[5].lessons.length).toBe(6);

    for (const lv of [LEVELS[2], LEVELS[3]]) {
      for (const lesson of lv.lessons) {
        const newLetters = lesson.items.filter((i) => i.kind === "letter");
        expect(newLetters.length, lesson.id).toBeLessThanOrEqual(2);
      }
    }
  });

  test("Explanation cards are taught BEFORE spelling/grammar checks in lesson queues", () => {
    const totalExplanations = ALL_LESSONS.reduce((s, l) => s + (l.explanations?.length ?? 0), 0);
    const totalSG = ALL_LESSONS.reduce((s, l) => s + (l.spellingGrammar?.length ?? 0), 0);
    expect(totalExplanations).toBeGreaterThanOrEqual(12);
    expect(totalSG).toBeGreaterThanOrEqual(13);

    for (const lesson of ALL_LESSONS) {
      if (!lesson.explanations?.length || !lesson.spellingGrammar?.length) continue;
      const q = buildLessonQueue(lesson, "reader");
      const firstExp = q.findIndex((e) => e.kind === "explanation");
      const firstSG = q.findIndex((e) => e.kind === "spelling-grammar");
      expect(firstExp, lesson.id).toBeGreaterThanOrEqual(0);
      expect(firstSG, lesson.id).toBeGreaterThan(firstExp);
    }
  });

  test("Barakhadi Matra Ladders cover all 11 forms and appear in Unit 5 lesson queues", () => {
    expect(MATRA_LADDER_CONSONANTS.length).toBeGreaterThanOrEqual(5);
    const ladder = buildBarakhadiLadder("ક");
    expect(ladder.map((s) => s.gu)).toEqual(["ક", "કા", "કિ", "કી", "કુ", "કૂ", "કે", "કૈ", "કો", "કૌ", "કં"]);

    const u51 = ALL_LESSONS.find((l) => l.id === "u5-1")!;
    const q = buildLessonQueue(u51, "reader");
    expect(q.some((e) => e.kind === "matra-ladder")).toBe(true);
  });

  test("Every Unit Story defines highlighted targetWords", () => {
    expect(STORIES.length).toBe(6);
    for (const st of STORIES) {
      expect(st.targetWords?.length ?? 0, st.id).toBeGreaterThanOrEqual(3);
    }
  });

  test("Name Jigsaw transliterates names cleanly & splits into intact akshar pieces", () => {
    expect(transliterateNameToGujarati("Riya")).toBe("રિયા");
    expect(transliterateNameToGujarati("Maya")).toBe("માયા");
    expect(transliterateNameToGujarati("Dev")).toBe("દેવ");
    expect(transliterateNameToGujarati("Neel")).toBe("નીલ");
    expect(splitNameIntoPieces("રિયા")).toEqual(["રિ", "યા"]);
    expect(splitNameIntoPieces("માયા")).toEqual(["મા", "યા"]);
    expect(aksharFallbackBase("રિ")).toBe("ર");
  });

  test("3 new touch-interactive games are registered in ARCADE_GAMES", () => {
    const ids = ARCADE_GAMES.map((g) => g.id);
    expect(ids).toContain("matra-magnet");
    expect(ids).toContain("sound-match");
    expect(ids).toContain("letter-catch");
  });
});
