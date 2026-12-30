import { localDateKey } from "@/content/missions";
import { ALL_LESSONS, ITEM_BY_ID, itemSpoken, LESSON_BY_ID, STORIES } from "@/content/morli";
import { STICKERS, STICKER_BY_ID, type Sticker } from "@/content/stickers";
import { ALL_TRACING_ITEMS } from "@/content/tracing-practice";
import type { KidProgress, Lesson, TeachItem } from "@/content/types";
import { cleanRecapHistory, shiftDay, validDay, type RecapDay } from "@/lib/recap-history";

export type RecapItem = {
  id: string;
  gu: string;
  latin: string;
  en: string;
  say: string;
  kind: "letter" | "matra" | "word";
};

export type RecapLesson = {
  lesson: Lesson;
  status: "new" | "again" | "earlier";
};

export type RecapPractice = RecapItem & {
  /** The taught item the child found tricky. */
  sourceGu: string;
  misses: number;
  corrected: boolean;
};

export type WeeklyRecap = ReturnType<typeof buildWeeklyRecap>;

const START_SUFFIX = "-start";

type CatalogEntry = { letter?: RecapItem; word?: RecapItem; item: TeachItem };

function letterEntry(it: TeachItem): RecapItem {
  return {
    id: it.id,
    gu: it.gu,
    latin: it.latin,
    en: it.en,
    say: itemSpoken(it),
    kind: it.kind === "matra" ? "matra" : "letter",
  };
}

function wordEntry(it: TeachItem): RecapItem | null {
  if (it.kind === "letter") {
    const w = it.startWord;
    if (!w || w.isBonus) return null;
    return { id: it.id + START_SUFFIX, gu: w.gu, latin: w.latin, en: w.en, say: w.gu, kind: "word" };
  }
  if (it.kind === "matra") return null;
  return { id: it.id, gu: it.gu, latin: it.latin, en: it.en, say: itemSpoken(it), kind: "word" };
}

/** Maps a traced letter or free-tracing item to a lesson item. Returns no ids for material outside the lessons. */
export function recapIdsForText(text: string): string[] {
  for (const lesson of ALL_LESSONS) {
    for (const it of lesson.items) {
      if (it.gu === text) return [it.id];
    }
  }
  for (const lesson of ALL_LESSONS) {
    for (const it of lesson.items) {
      if (it.startWord && !it.startWord.isBonus && it.startWord.gu === text) return [it.id + START_SUFFIX];
    }
  }
  return [];
}

export function recapIdsForTracing(tracingId: string): string[] {
  const t = ALL_TRACING_ITEMS.find((i) => i.id === tracingId);
  return t ? recapIdsForText(t.display) : [];
}

function distinct<T extends { gu: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((i) => {
    if (seen.has(i.gu)) return false;
    seen.add(i.gu);
    return true;
  });
}

function keys(obj: unknown): string[] {
  return obj && typeof obj === "object" && !Array.isArray(obj) ? Object.keys(obj) : [];
}

function dayOf(ms: unknown): string | null {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return null;
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? null : localDateKey(ms);
}

/**
 * Parent recap for the last seven local days, including today.
 * Older saves have no recapHistory, so their recap is derived from the dates that were already stored.
 */
export function buildWeeklyRecap(p: KidProgress, now = Date.now()) {
  const dayKeys = Array.from({ length: 7 }, (_, i) => shiftDay(now, i - 6));
  const window = new Set(dayKeys);
  const inWeek = (day: unknown): day is string => typeof day === "string" && window.has(day);
  const h = cleanRecapHistory(p.recapHistory);
  const startedAt = h?.startedAt ?? 0;

  // Everything this child has already met. Reviews and practice suggestions never go beyond this.
  const taughtIds = new Set<string>();
  for (const lesson of ALL_LESSONS) {
    if ((p.completedLessons?.[lesson.id] ?? 0) > 0) for (const it of lesson.items) taughtIds.add(it.id);
  }
  for (const id of keys(p.spaced)) if (ITEM_BY_ID[id]) taughtIds.add(id);
  if (h) {
    for (const d of Object.values(h.days)) {
      for (const id of d.lessons) {
        const l = LESSON_BY_ID[id];
        if (l) for (const it of l.items) taughtIds.add(it.id);
      }
    }
  }

  const catalog = new Map<string, CatalogEntry>();
  for (const lesson of ALL_LESSONS) {
    for (const it of lesson.items) {
      if (!taughtIds.has(it.id)) continue;
      const word = wordEntry(it) ?? undefined;
      catalog.set(it.id, {
        item: it,
        letter: it.kind === "letter" || it.kind === "matra" ? letterEntry(it) : undefined,
        word,
      });
      if (it.kind === "letter" && word) catalog.set(word.id, { item: it, word });
    }
  }

  const active = new Set<string>();
  const mark = (day: unknown) => {
    if (inWeek(day)) active.add(day);
  };

  for (const id of keys(p.stickerDays)) mark(id);
  for (const id of p.featherDays ?? []) mark(id);
  for (const id of keys(p.spotlightDays)) mark(id);
  for (const id of keys(p.completedMissionDays)) mark(id);
  mark(p.lastActiveDay);
  if (p.questToday && (p.questToday.learn > 0 || p.questToday.trace > 0 || p.questToday.play > 0)) mark(p.questToday.day);

  const lessons = new Map<string, RecapLesson>();
  const weekItemIds: string[] = [];
  let seconds = 0;
  let activities = 0;
  let hasTimedData = false;

  if (h) {
    for (const day of dayKeys) {
      const d: RecapDay | undefined = h.days[day];
      if (!d) continue;
      seconds += d.seconds;
      activities += d.activities;
      if (d.seconds > 0) hasTimedData = true;
      if (d.activities > 0 || d.items.length > 0 || d.lessons.length > 0 || d.seconds >= 30) mark(day);
      for (const id of d.lessons) {
        const lesson = LESSON_BY_ID[id];
        if (!lesson) continue;
        const first = d.firstLessons.includes(id);
        if (first || !lessons.has(id)) lessons.set(id, { lesson, status: first ? "new" : "again" });
      }
      weekItemIds.push(...d.items);
    }
  }

  // Lessons and items saved before v7.5 only have the date of their latest spaced review.
  const legacyIds: string[] = [];
  for (const id of keys(p.spaced)) {
    const rec = p.spaced[id];
    if (!rec || !ITEM_BY_ID[id]) continue;
    const day = dayOf(rec.lastReviewedAt);
    if (!inWeek(day)) continue;
    mark(day);
    const isLegacy = !h || (startedAt > 0 && rec.lastReviewedAt < startedAt);
    if (isLegacy) {
      legacyIds.push(id);
      weekItemIds.push(id);
    }
  }
  const legacy = new Set(legacyIds);
  for (const lesson of ALL_LESSONS) {
    if (lessons.has(lesson.id) || (p.completedLessons?.[lesson.id] ?? 0) <= 0) continue;
    if (lesson.items.some((it) => legacy.has(it.id))) lessons.set(lesson.id, { lesson, status: "earlier" });
  }

  const letters: RecapItem[] = [];
  const words: RecapItem[] = [];
  for (const id of weekItemIds) {
    const c = catalog.get(id);
    if (!c) continue;
    if (c.letter) letters.push(c.letter);
    if (c.word) words.push(c.word);
  }

  const stickers: { sticker: Sticker; day: string }[] = [];
  const seenStickers = new Set<string>();
  for (const day of dayKeys) {
    const id = p.stickerDays?.[day];
    if (!id || !STICKER_BY_ID[id] || seenStickers.has(id)) continue;
    seenStickers.add(id);
    stickers.push({ sticker: STICKER_BY_ID[id], day });
  }
  const totalStickers = STICKERS.filter((s) => (p.stickers ?? []).includes(s.id)).length;

  // Mistakes: new detailed history plus older spaced records whose last answer was a miss.
  type Miss = { id: string; count: number; at: number; corrected: boolean };
  const misses: Miss[] = [];
  const seenMiss = new Set<string>();
  const startOfWindow = dayKeys[0];
  if (h) {
    for (const id of Object.keys(h.misses)) {
      const m = h.misses[id];
      const day = dayOf(m.lastMissedAt);
      if (!day || !catalog.has(id)) continue;
      seenMiss.add(id);
      const corrected = Boolean(m.correctedAt && m.correctedAt >= m.lastMissedAt);
      // This week's tricky items, plus older ones the child has not yet answered correctly.
      if (day > dayKeys[6]) continue;
      if (day < startOfWindow && corrected) continue;
      misses.push({ id, count: m.count, at: m.lastMissedAt, corrected });
    }
  }
  for (const id of keys(p.spaced)) {
    const rec = p.spaced[id];
    if (!rec || seenMiss.has(id) || !catalog.has(id)) continue;
    if (rec.streak !== 0) continue;
    const day = dayOf(rec.lastReviewedAt);
    if (day && day > dayKeys[6]) continue;
    misses.push({ id, count: 1, at: typeof rec.lastReviewedAt === "number" ? rec.lastReviewedAt : 0, corrected: false });
  }
  misses.sort((a, b) => {
    if (a.corrected !== b.corrected) return a.corrected ? 1 : -1;
    const aw = inWeek(dayOf(a.at)) ? 1 : 0;
    const bw = inWeek(dayOf(b.at)) ? 1 : 0;
    if (aw !== bw) return bw - aw;
    if (a.count !== b.count) return b.count - a.count;
    return b.at - a.at;
  });

  const practice: RecapPractice[] = [];
  for (const m of misses) {
    const c = catalog.get(m.id)!;
    // A tricky letter is practiced through the picture word the child learned with it.
    const entry = c.word ?? c.letter;
    if (!entry || practice.some((x) => x.gu === entry.gu)) continue;
    practice.push({ ...entry, sourceGu: c.item.gu, misses: m.count, corrected: m.corrected });
    if (practice.length === 5) break;
  }

  const allWords: RecapItem[] = [];
  const allLetters: RecapItem[] = [];
  for (const lesson of ALL_LESSONS) {
    for (const it of lesson.items) {
      const c = catalog.get(it.id);
      if (!c) continue;
      if (c.word) allWords.push(c.word);
      if (c.letter) allLetters.push(c.letter);
    }
  }
  const distinctAllWords = distinct(allWords);
  const recentWords = distinct(words);
  const together =
    practice.length === 0
      ? (recentWords.length ? recentWords : distinctAllWords.slice().reverse()).slice(0, 3)
      : [];

  // Show a current streak only while it can still continue; otherwise celebrate the best one.
  const savedStreak = Math.max(0, p.streakDays ?? 0);
  let streak = 0;
  if (savedStreak > 0 && validDay(p.lastActiveDay)) {
    const last = p.lastActiveDay;
    if (last >= shiftDay(now, -2)) streak = savedStreak;
  }
  const bestStreak = Math.max(savedStreak, p.bestStreakDays ?? 0);

  const completedCount = ALL_LESSONS.filter((l) => (p.completedLessons?.[l.id] ?? 0) > 0).length;
  const storiesCount = STORIES.filter((s) => (p.completedStories?.[s.id] ?? 0) > 0).length;

  const orderedLessons = ALL_LESSONS.filter((l) => lessons.has(l.id)).map((l) => lessons.get(l.id)!);

  return {
    start: dayKeys[0],
    end: dayKeys[6],
    days: dayKeys.map((day) => ({ day, practiced: active.has(day), today: day === dayKeys[6] })),
    daysPracticed: active.size,
    seconds,
    hasTimedData,
    activities,
    streak,
    bestStreak,
    lessons: orderedLessons,
    letters: distinct(letters),
    words: recentWords,
    stickers,
    totalStickers,
    practice,
    together,
    totals: {
      lessons: completedCount,
      letters: distinct(allLetters).length,
      words: distinctAllWords.length,
      stories: storiesCount,
    },
    usesEarlierData: legacyIds.length > 0 || !h,
  };
}
