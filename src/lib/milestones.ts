import { localDateKey } from "@/content/missions";
import { BONUS_PAGES, WEEKLY_STICKER_GOAL, type BonusPage } from "@/content/milestones";
import { STICKER_BY_ID } from "@/content/stickers";
import type { KidProgress } from "@/content/types";

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const MILESTONES: number[] = BONUS_PAGES.map((p) => p.at);

function ownedCount(progress: KidProgress): number {
  return (progress.stickers ?? []).filter((id) => Boolean(STICKER_BY_ID[id])).length;
}

/** Bonus pages the child has opened, in order. */
export function getUnlockedBonusPages(progress: KidProgress): BonusPage[] {
  const n = ownedCount(progress);
  return BONUS_PAGES.filter((p) => n >= p.at);
}

export function isBonusPageUnlocked(progress: KidProgress, page: BonusPage): boolean {
  return ownedCount(progress) >= page.at;
}

/** The next bonus page to open, with how many stickers are still needed. Null when all are open. */
export function getNextBonusPage(progress: KidProgress): { page: BonusPage; left: number } | null {
  const n = ownedCount(progress);
  const page = BONUS_PAGES.find((p) => n < p.at);
  return page ? { page, left: page.at - n } : null;
}

/** Monday YYYY-MM-DD key of the week a local YYYY-MM-DD day belongs to (same rule as the weekly rest day). */
export function weekKeyOfDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const dow = dt.getDay();
  dt.setDate(dt.getDate() + (dow === 0 ? -6 : 1 - dow));
  return localDateKey(dt.getTime());
}

/** Monday key of the week containing `now`. */
function currentWeekKey(now: number): string {
  return weekKeyOfDay(localDateKey(now));
}

/** Sticker days (days the daily goal was done) in the current Monday to Sunday week. */
export function getWeekStickerDays(progress: KidProgress, now = Date.now()): number {
  const week = currentWeekKey(now);
  return Object.keys(progress.stickerDays ?? {}).filter((d) => DAY_KEY.test(d) && weekKeyOfDay(d) === week).length;
}

/** Monday keys of every week with at least 3 sticker days: one week star each. */
export function getWeekStars(progress: KidProgress): string[] {
  const counts = new Map<string, number>();
  for (const d of Object.keys(progress.stickerDays ?? {})) {
    if (!DAY_KEY.test(d)) continue;
    const w = weekKeyOfDay(d);
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, n]) => n >= WEEKLY_STICKER_GOAL).map(([w]) => w).sort();
}

export type MilestoneEvent =
  | { kind: "page"; page: BonusPage }
  | { kind: "week"; week: string };

/** Milestone celebrations waiting to be shown: newly opened bonus pages first, then a new week star. */
export function getPendingMilestones(progress: KidProgress): MilestoneEvent[] {
  const seenPages = new Set(progress.milestonesSeen ?? []);
  const pages: MilestoneEvent[] = getUnlockedBonusPages(progress)
    .filter((p) => !seenPages.has(p.at))
    .map((page) => ({ kind: "page", page }));
  const seenWeeks = new Set(progress.weekStarsSeen ?? []);
  const weeks: MilestoneEvent[] = getWeekStars(progress)
    .filter((w) => !seenWeeks.has(w))
    .map((week) => ({ kind: "week", week }));
  return [...pages, ...weeks];
}

/** Marks every milestone reached so far as celebrated. */
export function markMilestonesSeen(progress: KidProgress): KidProgress {
  return {
    ...progress,
    milestonesSeen: Array.from(new Set([...(progress.milestonesSeen ?? []), ...getUnlockedBonusPages(progress).map((p) => p.at)])).sort(
      (a, b) => a - b
    ),
    weekStarsSeen: Array.from(new Set([...(progress.weekStarsSeen ?? []), ...getWeekStars(progress)])).sort(),
  };
}

/**
 * Profiles saved before v6.9 have neither field: bonus pages they already earned open quietly
 * (marked seen), so nobody gets a surprise pop-up on load. New v6.9 profiles start with empty lists.
 */
export function hydrateMilestones(
  raw: Partial<KidProgress>,
  stickers: string[],
  stickerDays: Record<string, string>
): Pick<KidProgress, "milestonesSeen" | "weekStarsSeen"> {
  const base = { stickers, stickerDays } as KidProgress;
  const milestonesSeen = Array.isArray(raw.milestonesSeen)
    ? Array.from(new Set(raw.milestonesSeen.filter((n): n is number => typeof n === "number" && MILESTONES.includes(n)))).sort(
        (a, b) => a - b
      )
    : getUnlockedBonusPages(base).map((p) => p.at);
  const weekStarsSeen = Array.isArray(raw.weekStarsSeen)
    ? Array.from(new Set(raw.weekStarsSeen.filter((w): w is string => typeof w === "string" && DAY_KEY.test(w)))).sort()
    : getWeekStars(base);
  return { milestonesSeen, weekStarsSeen };
}

export function mergeMilestones(a: KidProgress, b: KidProgress): Pick<KidProgress, "milestonesSeen" | "weekStarsSeen"> {
  return {
    milestonesSeen: Array.from(new Set([...(a.milestonesSeen ?? []), ...(b.milestonesSeen ?? [])])).sort((x, y) => x - y),
    weekStarsSeen: Array.from(new Set([...(a.weekStarsSeen ?? []), ...(b.weekStarsSeen ?? [])])).sort(),
  };
}


/** Marks just the milestone that was celebrated. */
export function markMilestoneSeen(progress: KidProgress, event: MilestoneEvent): KidProgress {
  if (event.kind === "page") {
    return { ...progress, milestonesSeen: Array.from(new Set([...(progress.milestonesSeen ?? []), event.page.at])).sort((a, b) => a - b) };
  }
  return { ...progress, weekStarsSeen: Array.from(new Set([...(progress.weekStarsSeen ?? []), event.week])).sort() };
}
