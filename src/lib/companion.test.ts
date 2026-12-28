import { describe, expect, it } from "vitest";
import { LEVELS } from "@/content/morli";
import { STORY_BEATS, companionSpokenLines } from "@/content/companion";
import { emptyKidProgress, mergeKidProgress, hydrateKid } from "@/lib/progress";
import { getCompletedUnitIds, getDayPart, getPendingStoryBeat, getStreakMood, markStoryBeatSeen } from "@/lib/companion";
import type { KidProgress } from "@/content/types";

function finishUnit(p: KidProgress, levelId: number): KidProgress {
  const lv = LEVELS.find((l) => l.id === levelId)!;
  const completedLessons = { ...p.completedLessons };
  for (const l of lv.lessons) completedLessons[l.id] = 3;
  return { ...p, completedLessons };
}

describe("v7.3 companion moments", () => {
  it("greets by time of day", () => {
    expect(getDayPart(new Date(2026, 11, 28, 8))).toBe("morning");
    expect(getDayPart(new Date(2026, 11, 28, 14))).toBe("afternoon");
    expect(getDayPart(new Date(2026, 11, 28, 18))).toBe("evening");
    expect(getDayPart(new Date(2026, 11, 28, 22))).toBe("night");
    expect(getDayPart(new Date(2026, 11, 28, 2))).toBe("night");
  });

  it("reacts kindly to streaks", () => {
    const now = new Date(2026, 11, 28, 9);
    const base = emptyKidProgress();
    expect(getStreakMood(base, now)).toBe("new");
    expect(getStreakMood({ ...base, streakDays: 3, lastActiveDay: "2026-12-28" }, now)).toBe("today");
    expect(getStreakMood({ ...base, streakDays: 3, lastActiveDay: "2026-12-27" }, now)).toBe("keep");
    expect(getStreakMood({ ...base, streakDays: 3, lastActiveDay: "2026-12-26" }, now)).toBe("rest");
    expect(getStreakMood({ ...base, streakDays: 3, lastActiveDay: "2026-12-20" }, now)).toBe("back");
  });

  it("has one story beat per unit and spoken lines", () => {
    expect(STORY_BEATS.map((b) => b.levelId)).toEqual(LEVELS.map((l) => l.id));
    expect(companionSpokenLines().length).toBe(4 + 5 + 1 + STORY_BEATS.length);
  });

  it("offers a story beat only when a whole unit is finished, once", () => {
    let p: KidProgress = { ...emptyKidProgress(), storyBeatsSeen: [] };
    expect(getPendingStoryBeat(p)).toBeNull();
    const u0 = LEVELS[0];
    p = { ...p, completedLessons: { [u0.lessons[0].id]: 3 } };
    expect(getPendingStoryBeat(p)).toBeNull();
    p = finishUnit(p, 0);
    expect(getCompletedUnitIds(p)).toEqual([0]);
    expect(getPendingStoryBeat(p)?.levelId).toBe(0);
    p = markStoryBeatSeen(p, 0);
    expect(getPendingStoryBeat(p)).toBeNull();
  });

  it("loads old morli-v5.7 saves quietly and keeps progress", () => {
    const u0 = LEVELS[0];
    const completedLessons: Record<string, number> = {};
    for (const l of u0.lessons) completedLessons[l.id] = 3;
    const old = hydrateKid({ completedLessons, stars: 9, xp: 110, streakDays: 3, tracedPractice: { "v-અ": 2 } } as Partial<KidProgress>);
    expect(old.stars).toBe(9);
    expect(old.xp).toBe(110);
    expect(old.streakDays).toBe(3);
    expect(old.storyBeatsSeen).toEqual([0]);
    expect(getPendingStoryBeat(old)).toBeNull();
    expect(old.tracedPractice).toEqual({ "v-અ": 2 });

    const fresh = hydrateKid({ stars: 1, storyBeatsSeen: [] } as Partial<KidProgress>);
    expect(fresh.storyBeatsSeen).toEqual([]);
  });

  it("merges story beats and tracing practice across devices", () => {
    const a = { ...emptyKidProgress(), storyBeatsSeen: [0], tracedPractice: { "n-૧": 1 } };
    const b = { ...emptyKidProgress(), storyBeatsSeen: [1], tracedPractice: { "n-૧": 3, "v-આ": 1 } };
    const m = mergeKidProgress(a, b);
    expect(m.storyBeatsSeen).toEqual([0, 1]);
    expect(m.tracedPractice).toEqual({ "n-૧": 3, "v-આ": 1 });
  });
});
