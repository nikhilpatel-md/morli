import { describe, expect, it } from "vitest";
import { FESTIVAL_EVENTS } from "./festivals";
import { DAILY_MISSIONS, getDailyMission } from "./missions";
import { SHOP_ITEMS } from "./shop";
import { STORIES, STORY_BY_ID } from "./stories";
import {
  bumpStreak,
  buyShopItem,
  completeDailyMission,
  completeFestival,
  completeLesson,
  DAY_MS,
  emptyKidProgress,
  equipShopItem,
  getAvailableGems,
  getEquippedShop,
  getStreakStatus,
  getUnlockedShopIds,
  isMissionCompletedToday,
} from "@/lib/progress";
import { ALL_LESSONS } from "./morli";

describe("Morli v6.1 Wave 2 engagement features (#13 to #18)", () => {
  it("#13: all 6 stories have 4-scene narrative arcs with sceneAction beats, and Unit 5 matches Nikhil's exact mango story", () => {
    expect(STORIES.length).toBe(6);
    for (const s of STORIES) {
      expect(s.lines.length, s.id).toBe(4);
      for (const ln of s.lines) {
        expect(ln.sceneAction, ln.id).toBeDefined();
      }
    }
    const u5 = STORY_BY_ID["story-u5"];
    expect(u5.titleGu).toBe("કેરી ક્યાં છે?");
    expect(u5.lines.map((l) => l.gu)).toEqual([
      "દાદા, કેરી ક્યાં છે?",
      "કેરી ઘરમાં નથી!",
      "મોર પાસે કેરી છે!",
      "ચાલો, સાથે ખાઈએ!",
    ]);
  });

  it("#15: Morli Gem Shop unlocks & equips Feathers, Garden Flowers, and Kite Designs and deducts gems cleanly", () => {
    let p = emptyKidProgress();
    // Earn 80 XP across lessons
    p = { ...p, xp: 80 };
    expect(getAvailableGems(p)).toBe(80);
    expect(getUnlockedShopIds(p).length).toBe(3); // 3 free starters

    // Buy Golden Sunrise feathers (30 gems)
    p = buyShopItem(p, "feather-sunrise");
    expect(getAvailableGems(p)).toBe(50);
    expect(getUnlockedShopIds(p)).toContain("feather-sunrise");
    expect(getEquippedShop(p).feather).toBe("feather-sunrise");

    // Buy Pink Lotus flower (25 gems)
    p = buyShopItem(p, "flower-lotus");
    expect(getAvailableGems(p)).toBe(25);
    expect(getEquippedShop(p).flower).toBe("flower-lotus");

    // Cannot buy 65-gem Peacock Kite with only 25 gems
    p = buyShopItem(p, "kite-peacock");
    expect(getAvailableGems(p)).toBe(25);
    expect(getUnlockedShopIds(p)).not.toContain("kite-peacock");

    // Equip back to starter feather without spending gems
    p = equipShopItem(p, "feather-royal");
    expect(getEquippedShop(p).feather).toBe("feather-royal");
    expect(getAvailableGems(p)).toBe(25);

    expect(SHOP_ITEMS.filter((i) => i.category === "feather").length).toBeGreaterThanOrEqual(4);
    expect(SHOP_ITEMS.filter((i) => i.category === "flower").length).toBeGreaterThanOrEqual(4);
    expect(SHOP_ITEMS.filter((i) => i.category === "kite").length).toBeGreaterThanOrEqual(4);
  });

  it("#16: Daily Family Mission rotates deterministically by date and awards +15 bonus gems once per day", () => {
    expect(DAILY_MISSIONS.length).toBeGreaterThanOrEqual(14);
    const mon = new Date(2026, 11, 21, 10, 0).getTime();
    const tue = new Date(2026, 11, 22, 10, 0).getTime();
    const m1 = getDailyMission(mon);
    const m1Again = getDailyMission(mon + 3600_000);
    expect(m1.mission.id).toBe(m1Again.mission.id);

    let p = emptyKidProgress();
    expect(isMissionCompletedToday(p, mon)).toBe(false);
    p = completeDailyMission(p, m1.mission.id, 15, mon);
    expect(isMissionCompletedToday(p, mon)).toBe(true);
    expect(getAvailableGems(p)).toBe(15);

    // Claiming a second time on the same day is a no-op
    p = completeDailyMission(p, m1.mission.id, 15, mon + 5000);
    expect(getAvailableGems(p)).toBe(15);

    // Next day can be claimed again
    const m2 = getDailyMission(tue);
    expect(isMissionCompletedToday(p, tue)).toBe(false);
    p = completeDailyMission(p, m2.mission.id, 15, tue);
    expect(getAvailableGems(p)).toBe(30);
  });

  it("#17: Festival Events feature Uttarayan (Jan 14) first, followed by Holi, Navratri, and Diwali", () => {
    expect(FESTIVAL_EVENTS.map((f) => f.id)).toEqual(["uttarayan", "holi", "navratri", "diwali"]);
    expect(FESTIVAL_EVENTS[0].featured).toBe(true);
    expect(FESTIVAL_EVENTS[0].dateLabel).toContain("January 14");
    for (const f of FESTIVAL_EVENTS) {
      expect(f.words.length).toBe(4);
    }

    let p = emptyKidProgress();
    p = completeFestival(p, "uttarayan", 20, new Date(2026, 11, 21, 12, 0).getTime());
    expect(p.completedFestivals?.["uttarayan"]).toBe(1);
    expect(getAvailableGems(p)).toBe(20);
  });

  it("#18: Forgiving weekly streaks allow 1 free rest day per week when missing 1 day, then reset on a 2nd miss the same week", () => {
    // Monday Dec 21, 2026
    const mon = new Date(2026, 11, 21, 12, 0).getTime();
    let p = emptyKidProgress();
    p = completeLesson(p, ALL_LESSONS[0], 3, mon);
    expect(p.streakDays).toBe(1);
    expect(getStreakStatus(p, mon).hasFreeRestDay).toBe(true);

    // Tuesday (consecutive) -> streak 2
    const tue = mon + DAY_MS;
    p = completeLesson(p, ALL_LESSONS[0], 3, tue);
    expect(p.streakDays).toBe(2);

    // Skip Wednesday! Play Thursday -> 1 free rest day saves the streak -> streak 3!
    const thu = mon + 3 * DAY_MS;
    const updThu = bumpStreak(p, thu);
    expect(updThu.usedRestDay).toBe(true);
    expect(updThu.streakDays).toBe(3);
    p = completeLesson(p, ALL_LESSONS[0], 3, thu);
    expect(p.streakDays).toBe(3);
    expect(getStreakStatus(p, thu).savedToday).toBe(true);
    expect(getStreakStatus(p, thu).hasFreeRestDay).toBe(false);

    // Skip Friday! Play Saturday (2nd miss in the same week) -> streak resets to 1
    const sat = mon + 5 * DAY_MS;
    p = completeLesson(p, ALL_LESSONS[0], 3, sat);
    expect(p.streakDays).toBe(1);

    // Next week (Monday Dec 28) has a fresh free rest day again!
    const nextMon = mon + 7 * DAY_MS;
    expect(getStreakStatus(p, nextMon).hasFreeRestDay).toBe(true);
  });
});
