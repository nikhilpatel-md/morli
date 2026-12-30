import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ALL_LESSONS, LESSON_BY_ID } from "@/content/morli";
import { recapSpokenLines } from "@/content/recap";
import {
  STORE_KEY,
  completeLesson,
  completeStory,
  createChildProfile,
  emptyKidProgress,
  hydrateKid,
  loadState,
  mergeKidProgress,
  recordLetterPractice,
  recordMiniGame,
  recordSpacedReview,
  recordTracedPractice,
  completeDailyMission,
} from "./progress";
import { logRecapAnswer, logRecapMiss, logRecapTime } from "./recap-history";
import { buildWeeklyRecap } from "./weekly-recap";
import { speechKey } from "./clip-plan";

const at = (day: number, hour = 12, month = 11, year = 2026) => new Date(year, month, day, hour).getTime();
const NOW = at(30);
const DAY = 86400000;

describe("v7.5 parent weekly recap", () => {
  test("shows an encouraging empty recap for a new child", () => {
    const r = buildWeeklyRecap(emptyKidProgress(), NOW);
    expect(r.start).toBe("2026-12-24");
    expect(r.end).toBe("2026-12-30");
    expect(r.days).toHaveLength(7);
    expect(r.daysPracticed).toBe(0);
    expect(r.lessons).toEqual([]);
    expect(r.letters).toEqual([]);
    expect(r.words).toEqual([]);
    expect(r.practice).toEqual([]);
    expect(r.together).toEqual([]);
    expect(r.streak).toBe(0);
  });

  test("records completed lessons, letters, words, days, time, streaks, and stickers", () => {
    let p = completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, at(28));
    p = { ...p, stickers: ["st-mor"], stickerDays: { "2026-12-28": "st-mor" } };
    p = completeLesson(p, LESSON_BY_ID["u1-1"], 3, at(29));
    p = completeLesson(p, LESSON_BY_ID["u1-2"], 3, at(29));
    p = recordLetterPractice(p, "ઉ", at(29));
    p = completeLesson(p, LESSON_BY_ID["u1-3"], 3, at(30));
    p = recordTracedPractice(p, "v-અ");
    p = logRecapTime(p, 125, at(30));
    p = logRecapTime(p, 60, at(29));
    const r = buildWeeklyRecap(p, NOW);
    expect(r.lessons.map((l) => [l.lesson.id, l.status])).toEqual([
      ["u1-1", "new"],
      ["u1-2", "new"],
      ["u1-3", "new"],
    ]);
    expect(r.letters.map((l) => l.gu)).toEqual(["અ", "આ", "ઇ", "ઈ", "ઉ", "ઊ"]);
    expect(r.words.map((w) => w.gu)).toContain("અનાર");
    expect(r.days.filter((d) => d.practiced).map((d) => d.day)).toEqual(
      expect.arrayContaining(["2026-12-28", "2026-12-29", "2026-12-30"])
    );
    expect(r.seconds).toBe(185);
    expect(r.streak).toBe(3);
    expect(r.stickers.map((s) => s.sticker.id)).toEqual(["st-mor"]);
  });

  test("includes the seventh day, excludes older and future days, and marks repeated lessons", () => {
    let p = completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, at(23));
    p = completeLesson(p, LESSON_BY_ID["u1-2"], 3, at(24));
    p = completeLesson(p, LESSON_BY_ID["u1-3"], 3, at(31));
    p = {
      ...p,
      stickers: ["st-mor", "st-hathi"],
      stickerDays: { "2026-12-23": "st-mor", "2026-12-24": "st-hathi" },
    };
    let r = buildWeeklyRecap(p, NOW);
    expect(r.lessons.map((l) => l.lesson.id)).toEqual(["u1-2"]);
    expect(r.stickers.map((s) => s.sticker.id)).toEqual(["st-hathi"]);
    expect(r.totalStickers).toBe(2);
    expect(r.totals.lessons).toBe(3);

    p = completeLesson(completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, at(10)), LESSON_BY_ID["u1-1"], 3, NOW);
    r = buildWeeklyRecap(p, NOW);
    expect(r.lessons[0].status).toBe("again");
  });

  test("crosses new year and daylight-saving boundaries using local dates", () => {
    const r = buildWeeklyRecap(emptyKidProgress(), at(2, 12, 0, 2027));
    expect(r.days.map((d) => d.day)).toEqual([
      "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02",
    ]);
    const dst = buildWeeklyRecap(emptyKidProgress(), at(9, 0, 2, 2027));
    expect(new Set(dst.days.map((d) => d.day)).size).toBe(7);
  });

  test("derives a useful recap from existing v7.4 progress without inventing dates", () => {
    const old = hydrateKid({
      completedLessons: { "u1-1": 2, "u2-1": 1, "u3-1": 1 },
      stars: 9,
      xp: 110,
      streakDays: 3,
      lastActiveDay: "2026-12-29",
      spaced: {
        "v-a": { itemId: "v-a", intervalDays: 1, nextDueAt: NOW + DAY, streak: 0, lastReviewedAt: at(29) },
        "c-ka": { itemId: "c-ka", intervalDays: 3, nextDueAt: NOW, streak: 2, lastReviewedAt: at(28) },
        "c-ta-ret": { itemId: "c-ta-ret", intervalDays: 7, nextDueAt: NOW, streak: 0, lastReviewedAt: at(1) },
      },
      stickers: ["st-mor", "st-hathi"],
      stickerDays: { "2026-12-28": "st-mor", "2026-12-29": "st-hathi" },
      featherDays: ["2026-12-27"],
      spotlightDays: { "2026-12-26": "hide-seek" },
      tracedPractice: { "v-અ": 1 },
    });
    expect(old.recapHistory).toBeUndefined();
    const r = buildWeeklyRecap(old, NOW);
    expect(r.lessons.map((l) => l.lesson.id)).toEqual(["u1-1", "u2-1"]);
    expect(r.lessons.every((l) => l.status === "earlier")).toBe(true);
    expect(r.daysPracticed).toBe(4);
    expect(r.stickers).toHaveLength(2);
    expect(r.practice.map((w) => w.gu)).toEqual(["અનાર", "ટમેટું"]);
    expect(r.totals.lessons).toBe(3);
    expect(r.seconds).toBe(0);

    // New activity starts tracking and keeps the earlier saved days.
    const next = completeStory(old, "story-1", NOW);
    const after = buildWeeklyRecap(next, NOW);
    expect(after.daysPracticed).toBe(5);
    expect(after.lessons.map((l) => l.lesson.id)).toEqual(["u1-1", "u2-1"]);
    expect(next.stars).toBe(12);
    expect(next.tracedPractice).toEqual({ "v-અ": 1 });
  });

  test("keeps undated old progress visible as all-time learning", () => {
    const p = hydrateKid({ completedLessons: { "u1-1": 1 }, stars: 3, streakDays: 2, lastActiveDay: "2026-11-01" });
    const r = buildWeeklyRecap(p, NOW);
    expect(r.lessons).toEqual([]);
    expect(r.totals.lessons).toBe(1);
    expect(r.streak).toBe(0);
    expect(r.bestStreak).toBe(2);
    expect(r.together.length).toBeGreaterThan(0);
  });

  test("bases practice on mistakes, prioritizes unresolved ones, and limits the list to five", () => {
    let p = emptyKidProgress();
    for (const l of ALL_LESSONS.slice(0, 5)) p = completeLesson(p, l, 3, at(28));
    p = logRecapAnswer(p, "v-a", false, at(29));
    p = logRecapAnswer(p, "v-a", false, at(29, 13));
    p = logRecapAnswer(p, "v-aa", false, at(29));
    p = logRecapAnswer(p, "v-aa", true, at(30));
    p = logRecapAnswer(p, "v-i", true, at(30));
    let r = buildWeeklyRecap(p, NOW);
    expect(r.practice.map((w) => [w.gu, w.corrected])).toEqual([
      ["અનાર", false],
      ["આભાર", true],
    ]);
    expect(r.practice[0].misses).toBe(2);
    expect(r.together).toEqual([]);

    for (const id of ["v-i", "v-ee", "v-u", "v-oo", "v-e", "v-o"]) p = logRecapMiss(p, id, at(30));
    r = buildWeeklyRecap(p, NOW);
    expect(r.practice).toHaveLength(5);
    expect(r.practice.every((w) => !w.corrected)).toBe(true);
  });

  test("never suggests untaught material", () => {
    let p = completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, NOW);
    p = logRecapMiss(p, "w-paani", NOW);
    p = recordLetterPractice(p, "ક્ષ", NOW);
    p = logRecapMiss(p, "unknown-id", NOW);
    const r = buildWeeklyRecap(p, NOW);
    const shown = [...r.letters, ...r.words, ...r.practice, ...r.together].map((w) => w.gu);
    expect(shown).not.toContain("પાણી");
    expect(shown).not.toContain("ક્ષ");
    expect(r.practice).toEqual([]);
    expect(r.together.map((w) => w.gu)).toEqual(["અનાર", "આભાર"]);
  });

  test("includes picture words missed in mini-games", () => {
    let p = completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, NOW);
    p = recordMiniGame(logRecapMiss(p, "v-aa-start", NOW), "hide-seek", 2, NOW);
    expect(buildWeeklyRecap(p, NOW).practice.map((w) => w.gu)).toEqual(["આભાર"]);
  });

  test("loads saved history from morli-v5.7 and tolerates malformed history", () => {
    const data = new Map<string, string>();
    const g = globalThis as unknown as { window?: unknown };
    const previous = g.window;
    g.window = {
      localStorage: {
        getItem: (k: string) => data.get(k) ?? null,
        setItem: (k: string, v: string) => void data.set(k, v),
        removeItem: (k: string) => void data.delete(k),
      },
    };
    try {
      const p = logRecapTime(completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, NOW), 90, NOW);
      const child = createChildProfile({ id: "kid-test", name: "Riya", age: 7, avatar: "🦚", progress: p });
      data.set(STORE_KEY, JSON.stringify({ version: 51, activeChildId: child.id, children: [child], account: null }));
      expect(STORE_KEY).toBe("morli-v5.7");
      expect(loadState().children[0].progress.recapHistory).toEqual(p.recapHistory);
    } finally {
      if (previous === undefined) delete g.window;
      else g.window = previous;
    }
    const bad = hydrateKid({
      stars: 4,
      recapHistory: { startedAt: NOW, days: { bad: {}, "2026-12-30": { seconds: -5, lessons: [1, "u1-1"] } }, misses: [] },
    } as never);
    expect(bad.stars).toBe(4);
    expect(bad.recapHistory?.days).toEqual({
      "2026-12-30": { seconds: 0, activities: 0, lessons: ["u1-1"], firstLessons: [], items: [] },
    });
  });

  test("merges history across devices without doubling time or losing either device", () => {
    const a = logRecapTime(logRecapMiss(completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-1"], 3, at(29)), "v-a", at(29)), 60, at(29));
    const b = logRecapAnswer(completeLesson(emptyKidProgress(), LESSON_BY_ID["u1-2"], 3, at(30)), "v-a", true, at(30));
    const merged = mergeKidProgress(a, b);
    const again = mergeKidProgress(merged, merged);
    const r = buildWeeklyRecap(again, NOW);
    expect(r.lessons.map((l) => l.lesson.id)).toEqual(["u1-1", "u1-2"]);
    expect(r.seconds).toBe(60);
    expect(r.practice[0].corrected).toBe(true);
    expect(mergeKidProgress(a, emptyKidProgress()).recapHistory).toEqual(a.recapHistory);
  });

  test("counts a family mission only once and trims old daily history", () => {
    let p = completeDailyMission(emptyKidProgress(), "m1", 15, NOW);
    p = completeDailyMission(p, "m1", 15, NOW);
    expect(p.recapHistory?.days["2026-12-30"].activities).toBe(1);
    let q = emptyKidProgress();
    for (let i = 0; i < 40; i++) q = completeStory(q, "s", at(1, 12, 10) + i * DAY);
    expect(Object.keys(q.recapHistory?.days ?? {})).toHaveLength(35);
  });

  test("drops legacy mistakes once the child answers correctly", () => {
    let p = hydrateKid({
      completedLessons: { "u1-1": 1 },
      spaced: recordSpacedReview({}, "v-a", false, at(28)),
    });
    expect(buildWeeklyRecap(p, NOW).practice).toHaveLength(1);
    p = { ...logRecapAnswer(p, "v-a", true, NOW), spaced: recordSpacedReview(p.spaced, "v-a", true, NOW) };
    expect(buildWeeklyRecap(p, NOW).practice).toEqual([]);
  });

  test("has prerecorded natural voice clips and sends nothing from the recap", () => {
    const root = path.resolve(__dirname, "../..");
    const manifest = JSON.parse(readFileSync(path.join(root, "public/voice/gu/manifest.json"), "utf8")) as {
      voice: string;
      clips: string[];
    };
    expect(manifest.voice).toBe("gu-IN-Chirp3-HD-Sulafat");
    for (const line of recapSpokenLines()) expect(manifest.clips).toContain(speechKey(line));
    const source = [
      "src/components/ParentWeeklyRecap.tsx",
      "src/lib/weekly-recap.ts",
      "src/lib/recap-history.ts",
    ].map((f) => readFileSync(path.join(root, f), "utf8")).join("\n");
    expect(source).not.toMatch(/fetch\(|sendBeacon|navigator\.share|XMLHttpRequest|mailto:/);
  });
});
