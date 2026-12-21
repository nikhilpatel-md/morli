import { ALL_LESSONS, ITEM_BY_ID, LETTERS, LEVELS } from "@/content/morli";
import {
  isYoungTrack,
  type AccountSession,
  type ArcadeGameId,
  type ArcadeGameStats,
  type ChildProfile,
  type ChildTrack,
  type GreetingId,
  type KidId,
  type KidProgress,
  type Lesson,
  type SpacedRecord,
} from "@/content/types";

export const STORE_KEY = "morli-v5.7";
export const PREVIOUS_STORE_KEY = "morli-v5.1";
export const DAY_MS = 24 * 60 * 60 * 1000;
export const LETTER_MASTERY_TARGET = 3;

export const CHILD_AVATARS = [
  { emoji: "🪁", label: "Kite", color: "#ce82ff" },
  { emoji: "🥭", label: "Mango", color: "#ff9600" },
  { emoji: "🪷", label: "Lotus", color: "#ff4b8b" },
  { emoji: "🦚", label: "Peacock", color: "#00cd9c" },
  { emoji: "⭐", label: "Star", color: "#ffc800" },
  { emoji: "🚀", label: "Rocket", color: "#1cb0f6" },
  { emoji: "🐘", label: "Elephant", color: "#7c5cff" },
  { emoji: "🌻", label: "Sunflower", color: "#58cc02" },
] as const;

export type StoredState = {
  version: 51;
  activeChildId: string | null;
  children: ChildProfile[];
  account: AccountSession | null;
  greeting?: GreetingId;
};

export function trackForAge(age: number): ChildTrack {
  return age <= 7 ? "young" : "reader";
}

export function trackLabel(track: ChildTrack): { title: string; desc: string } {
  if (track === "young") {
    return {
      title: "Picture & Trace Track (Ages 4–7)",
      desc: "Picture-first cards, sound hints always visible, mouth tips & finger tracing",
    };
  }
  return {
    title: "Reader & Builder Track (Ages 8+)",
    desc: "Read script, blend matras, build sentences & fade transliteration",
  };
}

export function avatarColor(emoji: string): string {
  return CHILD_AVATARS.find((a) => a.emoji === emoji)?.color ?? "#58cc02";
}

export function emptyKidProgress(): KidProgress {
  return {
    completedLessons: {},
    masteredLevels: {},
    stars: 0,
    spaced: {},
    xp: 0,
    streakDays: 0,
    lastActiveDay: null,
    practicedLetters: {},
    completedStories: {},
    completedUnitGames: {},
    arcadeStats: {},
  };
}

export function emptyState(): StoredState {
  return {
    version: 51,
    activeChildId: null,
    children: [],
    account: null,
    greeting: "jsn",
  };
}

export function clearAllLocalData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORE_KEY);
    window.localStorage.removeItem(PREVIOUS_STORE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function hydrateKid(raw?: Partial<KidProgress>, keepLessonIds = true): KidProgress {
  const base = emptyKidProgress();
  if (!raw) return base;
  const stars = typeof raw.stars === "number" ? raw.stars : 0;
  const validLessonIds = new Set(ALL_LESSONS.map((l) => l.id));
  const completedLessons: Record<string, number> = {};
  if (keepLessonIds && raw.completedLessons && typeof raw.completedLessons === "object") {
    for (const [id, count] of Object.entries(raw.completedLessons)) {
      if (validLessonIds.has(id) && typeof count === "number") {
        completedLessons[id] = count;
      }
    }
  }
  const spaced: Record<string, SpacedRecord> = {};
  if (keepLessonIds && raw.spaced && typeof raw.spaced === "object") {
    for (const [id, rec] of Object.entries(raw.spaced)) {
      if (ITEM_BY_ID[id] && rec) {
        spaced[id] = rec;
      }
    }
  }
  return {
    ...base,
    completedLessons,
    masteredLevels: keepLessonIds && raw.masteredLevels ? raw.masteredLevels : {},
    stars,
    spaced,
    xp: typeof raw.xp === "number" ? raw.xp : stars * 10,
    streakDays: typeof raw.streakDays === "number" ? raw.streakDays : stars > 0 ? 1 : 0,
    lastActiveDay: typeof raw.lastActiveDay === "string" ? raw.lastActiveDay : null,
    practicedLetters:
      raw.practicedLetters && typeof raw.practicedLetters === "object"
        ? raw.practicedLetters
        : {},
    completedStories:
      keepLessonIds && raw.completedStories && typeof raw.completedStories === "object"
        ? raw.completedStories
        : {},
    completedUnitGames:
      keepLessonIds && raw.completedUnitGames && typeof raw.completedUnitGames === "object"
        ? raw.completedUnitGames
        : {},
    arcadeStats:
      raw.arcadeStats && typeof raw.arcadeStats === "object"
        ? raw.arcadeStats
        : {},
  };
}

export function hydrateChildProfile(raw: Partial<ChildProfile>, keepLessonIds = true): ChildProfile | null {
  if (!raw || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const age = typeof raw.age === "number" && Number.isFinite(raw.age) ? Math.max(3, Math.min(18, Math.round(raw.age))) : 6;
  const track: ChildTrack = raw.track === "young" || raw.track === "reader" ? raw.track : trackForAge(age);
  const avatar = typeof raw.avatar === "string" && raw.avatar.trim() ? raw.avatar : CHILD_AVATARS[0].emoji;
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id : makeChildId(raw.name);
  return {
    id,
    name: raw.name.trim().slice(0, 32),
    age,
    track,
    avatar,
    color: typeof raw.color === "string" && raw.color.startsWith("#") ? raw.color : avatarColor(avatar),
    progress: hydrateKid(raw.progress, keepLessonIds),
  };
}

export function makeChildId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 14) || "kid";
  const rand = Math.random().toString(36).slice(2, 8);
  return `${slug}-${rand}`;
}

export function createChildProfile(input: {
  id?: string;
  name: string;
  age: number;
  avatar?: string;
  track?: ChildTrack;
  progress?: KidProgress;
}): ChildProfile {
  const cleanAge = Math.max(3, Math.min(18, Math.round(input.age || 6)));
  const avatar = input.avatar || CHILD_AVATARS[0].emoji;
  const cleanName = input.name.trim().slice(0, 32) || "Learner";
  return {
    id: input.id || makeChildId(cleanName),
    name: cleanName,
    age: cleanAge,
    track: input.track ?? trackForAge(cleanAge),
    avatar,
    color: avatarColor(avatar),
    progress: input.progress ? hydrateKid(input.progress, true) : emptyKidProgress(),
  };
}

export function addChildProfile(
  state: StoredState,
  profile: ChildProfile,
  makeActive = true
): StoredState {
  const exists = state.children.some((c) => c.id === profile.id);
  const children = exists
    ? state.children.map((c) => (c.id === profile.id ? profile : c))
    : [...state.children, profile];
  return {
    ...state,
    children,
    activeChildId: makeActive ? profile.id : state.activeChildId,
  };
}

export function updateChildProfile(
  state: StoredState,
  childId: string,
  patch: Partial<Pick<ChildProfile, "name" | "age" | "track" | "avatar" | "color" | "progress">>
): StoredState {
  return {
    ...state,
    children: state.children.map((c) => {
      if (c.id !== childId) return c;
      const nextAge = patch.age !== undefined ? Math.max(3, Math.min(18, Math.round(patch.age))) : c.age;
      const nextAvatar = patch.avatar ?? c.avatar;
      return {
        ...c,
        ...patch,
        name: patch.name !== undefined ? patch.name.trim().slice(0, 32) || c.name : c.name,
        age: nextAge,
        avatar: nextAvatar,
        color: patch.color ?? (patch.avatar ? avatarColor(nextAvatar) : c.color),
      };
    }),
  };
}

export function removeChildProfile(state: StoredState, childId: string): StoredState {
  const children = state.children.filter((c) => c.id !== childId);
  const activeChildId =
    state.activeChildId === childId ? (children[0]?.id ?? null) : state.activeChildId;
  return {
    ...state,
    children,
    activeChildId,
  };
}

export function getActiveChild(state: StoredState): ChildProfile | null {
  if (!state.activeChildId) return null;
  return state.children.find((c) => c.id === state.activeChildId) ?? null;
}

export function mergeKidProgress(a: KidProgress, b: KidProgress): KidProgress {
  const completedLessons: Record<string, number> = { ...a.completedLessons };
  for (const [k, v] of Object.entries(b.completedLessons)) {
    completedLessons[k] = Math.max(completedLessons[k] ?? 0, v);
  }
  const masteredLevels: Record<number, boolean> = { ...a.masteredLevels };
  for (const [k, v] of Object.entries(b.masteredLevels)) {
    if (v) masteredLevels[Number(k)] = true;
  }
  const practicedLetters: Record<string, number> = { ...a.practicedLetters };
  for (const [k, v] of Object.entries(b.practicedLetters)) {
    practicedLetters[k] = Math.max(practicedLetters[k] ?? 0, v);
  }
  const completedStories: Record<string, number> = { ...a.completedStories };
  for (const [k, v] of Object.entries(b.completedStories)) {
    completedStories[k] = Math.max(completedStories[k] ?? 0, v);
  }
  const completedUnitGames: Record<number, number> = { ...a.completedUnitGames };
  for (const [k, v] of Object.entries(b.completedUnitGames)) {
    completedUnitGames[Number(k)] = Math.max(completedUnitGames[Number(k)] ?? 0, v);
  }
  const spaced: Record<string, SpacedRecord> = { ...a.spaced };
  for (const [k, v] of Object.entries(b.spaced)) {
    const prev = spaced[k];
    if (!prev || v.lastReviewedAt >= prev.lastReviewedAt) {
      spaced[k] = v;
    }
  }
  const lastActiveDay =
    a.lastActiveDay && b.lastActiveDay
      ? a.lastActiveDay >= b.lastActiveDay
        ? a.lastActiveDay
        : b.lastActiveDay
      : a.lastActiveDay ?? b.lastActiveDay;
  const arcadeStats: Record<string, ArcadeGameStats> = { ...(a.arcadeStats ?? {}) };
  for (const [k, v] of Object.entries(b.arcadeStats ?? {})) {
    const prev = arcadeStats[k];
    if (!prev) {
      arcadeStats[k] = v;
    } else {
      arcadeStats[k] = {
        bestScore: Math.max(prev.bestScore, v.bestScore),
        bestStars: Math.max(prev.bestStars, v.bestStars),
        plays: Math.max(prev.plays, v.plays),
      };
    }
  }
  return {
    completedLessons,
    masteredLevels,
    stars: Math.max(a.stars, b.stars),
    spaced,
    xp: Math.max(a.xp, b.xp),
    streakDays: Math.max(a.streakDays, b.streakDays),
    lastActiveDay,
    practicedLetters,
    completedStories,
    completedUnitGames,
    arcadeStats,
  };
}

export function mergeChildLists(local: ChildProfile[], remote: ChildProfile[]): ChildProfile[] {
  const map = new Map<string, ChildProfile>();
  for (const c of remote) {
    map.set(c.id, hydrateChildProfile(c, true) ?? c);
  }
  for (const c of local) {
    const existing = map.get(c.id);
    if (!existing) {
      map.set(c.id, hydrateChildProfile(c, true) ?? c);
    } else {
      map.set(c.id, {
        ...existing,
        ...c,
        progress: mergeKidProgress(existing.progress, c.progress),
      });
    }
  }
  return Array.from(map.values());
}

function hydrateStored(raw: Partial<StoredState> | null): StoredState | null {
  if (!raw || !Array.isArray(raw.children)) return null;
  const children = raw.children
    .map((c) => hydrateChildProfile(c, true))
    .filter((c): c is ChildProfile => c !== null);
  const activeChildId =
    typeof raw.activeChildId === "string" && children.some((c) => c.id === raw.activeChildId)
      ? raw.activeChildId
      : null;
  const account =
    raw.account &&
    typeof raw.account.email === "string" &&
    typeof raw.account.token === "string"
      ? {
          email: raw.account.email,
          token: raw.account.token,
          lastSyncedAt:
            typeof raw.account.lastSyncedAt === "number" ? raw.account.lastSyncedAt : null,
        }
      : null;
  return { version: 51, activeChildId, children, account };
}

/**
 * Universal storage (v5.7):
 * - Reads the v5.7 key first.
 * - Otherwise carries forward profiles a family created themselves on v5.1.
 * - Never auto-creates built-in children, and never imports the old v5/v4 two-kid saves,
 *   so a fresh visit (and any phone that only had the old built-in profiles) lands on the
 *   universal Welcome to Morli screen.
 */
export function loadState(): StoredState {
  if (typeof window === "undefined") return emptyState();
  try {
    const current = hydrateStored(
      JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "null") as Partial<StoredState> | null
    );
    if (current) return current;

    const previous = hydrateStored(
      JSON.parse(window.localStorage.getItem(PREVIOUS_STORE_KEY) ?? "null") as Partial<StoredState> | null
    );
    if (previous) {
      // Legacy built-in profile ids shipped before v5.7 (spelled via char codes so no personal names live in source).
      const builtIn = new Set([
        String.fromCharCode(97, 97, 114, 97, 118),
        String.fromCharCode(101, 115, 104, 97, 97, 110),
      ]);
      const kept = previous.children.filter((c) => !builtIn.has(c.id.toLowerCase()));
      if (kept.length === 0) return emptyState();
      const next: StoredState = {
        ...previous,
        children: kept,
        activeChildId: kept.some((c) => c.id === previous.activeChildId) ? previous.activeChildId : null,
      };
      saveState(next);
      return next;
    }
    return emptyState();
  } catch {
    return emptyState();
  }
}

export function saveState(state: StoredState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing mode: keep in memory for this visit.
  }
}

function dayKey(now: number): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function bumpStreak(progress: KidProgress, now = Date.now()): { streakDays: number; lastActiveDay: string } {
  const today = dayKey(now);
  if (progress.lastActiveDay === today) {
    return { streakDays: Math.max(1, progress.streakDays), lastActiveDay: today };
  }
  const yesterday = dayKey(now - DAY_MS);
  if (progress.lastActiveDay === yesterday) {
    return { streakDays: Math.max(1, progress.streakDays) + 1, lastActiveDay: today };
  }
  return { streakDays: 1, lastActiveDay: today };
}

/** Advances an item through the 1-day -> 3-day -> 7-day spaced repetition schedule. */
export function recordSpacedReview(
  spaced: Record<string, SpacedRecord>,
  itemId: string,
  correct: boolean,
  now = Date.now()
): Record<string, SpacedRecord> {
  const prev = spaced[itemId];
  let nextInterval: 1 | 3 | 7 = 1;
  let nextStreak = 1;

  if (!correct) {
    nextInterval = 1;
    nextStreak = 0;
  } else if (!prev) {
    nextInterval = 1;
    nextStreak = 1;
  } else if (prev.intervalDays === 1) {
    nextInterval = 3;
    nextStreak = prev.streak + 1;
  } else {
    nextInterval = 7;
    nextStreak = prev.streak + 1;
  }

  return {
    ...spaced,
    [itemId]: {
      itemId,
      intervalDays: nextInterval,
      nextDueAt: now + nextInterval * DAY_MS,
      streak: nextStreak,
      lastReviewedAt: now,
    },
  };
}

/** Marks a lesson complete, awards stars + XP, updates streak, unlocks level mastery on checks, and schedules taught items. */
export function completeLesson(
  progress: KidProgress,
  lesson: Lesson,
  earnedStars = 3,
  now = Date.now()
): KidProgress {
  const prevCount = progress.completedLessons[lesson.id] ?? 0;
  let spaced = { ...progress.spaced };
  for (const item of lesson.items) {
    if (!spaced[item.id]) {
      spaced = recordSpacedReview(spaced, item.id, true, now);
    }
  }
  const masteredLevels = { ...progress.masteredLevels };
  if (lesson.isCheck) {
    masteredLevels[lesson.levelId] = true;
  }
  const streak = bumpStreak(progress, now);
  return {
    ...progress,
    completedLessons: { ...progress.completedLessons, [lesson.id]: prevCount + 1 },
    masteredLevels,
    stars: progress.stars + earnedStars,
    xp: progress.xp + (lesson.isCheck ? 30 : 20),
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    spaced,
  };
}

/** Records one traced/practiced letter in the Letters tab, awards +5 XP, and updates streak. */
export function recordLetterPractice(
  progress: KidProgress,
  letterGu: string,
  now = Date.now()
): KidProgress {
  const prev = progress.practicedLetters[letterGu] ?? 0;
  const streak = bumpStreak(progress, now);
  return {
    ...progress,
    xp: progress.xp + 5,
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    practicedLetters: {
      ...progress.practicedLetters,
      [letterGu]: prev + 1,
    },
  };
}

/** Marks an interactive tap-the-word story complete (+25 XP, +3 stars, streak update). */
export function completeStory(
  progress: KidProgress,
  storyId: string,
  now = Date.now()
): KidProgress {
  const streak = bumpStreak(progress, now);
  return {
    ...progress,
    stars: progress.stars + 3,
    xp: progress.xp + 25,
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    completedStories: {
      ...(progress.completedStories ?? {}),
      [storyId]: ((progress.completedStories ?? {})[storyId] ?? 0) + 1,
    },
  };
}

/** Records a completed Games Arcade run, updates best score/stars, awards +10..+20 XP, and bumps streak. */
export function recordArcadeGame(
  progress: KidProgress,
  gameId: ArcadeGameId,
  score: number,
  earnedStars: number,
  now = Date.now()
): KidProgress {
  const streak = bumpStreak(progress, now);
  const clampedStars = Math.max(1, Math.min(3, Math.round(earnedStars)));
  const xpGain = clampedStars === 3 ? 20 : clampedStars === 2 ? 15 : 10;
  const prev = (progress.arcadeStats ?? {})[gameId];
  return {
    ...progress,
    stars: progress.stars + clampedStars,
    xp: progress.xp + xpGain,
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    arcadeStats: {
      ...(progress.arcadeStats ?? {}),
      [gameId]: {
        bestScore: Math.max(prev?.bestScore ?? 0, score),
        bestStars: Math.max(prev?.bestStars ?? 0, clampedStars),
        plays: (prev?.plays ?? 0) + 1,
      },
    },
  };
}

/** Marks an end-of-unit mini-game complete (+30 XP, +3 stars, streak update). */
export function completeUnitGame(
  progress: KidProgress,
  levelId: number,
  now = Date.now()
): KidProgress {
  const streak = bumpStreak(progress, now);
  return {
    ...progress,
    stars: progress.stars + 3,
    xp: progress.xp + 30,
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    completedUnitGames: {
      ...(progress.completedUnitGames ?? {}),
      [levelId]: ((progress.completedUnitGames ?? {})[levelId] ?? 0) + 1,
    },
  };
}

/** Next sequential letter index for Duolingo-style auto-advance (wraps to 0 at the end). */
export function getNextLetterIndex(currentIndex: number, total = LETTERS.length): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

/** Returns the index of the first letter not yet practiced (or least practiced). */
export function getNextRecommendedLetterIndex(progress: KidProgress): number {
  const unpracticed = LETTERS.findIndex((l) => (progress.practicedLetters[l.gu] ?? 0) === 0);
  if (unpracticed >= 0) return unpracticed;
  const underMastered = LETTERS.findIndex(
    (l) => (progress.practicedLetters[l.gu] ?? 0) < LETTER_MASTERY_TARGET
  );
  return underMastered >= 0 ? underMastered : 0;
}

/** Returns the next lesson right after lessonId (or null if it's the final lesson). */
export function getNextLessonAfter(lessonId: string): Lesson | null {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (idx < 0 || idx >= ALL_LESSONS.length - 1) return null;
  return ALL_LESSONS[idx + 1];
}

/** Returns item IDs currently due for spaced repetition review. */
export function getDueReviewIds(progress: KidProgress, now = Date.now()): string[] {
  return Object.values(progress.spaced)
    .filter((rec) => rec.nextDueAt <= now && Boolean(ITEM_BY_ID[rec.itemId]))
    .sort((a, b) => a.nextDueAt - b.nextDueAt)
    .map((rec) => rec.itemId);
}

/** Returns all learned item IDs (for manual practice even when none are due yet). */
export function getTrackedReviewIds(progress: KidProgress): string[] {
  return Object.values(progress.spaced)
    .filter((rec) => Boolean(ITEM_BY_ID[rec.itemId]))
    .sort((a, b) => a.lastReviewedAt - b.lastReviewedAt)
    .map((rec) => rec.itemId);
}

export type LatinMode = "visible" | "peek" | "hidden";

/**
 * Young track (Ages 4-7): transliteration always visible alongside Gujarati & pictures.
 * Reader track (Ages 8+): visible on first Meet -> tap-to-reveal ("peek") on Practice or repeat -> hidden after Unit Check mastered.
 */
export function getLatinMode(
  kidId: KidId,
  progress: KidProgress,
  lesson: Lesson,
  isPracticeStep: boolean
): LatinMode {
  if (isYoungTrack(kidId)) return "visible";
  if (progress.masteredLevels[lesson.levelId]) return "hidden";
  const doneCount = progress.completedLessons[lesson.id] ?? 0;
  if (doneCount >= 1) return "peek";
  return isPracticeStep ? "peek" : "visible";
}

export function levelCompletion(progress: KidProgress, levelId: number): { done: number; total: number } {
  const level = LEVELS.find((l) => l.id === levelId);
  if (!level) return { done: 0, total: 0 };
  const done = level.lessons.filter((l) => (progress.completedLessons[l.id] ?? 0) > 0).length;
  return { done, total: level.lessons.length };
}

export function nextRecommendedLesson(progress: KidProgress): Lesson {
  return ALL_LESSONS.find((l) => (progress.completedLessons[l.id] ?? 0) === 0) ?? ALL_LESSONS[0];
}
