import { describe, expect, test } from "vitest";
import { STICKERS, STICKER_PAGES } from "@/content/stickers";
import type { KidProgress } from "@/content/types";
import {

  ALBUM_COMPLETE,
  emptyKidProgress,
  getNextSticker,
  getOwnedStickers,
  getStickerEarnedToday,
  hydrateKid,
  isDailyGoalDone,
  recordDailyLearning,
} from "./progress";

const day = (d: number) => new Date(2026, 11, d, 10, 0, 0).getTime();

describe("v6.5 sticker album", () => {
  test("24 unique original stickers across 4 pages", () => {
    expect(STICKERS.length).toBe(24);
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(24);
    for (const p of STICKER_PAGES) expect(STICKERS.filter((s) => s.page === p).length).toBe(6);
  });

  test("one sticker per day, in fixed album order", () => {
    let p = emptyKidProgress();
    expect(isDailyGoalDone(p, day(25))).toBe(false);
    p = recordDailyLearning(p, day(25));
    expect(p.stickers).toEqual([STICKERS[0].id]);
    expect(isDailyGoalDone(p, day(25))).toBe(true);
    expect(getStickerEarnedToday(p, day(25))?.id).toBe(STICKERS[0].id);
    const again = recordDailyLearning(p, day(25) + 3600_000);
    expect(again.stickers).toEqual([STICKERS[0].id]);
    p = recordDailyLearning(p, day(26));
    expect(p.stickers).toEqual([STICKERS[0].id, STICKERS[1].id]);
    expect(getNextSticker(p)?.id).toBe(STICKERS[2].id);
  });

  test("old v6.4 progress loads with an empty album and keeps its stars, XP and streak", () => {
    const old = { completedLessons: {}, stars: 12, xp: 140, streakDays: 4, lastActiveDay: "2026-12-24" };
    const h = hydrateKid(old);
    expect(h.stickers).toEqual([]);
    expect(h.stickerDays).toEqual({});
    expect(h.stars).toBe(12);
    expect(h.xp).toBe(140);
    expect(h.streakDays).toBe(4);
    const p = recordDailyLearning(h, day(25));
    expect(getOwnedStickers(p).length).toBe(1);
  });

  test("hydrate drops unknown sticker ids and keeps earned ones", () => {
    const h = hydrateKid({ stickers: [STICKERS[0].id, "st-future", STICKERS[0].id], stickerDays: { "2026-12-25": STICKERS[0].id, bad: "x" } });
    expect(h.stickers).toEqual([STICKERS[0].id]);
    expect(h.stickerDays).toEqual({ "2026-12-25": STICKERS[0].id });
  });

  test("full album still marks the daily goal done", () => {
    let p: KidProgress = { ...emptyKidProgress(), stickers: STICKERS.map((s) => s.id) };
    p = recordDailyLearning(p, day(25));
    expect(p.stickerDays?.["2026-12-25"]).toBe(ALBUM_COMPLETE);
    expect(isDailyGoalDone(p, day(25))).toBe(true);
    expect(getStickerEarnedToday(p, day(25))).toBeNull();
    expect(getNextSticker(p)).toBeNull();
  });
});
