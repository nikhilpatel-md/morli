import { LEVELS } from "@/content/morli";
import { localDateKey } from "@/content/missions";
import { STORY_BEATS, STREAK_LINES, TIME_GREETINGS, type DayPart, type StreakMood, type StoryBeat } from "@/content/companion";
import type { KidProgress } from "@/content/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const LEVEL_IDS = LEVELS.map((l) => l.id);

export function getDayPart(now: Date = new Date()): DayPart {
  const h = now.getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "afternoon";
  if (h >= 17 && h < 21) return "evening";
  return "night";
}

function daysBetween(fromKey: string, toKey: string): number {
  const a = new Date(fromKey + "T12:00:00").getTime();
  const b = new Date(toKey + "T12:00:00").getTime();
  return Math.round((b - a) / DAY_MS);
}

/** Kind streak reaction. Never scolds: a missed day is always a warm welcome back. */
export function getStreakMood(progress: KidProgress, now: Date = new Date()): StreakMood {
  const last = progress.lastActiveDay;
  if (!last || (progress.streakDays ?? 0) <= 0) return "new";
  const gap = daysBetween(last, localDateKey(now.getTime()));
  if (gap <= 0) return "today";
  if (gap === 1) return (progress.streakDays ?? 0) >= 2 ? "keep" : "today";
  if (gap === 2) return "rest";
  return "back";
}

export function getCompanionGreeting(progress: KidProgress, now: Date = new Date()) {
  const part = getDayPart(now);
  const mood = getStreakMood(progress, now);
  return { part, mood, greeting: TIME_GREETINGS[part], streak: STREAK_LINES[mood] };
}

/** Units where every lesson has been finished at least once. */
export function getCompletedUnitIds(progress: KidProgress): number[] {
  return LEVELS.filter((lv) => lv.lessons.length > 0 && lv.lessons.every((l) => (progress.completedLessons?.[l.id] ?? 0) > 0)).map(
    (lv) => lv.id
  );
}

export function getPendingStoryBeat(progress: KidProgress): StoryBeat | null {
  const done = new Set(getCompletedUnitIds(progress));
  const seen = new Set(progress.storyBeatsSeen ?? []);
  return STORY_BEATS.find((b) => done.has(b.levelId) && !seen.has(b.levelId)) ?? null;
}

export function markStoryBeatSeen(progress: KidProgress, levelId: number): KidProgress {
  return { ...progress, storyBeatsSeen: Array.from(new Set([...(progress.storyBeatsSeen ?? []), levelId])).sort((a, b) => a - b) };
}

export function getSeenStoryBeats(progress: KidProgress): StoryBeat[] {
  const seen = new Set(progress.storyBeatsSeen ?? []);
  return STORY_BEATS.filter((b) => seen.has(b.levelId));
}

/**
 * Profiles saved before v7.3 have no storyBeatsSeen: units they already finished are marked seen,
 * so nobody gets a surprise pop-up on load. New profiles start with an empty list.
 */
export function hydrateStoryBeats(raw: Partial<KidProgress>, completedLessons: Record<string, number>): number[] {
  if (Array.isArray(raw.storyBeatsSeen)) {
    return Array.from(new Set(raw.storyBeatsSeen.filter((n): n is number => typeof n === "number" && LEVEL_IDS.includes(n)))).sort(
      (a, b) => a - b
    );
  }
  return getCompletedUnitIds({ completedLessons } as KidProgress);
}

export function mergeStoryBeats(a: KidProgress, b: KidProgress): number[] {
  return Array.from(new Set([...(a.storyBeatsSeen ?? []), ...(b.storyBeatsSeen ?? [])])).sort((x, y) => x - y);
}
