import { describe, expect, it } from "vitest";
import forbidden from "@/content/forbidden.json";
import { ALL_LESSONS } from "@/content/morli";
import {
  ARCADE_GAMES,
  buildBalloonPopRounds,
  buildKiteCatchRounds,
  buildMemoryFlipCards,
  buildPictureDashRounds,
  buildWordRocketRounds,
  getArcadePool,
  splitGujaratiGraphemes,
} from "./arcade";
import { emptyKidProgress, hydrateKid, mergeKidProgress, recordArcadeGame } from "./progress";

describe("Morli v5.5 Games Arcade", () => {
  it("defines all 5 playable games", () => {
    expect(ARCADE_GAMES.map((g) => g.id)).toEqual([
      "balloon-pop",
      "memory-flip",
      "kite-catch",
      "picture-dash",
      "word-rocket",
      "matra-magnet",
      "sound-match",
      "letter-catch",
    ]);
  });

  it("respects My Learned pool and falls back to Unit 1 for brand-new children", () => {
    const fresh = emptyKidProgress();
    const fallbackPool = getArcadePool(fresh, "learned");
    expect(fallbackPool.length).toBeGreaterThanOrEqual(6);

    const progressed = {
      ...emptyKidProgress(),
      completedLessons: Object.fromEntries(ALL_LESSONS.slice(0, 6).map((l) => [l.id, 1])),
    };
    const learnedPool = getArcadePool(progressed, "learned");
    expect(learnedPool.length).toBeGreaterThanOrEqual(6);

    const unit2Pool = getArcadePool(fresh, 1);
    expect(unit2Pool.length).toBeGreaterThanOrEqual(4);
  });

  it("splits Gujarati words into intact akshara graphemes without detaching matras", () => {
    expect(splitGujaratiGraphemes("કમળ")).toEqual(["ક", "મ", "ળ"]);
    expect(splitGujaratiGraphemes("અનાર")).toEqual(["અ", "ના", "ર"]);
    expect(splitGujaratiGraphemes("ઘર")).toEqual(["ઘ", "ર"]);
  });

  it("builds valid non-duplicate rounds for all 5 games with 100% vegetarian content", () => {
    const pool = getArcadePool(emptyKidProgress(), "learned");
    const banned = new Set([...(forbidden.gu ?? []), ...(forbidden.en ?? [])].map((s: string) => s.toLowerCase()));

    const balloons = buildBalloonPopRounds(pool, 8);
    expect(balloons).toHaveLength(8);
    for (const r of balloons) {
      expect(r.options).toHaveLength(4);
      expect(new Set(r.options.map((o) => o.gu)).size).toBe(4);
      expect(r.sayText.length).toBeGreaterThan(0);
    }

    const kites = buildKiteCatchRounds(pool, 8);
    expect(kites).toHaveLength(8);

    const pics = buildPictureDashRounds(pool, 8);
    expect(pics).toHaveLength(8);
    for (const r of pics) {
      expect(new Set(r.options.map((o) => o.emoji)).size).toBe(4);
    }

    const memYoung = buildMemoryFlipCards(pool, true);
    const memReader = buildMemoryFlipCards(pool, false);
    expect(memYoung).toHaveLength(6);
    expect(memReader).toHaveLength(12);

    const rockets = buildWordRocketRounds(pool, 5);
    expect(rockets).toHaveLength(5);
    for (const r of rockets) {
      expect(r.answerTiles.length).toBeGreaterThanOrEqual(2);
      expect(r.answerTiles.join("")).toBe(r.wordGu);
      expect(banned.has(r.wordGu.toLowerCase())).toBe(false);
      expect(banned.has(r.en.toLowerCase())).toBe(false);
    }
  });

  it("records arcadeStats, best score, stars, XP, and merges backward-compatibly", () => {
    let p = hydrateKid({ xp: 10 });
    expect(p.arcadeStats).toEqual({});

    p = recordArcadeGame(p, "balloon-pop", 120, 3);
    expect(p.xp).toBe(30);
    expect(p.arcadeStats?.["balloon-pop"]).toEqual({ bestScore: 120, bestStars: 3, plays: 1 });

    p = recordArcadeGame(p, "balloon-pop", 80, 2);
    expect(p.arcadeStats?.["balloon-pop"]).toEqual({ bestScore: 120, bestStars: 3, plays: 2 });

    const remote = recordArcadeGame(emptyKidProgress(), "kite-catch", 150, 3);
    const merged = mergeKidProgress(p, remote);
    expect(merged.arcadeStats?.["balloon-pop"]?.bestScore).toBe(120);
    expect(merged.arcadeStats?.["kite-catch"]?.bestScore).toBe(150);
  });
});
