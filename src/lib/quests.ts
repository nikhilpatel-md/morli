import { localDateKey } from "@/content/missions";
import { DAILY_QUESTS, FAN_SIZE, FEATHER_FANS, QUEST_REWARD_GEMS, type QuestKind } from "@/content/quests";
import type { KidProgress, QuestDay } from "@/content/types";

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function emptyQuestDay(day: string): QuestDay {
  return { day, learn: 0, trace: 0, play: 0 };
}

/** Today's quest counts. A new local day always starts fresh. */
export function getQuestDay(progress: KidProgress, now = Date.now()): QuestDay {
  const today = localDateKey(now);
  return progress.questToday?.day === today ? progress.questToday : emptyQuestDay(today);
}

export function questsDoneCount(day: QuestDay): number {
  return DAILY_QUESTS.filter((q) => day[q.id] >= q.goal).length;
}

export function isFeatherEarnedToday(progress: KidProgress, now = Date.now()): boolean {
  return (progress.featherDays ?? []).includes(localDateKey(now));
}

/** Counts one finished activity. The third quest of the day adds one feather and a few gems, once per local day. */
export function recordQuest(progress: KidProgress, kind: QuestKind, now = Date.now()): KidProgress {
  const current = getQuestDay(progress, now);
  const next: QuestDay = { ...current, [kind]: current[kind] + 1 };
  const updated: KidProgress = { ...progress, questToday: next };
  if (isFeatherEarnedToday(progress, now) || questsDoneCount(next) < DAILY_QUESTS.length) return updated;
  return {
    ...updated,
    featherDays: [...(progress.featherDays ?? []), next.day].sort(),
    bonusGems: (progress.bonusGems ?? 0) + QUEST_REWARD_GEMS,
  };
}

/** The fan being filled. A fan finished today stays on show, full, until tomorrow. */
export function getFeatherFan(progress: KidProgress, now = Date.now()) {
  const total = (progress.featherDays ?? []).length;
  const showFull = total > 0 && total % FAN_SIZE === 0 && isFeatherEarnedToday(progress, now);
  const fanIndex = showFull ? total / FAN_SIZE - 1 : Math.floor(total / FAN_SIZE);
  return {
    total,
    filled: showFull ? FAN_SIZE : total % FAN_SIZE,
    fansDone: Math.floor(total / FAN_SIZE),
    fan: FEATHER_FANS[fanIndex % FEATHER_FANS.length],
  };
}

export function hasUnseenFeather(progress: KidProgress): boolean {
  return (progress.featherDays ?? []).length > (progress.feathersSeen ?? 0);
}

export function markFeathersSeen(progress: KidProgress): KidProgress {
  return { ...progress, feathersSeen: (progress.featherDays ?? []).length };
}

const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

/** Profiles saved before v6.8 have none of these fields and simply start with an empty fan. */
export function hydrateQuests(raw: Partial<KidProgress>): Pick<KidProgress, "questToday" | "featherDays" | "feathersSeen"> {
  const featherDays = Array.isArray(raw.featherDays)
    ? Array.from(new Set(raw.featherDays.filter((d) => typeof d === "string" && DAY_KEY.test(d)))).sort()
    : [];
  const q = raw.questToday;
  return {
    questToday:
      q && typeof q === "object" && typeof q.day === "string" && DAY_KEY.test(q.day)
        ? { day: q.day, learn: count(q.learn), trace: count(q.trace), play: count(q.play) }
        : null,
    featherDays,
    feathersSeen: typeof raw.feathersSeen === "number" ? Math.min(count(raw.feathersSeen), featherDays.length) : featherDays.length,
  };
}

export function mergeQuests(a: KidProgress, b: KidProgress): Pick<KidProgress, "questToday" | "featherDays" | "feathersSeen"> {
  const x = a.questToday ?? null;
  const y = b.questToday ?? null;
  const questToday =
    x && y && x.day === y.day
      ? { day: x.day, learn: Math.max(x.learn, y.learn), trace: Math.max(x.trace, y.trace), play: Math.max(x.play, y.play) }
      : !x || (y && y.day > x.day)
        ? y
        : x;
  return {
    questToday,
    featherDays: Array.from(new Set([...(a.featherDays ?? []), ...(b.featherDays ?? [])])).sort(),
    feathersSeen: Math.max(a.feathersSeen ?? 0, b.feathersSeen ?? 0),
  };
}
