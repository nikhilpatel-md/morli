import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  ALL_LESSONS,
  ITEM_BY_ID,
  LETTERS,
  LEVELS,
  allShown,
  allSpoken,
  lessonPracticeItems,
} from "./morli";
import forbidden from "./forbidden.json";
import { speechKey } from "@/lib/clip-plan";

const ROOT = path.resolve(__dirname, "../..");

const COPYRIGHTED = [
  "mickey",
  "minnie",
  "elsa",
  "anna",
  "spider-man",
  "spiderman",
  "batman",
  "superman",
  "pikachu",
  "pokemon",
  "peppa",
  "paw patrol",
  "bluey",
  "disney",
  "marvel",
  "cocomelon",
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|css)$/.test(name) && !/\.test\.ts$/.test(name) ? [full] : [];
  });
}

describe("(a) 6-level curriculum structure & taught-before-quizzed invariant", () => {
  test("has 6 units (0 through 5) and 37 Letters-First structured lessons", () => {
    expect(LEVELS.map((l) => l.id)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(ALL_LESSONS.length).toBe(37);
    const joined = ALL_LESSONS.findIndex((l) => l.id === "u4-7");
    expect(ALL_LESSONS[joined].items.map((i) => i.gu)).toEqual(["ક્ષ", "જ્ઞ", "શિક્ષક", "દ્રાક્ષ", "જ્ઞાન"]);
    expect(ALL_LESSONS[joined + 1].id).toBe("u4-6");
    expect(LEVELS[0].title).toBe("First Vowels");
    expect(ALL_LESSONS[0].id).toBe("u1-1");
    expect(ALL_LESSONS[0].items.map((i) => i.gu)).toEqual(["અ", "આ"]);
  });

  test("every level ends with a Level Check", () => {
    for (const level of LEVELS) {
      expect(level.lessons.at(-1)?.isCheck, `Level ${level.id}`).toBe(true);
    }
  });

  test("every lesson has valid dialogue, traceChar, and unique IDs", () => {
    const lessonIds = new Set<string>();
    const itemIds = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      expect(lessonIds.has(lesson.id), lesson.id).toBe(false);
      lessonIds.add(lesson.id);
      expect(lesson.traceChar.length).toBeGreaterThan(0);
      expect(lesson.dialogue.length).toBeGreaterThanOrEqual(3);
      for (const item of lesson.items) {
        expect(itemIds.has(item.id), item.id).toBe(false);
        itemIds.add(item.id);
        expect(item.mouthTip.trim().length).toBeGreaterThan(5);
      }
      if (lesson.comprehension) {
        expect(lesson.comprehension.correctIndex).toBeGreaterThanOrEqual(0);
        expect(lesson.comprehension.correctIndex).toBeLessThan(lesson.comprehension.options.length);
      }
      if (lesson.grammar) {
        expect(lesson.grammar.correctIndex).toBeGreaterThanOrEqual(0);
        expect(lesson.grammar.correctIndex).toBeLessThan(lesson.grammar.options.length);
      }
      for (const sent of lesson.sentences) {
        expect(sent.tiles.join(" ")).toBe(sent.gu);
      }
    }
  });

  test("every quiz / Level Check item is taught BEFORE or IN its lesson", () => {
    const taughtSoFar = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      for (const item of lesson.items) {
        taughtSoFar.add(item.id);
      }
      for (const revId of lesson.reviewItemIds ?? []) {
        expect(ITEM_BY_ID[revId], `Missing item ${revId}`).toBeDefined();
        expect(taughtSoFar.has(revId), `Item ${revId} quizzed in ${lesson.id} before being taught`).toBe(true);
      }
      expect(lessonPracticeItems(lesson).length, lesson.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("(b) strict family food & content rules", () => {
  const enFood = new RegExp("\\b(" + forbidden.en.join("|") + ")s?\\b", "i");
  const enCopy = new RegExp("\\b(" + COPYRIGHTED.join("|") + ")\\b", "i");

  test("zero onion, garlic, meat, chicken, fish, or egg anywhere in curriculum or source", () => {
    const texts = [
      ...allShown(),
      ...sourceFiles(path.join(ROOT, "src")).map((file) =>
        readFileSync(file, "utf8")
          .replace(/forbidden\.json/g, "")
          // Allow the Grown-ups policy notice line that explicitly states the family rule
          .replace(/no onion, garlic, meat, chicken, fish, or eggs/gi, "")
      ),
    ];
    for (const text of texts) {
      for (const word of forbidden.gu) {
        expect(text.includes(word), `Forbidden Gujarati word: ${word}`).toBe(false);
      }
      expect(enFood.exec(text)?.[0] ?? null, `Forbidden English food word in: ${text.slice(0, 80)}`).toBeNull();
    }
  });

  test("zero copyrighted characters anywhere in curriculum or source", () => {
    const texts = [
      ...allShown(),
      ...sourceFiles(path.join(ROOT, "src")).map((file) => readFileSync(file, "utf8")),
    ];
    for (const text of texts) {
      expect(enCopy.exec(text)?.[0] ?? null, `Copyrighted character in: ${text.slice(0, 80)}`).toBeNull();
    }
  });
});

describe("(c) Sarvam voice phrase coverage & manifest readiness", () => {
  const phrasesPath = path.join(ROOT, "scripts/voice-phrases.json");
  const dir = path.join(ROOT, "public/voice/gu");

  test("scripts/voice-phrases.json covers 100% of spoken lines and stays under 45,000 chars", () => {
    expect(existsSync(phrasesPath)).toBe(true);
    const list = JSON.parse(readFileSync(phrasesPath, "utf8")) as { key: string; text: string }[];
    const byKey = new Map(list.map((p) => [p.key, p.text]));
    const missing: string[] = [];
    for (const text of allSpoken()) {
      const key = speechKey(text);
      if (!byKey.has(key)) missing.push(text);
    }
    expect(missing).toEqual([]);
    const totalChars = list.reduce((sum, p) => sum + p.text.length, 0);
    expect(totalChars).toBeGreaterThan(1000);
    expect(totalChars).toBeLessThan(45000);
  });

  test("silence.mp3 exists for iOS unlock, and if Sarvam manifest is active every clip exists", () => {
    expect(existsSync(path.join(dir, "silence.mp3"))).toBe(true);
    const manifestPath = path.join(dir, "manifest.json");
    expect(existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      engine?: string;
      clips: string[];
    };
    if (manifest.engine === "sarvam" || manifest.engine === "google-chirp3") {
      const keys = new Set(manifest.clips);
      const missing: string[] = [];
      for (const text of allSpoken()) {
        const key = speechKey(text);
        const file = path.join(dir, key + ".mp3");
        if (!keys.has(key) || !existsSync(file) || statSync(file).size < 1000) missing.push(text);
      }
      expect(missing).toEqual([]);
    }
  });

  test("LETTERS reference has all 42 taught letters (10 vowels + 32 consonants)", () => {
    expect(LETTERS.length).toBe(42);
  });
});
