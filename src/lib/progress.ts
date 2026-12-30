import { hydrateRecap, logRecapActivity, logRecapLesson, mergeRecapHistory } from "@/lib/recap-history";
import { recapIdsForText, recapIdsForTracing } from "@/lib/weekly-recap";
import { ALL_LESSONS, ITEM_BY_ID, LETTERS, LEVELS } from "@/content/morli";
import { DEFAULT_EQUIPPED_SHOP, SHOP_ITEM_BY_ID } from "@/content/shop";
import { localDateKey } from "@/content/missions";
import { STICKERS, STICKER_BY_ID } from "@/content/stickers";
import {
  awardCertificates,
  cleanCertificates,
  cleanSeen,
  mergeCertificates,
} from "@/lib/certificates";
import { hydrateQuests, mergeQuests } from "@/lib/quests";
import { cleanSpotlightDays, SPOTLIGHT_GEMS, type MiniGameId } from "@/content/mini-games";
import { gameOfTheDay } from "@/lib/mini-games";
import { hydrateMilestones, mergeMilestones } from "@/lib/milestones";
import { hydrateStoryBeats, mergeStoryBeats } from "@/lib/companion";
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
    tracedPractice: {},
    completedStories: {},
    completedUnitGames: {},
    arcadeStats: {},
    restDayUsedWeek: null,
    restDaySavedAt: null,
    bonusGems: 0,
    gemsSpent: 0,
    unlockedShopIds: [
      DEFAULT_EQUIPPED_SHOP.feather,
      DEFAULT_EQUIPPED_SHOP.flower,
      DEFAULT_EQUIPPED_SHOP.kite,
    ],
    equippedShop: { ...DEFAULT_EQUIPPED_SHOP },
    completedMissionDays: {},
    completedFestivals: {},
    stickers: [],
    stickerDays: {},
    questToday: null,
    featherDays: [],
    feathersSeen: 0,
    milestonesSeen: [],
    weekStarsSeen: [],
    storyBeatsSeen: [],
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
    restDayUsedWeek: typeof raw.restDayUsedWeek === "string" ? raw.restDayUsedWeek : null,
    restDaySavedAt: typeof raw.restDaySavedAt === "string" ? raw.restDaySavedAt : null,
    bonusGems: typeof raw.bonusGems === "number" && Number.isFinite(raw.bonusGems) ? Math.max(0, raw.bonusGems) : 0,
    gemsSpent: typeof raw.gemsSpent === "number" && Number.isFinite(raw.gemsSpent) ? Math.max(0, raw.gemsSpent) : 0,
    unlockedShopIds: Array.isArray(raw.unlockedShopIds)
      ? Array.from(new Set([
          DEFAULT_EQUIPPED_SHOP.feather,
          DEFAULT_EQUIPPED_SHOP.flower,
          DEFAULT_EQUIPPED_SHOP.kite,
          ...raw.unlockedShopIds.filter((id): id is string => typeof id === "string" && Boolean(SHOP_ITEM_BY_ID[id])),
        ]))
      : [
          DEFAULT_EQUIPPED_SHOP.feather,
          DEFAULT_EQUIPPED_SHOP.flower,
          DEFAULT_EQUIPPED_SHOP.kite,
        ],
    equippedShop: {
      feather:
        raw.equippedShop?.feather && SHOP_ITEM_BY_ID[raw.equippedShop.feather]?.category === "feather"
          ? raw.equippedShop.feather
          : DEFAULT_EQUIPPED_SHOP.feather,
      flower:
        raw.equippedShop?.flower && SHOP_ITEM_BY_ID[raw.equippedShop.flower]?.category === "flower"
          ? raw.equippedShop.flower
          : DEFAULT_EQUIPPED_SHOP.flower,
      kite:
        raw.equippedShop?.kite && SHOP_ITEM_BY_ID[raw.equippedShop.kite]?.category === "kite"
          ? raw.equippedShop.kite
          : DEFAULT_EQUIPPED_SHOP.kite,
    },
    completedMissionDays:
      raw.completedMissionDays && typeof raw.completedMissionDays === "object"
        ? raw.completedMissionDays
        : {},
    completedFestivals:
      raw.completedFestivals && typeof raw.completedFestivals === "object"
        ? raw.completedFestivals
        : {},
    stickers: Array.isArray(raw.stickers)
      ? Array.from(new Set(raw.stickers.filter((id): id is string => typeof id === "string" && Boolean(STICKER_BY_ID[id]))))
      : [],
    stickerDays:
      raw.stickerDays && typeof raw.stickerDays === "object"
        ? Object.fromEntries(
            Object.entries(raw.stickerDays).filter(
              ([day, id]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && typeof id === "string" && (id === ALBUM_COMPLETE || Boolean(STICKER_BY_ID[id]))
            )
          )
        : {},
    ...certificateFields(raw),
    ...hydrateQuests(raw),
    ...milestoneFields(raw),
    storyBeatsSeen: hydrateStoryBeats(raw, completedLessons),
    spotlightDays: cleanSpotlightDays(raw.spotlightDays),
    ...hydrateRecap(raw),
    tracedPractice:
      raw.tracedPractice && typeof raw.tracedPractice === "object"
        ? Object.fromEntries(
            Object.entries(raw.tracedPractice).filter(([k, v]) => typeof k === "string" && typeof v === "number" && Number.isFinite(v) && v > 0)
          )
        : {},
  };
}

/** v6.9: milestone fields, computed from the same cleaned stickers and sticker days as above. */
function milestoneFields(raw: Partial<KidProgress>): Pick<KidProgress, "milestonesSeen" | "weekStarsSeen"> {
  const stickers = Array.isArray(raw.stickers)
    ? raw.stickers.filter((id): id is string => typeof id === "string" && Boolean(STICKER_BY_ID[id]))
    : [];
  const stickerDays =
    raw.stickerDays && typeof raw.stickerDays === "object"
      ? (Object.fromEntries(
          Object.entries(raw.stickerDays).filter(
            ([day, id]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && typeof id === "string" && (id === ALBUM_COMPLETE || Boolean(STICKER_BY_ID[id]))
          )
        ) as Record<string, string>)
      : {};
  return hydrateMilestones(raw, stickers, stickerDays);
}

/** v6.6: keeps saved certificates; profiles saved before v6.6 get certificates for milestones already reached. */
function certificateFields(raw: Partial<KidProgress>): Pick<KidProgress, "certificates" | "certificatesSeen" | "bestStreakDays"> {
  const certificates = cleanCertificates(raw.certificates);
  const certificatesSeen = cleanSeen(raw.certificatesSeen);
  const bestStreakDays =
    typeof raw.bestStreakDays === "number" && Number.isFinite(raw.bestStreakDays) ? Math.max(0, raw.bestStreakDays) : undefined;
  if (certificates) {
    return { certificates, certificatesSeen: certificatesSeen ?? Object.keys(certificates), bestStreakDays };
  }
  // Old profile (saved before v6.6): award retroactively, already marked seen so no surprise pop-ups on load.
  const seeded = awardCertificates(
    {
      ...emptyKidProgress(),
      completedLessons: raw.completedLessons && typeof raw.completedLessons === "object" ? raw.completedLessons : {},
      streakDays: typeof raw.streakDays === "number" ? raw.streakDays : 0,
      stickers: Array.isArray(raw.stickers) ? raw.stickers.filter((id): id is string => typeof id === "string") : [],
      bestStreakDays,
    },
    { seen: true }
  );
  return {
    certificates: seeded.certificates ?? {},
    certificatesSeen: seeded.certificatesSeen ?? [],
    bestStreakDays: seeded.bestStreakDays,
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
  patch: Partial<Pick<ChildProfile, "name" | "gujaratiName" | "age" | "track" | "avatar" | "color" | "progress">>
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
  const unlockedShopIds = Array.from(
    new Set([
      DEFAULT_EQUIPPED_SHOP.feather,
      DEFAULT_EQUIPPED_SHOP.flower,
      DEFAULT_EQUIPPED_SHOP.kite,
      ...(a.unlockedShopIds ?? []),
      ...(b.unlockedShopIds ?? []),
    ])
  );
  const completedMissionDays: Record<string, string> = {
    ...(a.completedMissionDays ?? {}),
    ...(b.completedMissionDays ?? {}),
  };
  const completedFestivals: Record<string, number> = { ...(a.completedFestivals ?? {}) };
  for (const [k, v] of Object.entries(b.completedFestivals ?? {})) {
    completedFestivals[k] = Math.max(completedFestivals[k] ?? 0, v);
  }
  const restDayUsedWeek =
    a.restDayUsedWeek && b.restDayUsedWeek
      ? a.restDayUsedWeek >= b.restDayUsedWeek
        ? a.restDayUsedWeek
        : b.restDayUsedWeek
      : a.restDayUsedWeek ?? b.restDayUsedWeek ?? null;
  const restDaySavedAt =
    a.restDaySavedAt && b.restDaySavedAt
      ? a.restDaySavedAt >= b.restDaySavedAt
        ? a.restDaySavedAt
        : b.restDaySavedAt
      : a.restDaySavedAt ?? b.restDaySavedAt ?? null;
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
    restDayUsedWeek,
    restDaySavedAt,
    bonusGems: Math.max(a.bonusGems ?? 0, b.bonusGems ?? 0),
    gemsSpent: Math.max(a.gemsSpent ?? 0, b.gemsSpent ?? 0),
    unlockedShopIds,
    equippedShop: b.equippedShop ?? a.equippedShop ?? { ...DEFAULT_EQUIPPED_SHOP },
    completedMissionDays,
    completedFestivals,
    stickers: mergeStickers(a, b),
    stickerDays: { ...(a.stickerDays ?? {}), ...(b.stickerDays ?? {}) },
    ...mergeQuests(a, b),
    ...mergeMilestones(a, b),
    storyBeatsSeen: mergeStoryBeats(a, b),
    spotlightDays: { ...cleanSpotlightDays(a.spotlightDays), ...cleanSpotlightDays(b.spotlightDays) },
    ...mergeRecapHistory(a, b),
    tracedPractice: (() => {
      const out: Record<string, number> = { ...(a.tracedPractice ?? {}) };
      for (const [k, v] of Object.entries(b.tracedPractice ?? {})) out[k] = Math.max(out[k] ?? 0, v);
      return out;
    })(),
    certificates: mergeCertificates(a.certificates, b.certificates),
    certificatesSeen: Array.from(new Set([...(a.certificatesSeen ?? []), ...(b.certificatesSeen ?? [])])),
    bestStreakDays: Math.max(a.bestStreakDays ?? 0, b.bestStreakDays ?? 0, a.streakDays ?? 0, b.streakDays ?? 0),
  };
}

function mergeStickers(a: KidProgress, b: KidProgress): string[] {
  const out: string[] = [];
  for (const id of [...(a.stickers ?? []), ...(b.stickers ?? [])]) {
    if (STICKER_BY_ID[id] && !out.includes(id)) out.push(id);
  }
  return out;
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

/** Returns local Monday YYYY-MM-DD key representing the current week for weekly free rest days (#18). */
export function weekKey(now = Date.now()): string {
  const d = new Date(now);
  const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);
  return dayKey(monday.getTime());
}

export type StreakUpdate = {
  streakDays: number;
  lastActiveDay: string;
  restDayUsedWeek: string | null;
  restDaySavedAt: string | null;
  usedRestDay: boolean;
};

/** Forgiving streak updater (#18): allows 1 automatic free rest day per week if a child misses 1 day. */
export function bumpStreak(progress: KidProgress, now = Date.now()): StreakUpdate {
  const today = dayKey(now);
  const currentWeek = weekKey(now);
  const prevUsedWeek = progress.restDayUsedWeek ?? null;
  const prevSavedAt = progress.restDaySavedAt ?? null;

  if (progress.lastActiveDay === today) {
    return {
      streakDays: Math.max(1, progress.streakDays),
      lastActiveDay: today,
      restDayUsedWeek: prevUsedWeek,
      restDaySavedAt: prevSavedAt,
      usedRestDay: false,
    };
  }
  const yesterday = dayKey(now - DAY_MS);
  if (progress.lastActiveDay === yesterday) {
    return {
      streakDays: Math.max(1, progress.streakDays) + 1,
      lastActiveDay: today,
      restDayUsedWeek: prevUsedWeek,
      restDaySavedAt: prevSavedAt,
      usedRestDay: false,
    };
  }
  const twoDaysAgo = dayKey(now - 2 * DAY_MS);
  if (progress.lastActiveDay === twoDaysAgo && progress.streakDays > 0 && prevUsedWeek !== currentWeek) {
    return {
      streakDays: Math.max(1, progress.streakDays) + 1,
      lastActiveDay: today,
      restDayUsedWeek: currentWeek,
      restDaySavedAt: today,
      usedRestDay: true,
    };
  }
  return {
    streakDays: 1,
    lastActiveDay: today,
    restDayUsedWeek: prevUsedWeek,
    restDaySavedAt: prevSavedAt,
    usedRestDay: false,
  };
}

/** Returns user-friendly forgiving-streak status for badges & tooltips (#18). */
export function getStreakStatus(
  progress: KidProgress,
  now = Date.now()
): { hasFreeRestDay: boolean; savedToday: boolean; label: string } {
  const today = dayKey(now);
  const currentWeek = weekKey(now);
  const hasFreeRestDay = (progress.restDayUsedWeek ?? null) !== currentWeek;
  const savedToday = progress.restDaySavedAt === today;
  if (savedToday) {
    return { hasFreeRestDay, savedToday, label: "Rest day saved your streak!" };
  }
  if (hasFreeRestDay) {
    return { hasFreeRestDay, savedToday, label: "1 free rest day left this week" };
  }
  return { hasFreeRestDay, savedToday, label: "Free rest day used this week" };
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
function base_completeLesson(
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
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
    spaced,
  };
}

/** Records one traced/practiced letter in the Letters tab, awards +5 XP, and updates streak. */
function base_recordLetterPractice(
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
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
    practicedLetters: {
      ...progress.practicedLetters,
      [letterGu]: prev + 1,
    },
  };
}

/** Marks an interactive tap-the-word story complete (+25 XP, +3 stars, streak update). */
function base_completeStory(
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
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
    completedStories: {
      ...(progress.completedStories ?? {}),
      [storyId]: ((progress.completedStories ?? {})[storyId] ?? 0) + 1,
    },
  };
}

/** Records a completed Games Arcade run, updates best score/stars, awards +10..+20 XP, and bumps streak. */
function base_recordArcadeGame(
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
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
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
function base_completeUnitGame(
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
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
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


/** Returns spendable gems = total XP + bonusGems - gemsSpent (#15). */
export function getAvailableGems(progress: KidProgress): number {
  return Math.max(0, (progress.xp ?? 0) + (progress.bonusGems ?? 0) - (progress.gemsSpent ?? 0));
}

export function getUnlockedShopIds(progress: KidProgress): string[] {
  return Array.from(
    new Set([
      DEFAULT_EQUIPPED_SHOP.feather,
      DEFAULT_EQUIPPED_SHOP.flower,
      DEFAULT_EQUIPPED_SHOP.kite,
      ...(progress.unlockedShopIds ?? []),
    ])
  );
}

export function getEquippedShop(progress: KidProgress): {
  feather: string;
  flower: string;
  kite: string;
} {
  return {
    feather: progress.equippedShop?.feather ?? DEFAULT_EQUIPPED_SHOP.feather,
    flower: progress.equippedShop?.flower ?? DEFAULT_EQUIPPED_SHOP.flower,
    kite: progress.equippedShop?.kite ?? DEFAULT_EQUIPPED_SHOP.kite,
  };
}

/** Purchases and equips a Morli Gem Shop item if affordable and not already owned (#15). */
export function buyShopItem(progress: KidProgress, itemId: string): KidProgress {
  const item = SHOP_ITEM_BY_ID[itemId];
  if (!item) return progress;
  const unlocked = getUnlockedShopIds(progress);
  if (unlocked.includes(itemId)) {
    return equipShopItem(progress, itemId);
  }
  if (getAvailableGems(progress) < item.cost) return progress;
  const equipped = getEquippedShop(progress);
  return {
    ...progress,
    gemsSpent: (progress.gemsSpent ?? 0) + item.cost,
    unlockedShopIds: [...unlocked, itemId],
    equippedShop: {
      ...equipped,
      [item.category]: item.id,
    },
  };
}

/** Equips an already-unlocked Morli Gem Shop item (#15). */
export function equipShopItem(progress: KidProgress, itemId: string): KidProgress {
  const item = SHOP_ITEM_BY_ID[itemId];
  if (!item) return progress;
  const unlocked = getUnlockedShopIds(progress);
  if (!unlocked.includes(itemId)) return progress;
  const equipped = getEquippedShop(progress);
  return {
    ...progress,
    equippedShop: {
      ...equipped,
      [item.category]: item.id,
    },
  };
}

/** Checks if today's Daily Family Mission has already been confirmed (#16). */
export function isMissionCompletedToday(progress: KidProgress, now = Date.now()): boolean {
  const today = localDateKey(now);
  return Boolean(progress.completedMissionDays?.[today]);
}

/** Marks today's Daily Family Mission complete (once per day) and awards bonus gems (#16). */
function base_completeDailyMission(
  progress: KidProgress,
  missionId: string,
  rewardGems = 15,
  now = Date.now()
): KidProgress {
  const today = localDateKey(now);
  if (progress.completedMissionDays?.[today]) return progress;
  const streak = bumpStreak(progress, now);
  return {
    ...progress,
    bonusGems: (progress.bonusGems ?? 0) + rewardGems,
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
    completedMissionDays: {
      ...(progress.completedMissionDays ?? {}),
      [today]: missionId,
    },
  };
}

/** Marks a Festival Event complete, awards bonus gems, and bumps streak (#17). */
function base_completeFestival(
  progress: KidProgress,
  festivalId: string,
  rewardGems = 20,
  now = Date.now()
): KidProgress {
  const streak = bumpStreak(progress, now);
  return {
    ...progress,
    stars: progress.stars + 3,
    bonusGems: (progress.bonusGems ?? 0) + rewardGems,
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
    completedFestivals: {
      ...(progress.completedFestivals ?? {}),
      [festivalId]: ((progress.completedFestivals ?? {})[festivalId] ?? 0) + 1,
    },
  };
}

// ===== v6.5 Sticker Album & daily goal =====

export const ALBUM_COMPLETE = "album-complete";

/** Sticker ids the child owns, ignoring unknown ids from newer versions. */
export function getOwnedStickers(progress: KidProgress): string[] {
  return (progress.stickers ?? []).filter((id) => Boolean(STICKER_BY_ID[id]));
}

/** The next sticker in album order, or null when the album is full. */
export function getNextSticker(progress: KidProgress) {
  const owned = new Set(getOwnedStickers(progress));
  return STICKERS.find((s) => !owned.has(s.id)) ?? null;
}

/** True when today's daily goal (finish one learning activity) is done. */
export function isDailyGoalDone(progress: KidProgress, now = Date.now()): boolean {
  return Boolean(progress.stickerDays?.[localDateKey(now)]);
}

/** Sticker earned today, or null (none yet, or the album was already full). */
export function getStickerEarnedToday(progress: KidProgress, now = Date.now()) {
  const id = progress.stickerDays?.[localDateKey(now)];
  return id && id !== ALBUM_COMPLETE ? STICKER_BY_ID[id] ?? null : null;
}

/**
 * Marks today's daily goal done and awards the next album sticker, once per local day.
 * Called when the child finishes a lesson, story, unit game, arcade game, festival, letter practice,
 * or finishes a letter practice. Deterministic: always the next sticker in album order.
 */
export function recordDailyLearning(progress: KidProgress, now = Date.now()): KidProgress {
  const today = localDateKey(now);
  if (progress.stickerDays?.[today]) return progress;
  const next = getNextSticker(progress);
  return {
    ...progress,
    stickers: next ? [...getOwnedStickers(progress), next.id] : getOwnedStickers(progress),
    stickerDays: { ...(progress.stickerDays ?? {}), [today]: next ? next.id : ALBUM_COMPLETE },
  };
}

/** v7.2: Record a completed free-practice trace (optional star/checkmark, non-blocking). */
function base_recordTracedPractice(p: KidProgress, itemId: string): KidProgress {
  const prev = p.tracedPractice ?? {};
  return {
    ...p,
    tracedPractice: { ...prev, [itemId]: (prev[itemId] ?? 0) + 1 },
  };
}

/** v7.4: finish a new mini-game. The first game of the day completed on that day gives fixed bonus gems. */
function base_recordMiniGame(
  progress: KidProgress,
  gameId: MiniGameId,
  stars: number,
  now = Date.now()
): KidProgress {
  const streak = bumpStreak(progress, now);
  const clamped = Math.max(1, Math.min(3, Math.round(stars)));
  const today = localDateKey(now);
  const days = cleanSpotlightDays(progress.spotlightDays);
  const earnsSpotlight = !days[today] && gameOfTheDay(now).id === gameId;
  if (earnsSpotlight) days[today] = gameId;
  const key = "mini-" + gameId;
  const prev = (progress.arcadeStats ?? {})[key];
  const score = clamped * 50;
  return {
    ...progress,
    stars: progress.stars + clamped,
    xp: progress.xp + (clamped === 3 ? 20 : clamped === 2 ? 15 : 10),
    streakDays: streak.streakDays,
    lastActiveDay: streak.lastActiveDay,
    restDayUsedWeek: streak.restDayUsedWeek,
    restDaySavedAt: streak.restDaySavedAt,
    bonusGems: (progress.bonusGems ?? 0) + (earnsSpotlight ? SPOTLIGHT_GEMS : 0),
    spotlightDays: days,
    arcadeStats: {
      ...(progress.arcadeStats ?? {}),
      [key]: {
        bestScore: Math.max(prev?.bestScore ?? 0, score),
        bestStars: Math.max(prev?.bestStars ?? 0, clamped),
        plays: (prev?.plays ?? 0) + 1,
      },
    },
  };
}

// v7.5: each finished activity is also saved with its date for the parent weekly recap.
export function completeLesson(progress: KidProgress, lesson: Lesson, earnedStars = 3, now = Date.now()): KidProgress {
  return logRecapLesson(progress, base_completeLesson(progress, lesson, earnedStars, now), lesson, now);
}

export function recordLetterPractice(progress: KidProgress, letterGu: string, now = Date.now()): KidProgress {
  return logRecapActivity(base_recordLetterPractice(progress, letterGu, now), now, recapIdsForText(letterGu));
}

export function completeStory(progress: KidProgress, storyId: string, now = Date.now()): KidProgress {
  return logRecapActivity(base_completeStory(progress, storyId, now), now);
}

export function recordArcadeGame(progress: KidProgress, gameId: ArcadeGameId, score: number, earnedStars: number, now = Date.now()): KidProgress {
  return logRecapActivity(base_recordArcadeGame(progress, gameId, score, earnedStars, now), now);
}

export function completeUnitGame(progress: KidProgress, levelId: number, now = Date.now()): KidProgress {
  return logRecapActivity(base_completeUnitGame(progress, levelId, now), now);
}

export function completeDailyMission(progress: KidProgress, missionId: string, rewardGems = 15, now = Date.now()): KidProgress {
  const next = base_completeDailyMission(progress, missionId, rewardGems, now);
  return next === progress ? next : logRecapActivity(next, now);
}

export function completeFestival(progress: KidProgress, festivalId: string, rewardGems = 20, now = Date.now()): KidProgress {
  return logRecapActivity(base_completeFestival(progress, festivalId, rewardGems, now), now);
}

export function recordTracedPractice(p: KidProgress, itemId: string): KidProgress {
  return logRecapActivity(base_recordTracedPractice(p, itemId), Date.now(), recapIdsForTracing(itemId));
}

export function recordMiniGame(progress: KidProgress, gameId: MiniGameId, stars: number, now = Date.now()): KidProgress {
  return logRecapActivity(base_recordMiniGame(progress, gameId, stars, now), now);
}
