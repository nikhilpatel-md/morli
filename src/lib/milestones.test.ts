import { describe, expect, test } from "vitest";
import { BONUS_PAGES, WEEKLY_STICKER_GOAL } from "@/content/milestones";
import { STICKERS } from "@/content/stickers";
import type { KidProgress } from "@/content/types";
import { emptyKidProgress, hydrateKid, mergeKidProgress, recordDailyLearning } from "./progress";
import {
  getNextBonusPage,
  getPendingMilestones,
  getUnlockedBonusPages,
  getWeekStars,
  getWeekStickerDays,
  markMilestoneSeen,
  markMilestonesSeen,
  weekKeyOfDay,
} from "./milestones";

const day = (d: number) => new Date(2026, 11, d, 10, 0, 0).getTime();

/** A profile that earned one sticker on each of the given December days, in album order. */
function withStickerDays(days: number[]): KidProgress {
  let p = emptyKidProgress();
  for (const d of days) p = recordDailyLearning(p, day(d));
  return p;
}

describe("v6.9 sticker milestones and bonus pages", () => {
  test("bonus pages open at 7, 14 and 24 stickers, in order", () => {
    expect(BONUS_PAGES.map((p) => p.at)).toEqual([7, 14, 24]);
    for (const page of BONUS_PAGES) for (const id of page.items) expect(STICKERS.findIndex((s) => s.id === id)).toBeLessThan(page.at);
    const six = withStickerDays([1, 2, 3, 4, 5, 6]);
    expect(getUnlockedBonusPages(six)).toEqual([]);
    expect(getNextBonusPage(six)).toMatchObject({ left: 1, page: { id: "bonus-garden" } });
    const seven = recordDailyLearning(six, day(7));
    expect(getUnlockedBonusPages(seven).map((p) => p.id)).toEqual(["bonus-garden"]);
    expect(getPendingMilestones(seven).filter((e) => e.kind === "page")).toHaveLength(1);
    const all = withStickerDays(Array.from({ length: 24 }, (_, i) => i + 1));
    expect(getUnlockedBonusPages(all)).toHaveLength(3);
    expect(getNextBonusPage(all)).toBeNull();
  });

  test("each milestone celebration shows once and waits through a reload", () => {
    const seven = withStickerDays([1, 2, 3, 4, 5, 6, 7]);
    const pending = getPendingMilestones(seven);
    expect(pending[0]).toMatchObject({ kind: "page", page: { id: "bonus-garden" } });
    const reloaded = hydrateKid(JSON.parse(JSON.stringify(seven)));
    expect(getPendingMilestones(reloaded).some((e) => e.kind === "page")).toBe(true);
    const seen = markMilestoneSeen(seven, pending[0]);
    expect(getPendingMilestones(hydrateKid(JSON.parse(JSON.stringify(seen)))).some((e) => e.kind === "page")).toBe(false);
    expect(getUnlockedBonusPages(seen)).toHaveLength(1);
  });

  test("weekly album goal: 3 sticker days in one Monday to Sunday week win a week star", () => {
    expect(weekKeyOfDay("2026-12-27")).toBe("2026-12-21");
    expect(weekKeyOfDay("2026-12-21")).toBe("2026-12-21");
    expect(weekKeyOfDay("2026-12-28")).toBe("2026-12-28");
    expect(WEEKLY_STICKER_GOAL).toBe(3);
    const two = withStickerDays([21, 23]);
    expect(getWeekStickerDays(two, day(27))).toBe(2);
    expect(getWeekStars(two)).toEqual([]);
    const three = recordDailyLearning(two, day(26));
    expect(getWeekStickerDays(three, day(27))).toBe(3);
    expect(getWeekStars(three)).toEqual(["2026-12-21"]);
    expect(getWeekStickerDays(three, day(29))).toBe(0);
    const week = getPendingMilestones(three).find((e) => e.kind === "week");
    expect(week).toMatchObject({ kind: "week", week: "2026-12-21" });
    expect(getPendingMilestones(markMilestoneSeen(three, week!)).some((e) => e.kind === "week")).toBe(false);
    // days split across two weeks do not add up
    expect(getWeekStars(withStickerDays([21, 22, 23, 28]))).toEqual(["2026-12-21"]);
    expect(getWeekStars(withStickerDays([18, 19, 22, 23]))).toEqual([]);
  });

  test("profiles saved before v6.9 open earned bonus pages quietly and keep old progress", () => {
    const ids = STICKERS.slice(0, 8).map((s) => s.id);
    const stickerDays = Object.fromEntries(ids.map((id, i) => [`2026-12-${String(10 + i).padStart(2, "0")}`, id]));
    const h = hydrateKid({ stars: 12, xp: 140, streakDays: 4, stickers: ids, stickerDays, bonusGems: 15 });
    expect(h).toMatchObject({ stars: 12, xp: 140, streakDays: 4, bonusGems: 15, milestonesSeen: [7] });
    expect(h.stickers).toEqual(ids);
    expect(getUnlockedBonusPages(h).map((p) => p.id)).toEqual(["bonus-garden"]);
    expect(getPendingMilestones(h)).toEqual([]);
    const fresh = hydrateKid({ stars: 1 });
    expect(fresh.milestonesSeen).toEqual([]);
    expect(fresh.weekStarsSeen).toEqual([]);
  });

  test("damaged milestone data is cleaned and devices merge without losing seen milestones", () => {
    const bad = hydrateKid({ milestonesSeen: [7, 9, "x"] as unknown as number[], weekStarsSeen: ["nope", "2026-12-21", "2026-12-21"] });
    expect(bad.milestonesSeen).toEqual([7]);
    expect(bad.weekStarsSeen).toEqual(["2026-12-21"]);
    const a = { ...emptyKidProgress(), milestonesSeen: [7], weekStarsSeen: [] };
    const b = { ...emptyKidProgress(), milestonesSeen: [14], weekStarsSeen: ["2026-12-21"] };
    const m = mergeKidProgress(a, b);
    expect(m.milestonesSeen).toEqual([7, 14]);
    expect(m.weekStarsSeen).toEqual(["2026-12-21"]);
    expect(markMilestonesSeen(withStickerDays([1, 2, 3, 4, 5, 6, 7])).milestonesSeen).toEqual([7]);
  });
});
