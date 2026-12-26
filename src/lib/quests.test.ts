import { describe, expect, test } from "vitest";
import { DAILY_QUESTS, FAN_SIZE, FEATHER_FANS, QUEST_REWARD_GEMS } from "@/content/quests";
import type { KidProgress } from "@/content/types";
import { emptyKidProgress, hydrateKid, mergeKidProgress } from "./progress";
import { getFeatherFan, getQuestDay, hasUnseenFeather, markFeathersSeen, questsDoneCount, recordQuest } from "./quests";

const day = (d: number) => new Date(2026, 11, d, 10, 0, 0).getTime();
const allThree = (p: KidProgress, now: number) => {
  let next = recordQuest(p, "learn", now);
  for (let i = 0; i < 3; i++) next = recordQuest(next, "trace", now);
  return recordQuest(next, "play", now);
};

describe("v6.8 daily quests and feather fan", () => {
  test("a feather needs all three quests, and only one is earned per day", () => {
    let p = recordQuest(emptyKidProgress(), "learn", day(26));
    p = recordQuest(p, "play", day(26));
    p = recordQuest(p, "trace", day(26));
    p = recordQuest(p, "trace", day(26));
    expect(questsDoneCount(getQuestDay(p, day(26)))).toBe(2);
    expect(p.featherDays).toEqual([]);
    p = recordQuest(p, "trace", day(26));
    expect(p.featherDays).toEqual(["2026-12-26"]);
    expect(p.bonusGems).toBe(QUEST_REWARD_GEMS);
    const again = allThree(p, day(26));
    expect(again.featherDays).toEqual(["2026-12-26"]);
    expect(again.bonusGems).toBe(QUEST_REWARD_GEMS);
  });

  test("quests start fresh each day and a missed day never removes feathers", () => {
    const p = allThree(emptyKidProgress(), day(20));
    expect(questsDoneCount(getQuestDay(p, day(26)))).toBe(0);
    expect(getFeatherFan(p, day(26)).filled).toBe(1);
  });

  test("the seventh feather shows a full fan, then the next fan starts the next day", () => {
    let p = emptyKidProgress();
    for (let d = 10; d < 10 + FAN_SIZE; d++) p = allThree(p, day(d));
    expect(getFeatherFan(p, day(16))).toMatchObject({ filled: 7, fansDone: 1, fan: FEATHER_FANS[0] });
    expect(getFeatherFan(p, day(17))).toMatchObject({ filled: 0, fansDone: 1, fan: FEATHER_FANS[1] });
    for (const f of FEATHER_FANS) expect(f.colors.length).toBe(FAN_SIZE);
    expect(DAILY_QUESTS.length).toBe(3);
  });

  test("the celebration waits until it is seen, and survives a reload", () => {
    const p = allThree(emptyKidProgress(), day(26));
    expect(hasUnseenFeather(p)).toBe(true);
    expect(hasUnseenFeather(hydrateKid(JSON.parse(JSON.stringify(p))))).toBe(true);
    expect(hasUnseenFeather(markFeathersSeen(p))).toBe(false);
  });

  test("profiles saved before v6.8 load with an empty fan and keep everything else", () => {
    const h = hydrateKid({ stars: 12, xp: 140, streakDays: 4, stickers: ["st-mor"], bonusGems: 15 });
    expect(h).toMatchObject({ stars: 12, xp: 140, streakDays: 4, stickers: ["st-mor"], bonusGems: 15, featherDays: [], questToday: null });
    expect(hasUnseenFeather(h)).toBe(false);
  });

  test("damaged quest data is cleaned and two devices merge without losing feathers", () => {
    const bad = hydrateKid({ featherDays: ["x", "2026-12-25", "2026-12-25"], questToday: { day: "nope", learn: 1, trace: 0, play: 0 } });
    expect(bad.featherDays).toEqual(["2026-12-25"]);
    expect(bad.questToday).toBeNull();
    const a = markFeathersSeen(allThree(emptyKidProgress(), day(24)));
    const b = recordQuest(allThree(emptyKidProgress(), day(25)), "trace", day(26));
    const m = mergeKidProgress(a, b);
    expect(m.featherDays).toEqual(["2026-12-24", "2026-12-25"]);
    expect(m.questToday).toEqual({ day: "2026-12-26", learn: 0, trace: 1, play: 0 });
  });
});
