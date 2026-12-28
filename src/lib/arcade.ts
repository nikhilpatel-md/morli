import { ALL_LESSONS, itemSpoken, LETTERS, LEVELS } from "@/content/morli";
import type { ArcadeGameId, KidProgress, TeachItem } from "@/content/types";

export type ArcadePoolId = "learned" | 0 | 1 | 2 | 3 | 4 | 5;

export interface ArcadeGameMeta {
  id: ArcadeGameId;
  title: string;
  guTitle: string;
  subtitle: string;
  icon: string;
  bg: string;
  shadow: string;
  softBg: string;
}

export const ARCADE_GAMES: ArcadeGameMeta[] = [
  {
    id: "balloon-pop",
    title: "Balloon Pop",
    guTitle: "ફુગ્ગા ફોડો",
    subtitle: "Hear the sound and pop the matching Gujarati balloon!",
    icon: "🎈",
    bg: "#ff4b8b",
    shadow: "#d9306e",
    softBg: "#fff0f5",
  },
  {
    id: "memory-flip",
    title: "Memory Flip",
    guTitle: "જોડી શોધો",
    subtitle: "Flip cards, hear Gujarati, and match every pair!",
    icon: "🃏",
    bg: "#ce82ff",
    shadow: "#9b51e0",
    softBg: "#f9f1ff",
  },
  {
    id: "kite-catch",
    title: "Kite Catch",
    guTitle: "પતંગ પકડો",
    subtitle: "Uttarayan sky! Catch the flying kite with the spoken letter!",
    icon: "🪁",
    bg: "#1cb0f6",
    shadow: "#1488c4",
    softBg: "#eef9ff",
  },
  {
    id: "picture-dash",
    title: "Peacock Garden",
    guTitle: "મોરનો બગીચો",
    subtitle: "Feed Morli the matching picture bubbles in the sunny garden!",
    icon: "🦚",
    bg: "#00b894",
    shadow: "#008f72",
    softBg: "#e8fbf6",
  },
  {
    id: "word-rocket",
    title: "Word Rocket",
    guTitle: "શબ્દ રોકેટ",
    subtitle: "Tap Gujarati letter tiles in order to launch the rocket!",
    icon: "🚀",
    bg: "#58cc02",
    shadow: "#46a302",
    softBg: "#f1fce8",
  },
  {
    id: "matra-magnet",
    title: "Matra Magnet",
    guTitle: "માત્રા જોડો",
    subtitle: "Drag a vowel sign onto a consonant to build the spoken syllable!",
    icon: "🧲",
    bg: "#ff9600",
    shadow: "#d97d00",
    softBg: "#fff6e6",
  },
  {
    id: "sound-match",
    title: "Sound Match",
    guTitle: "અવાજ મેળવો",
    subtitle: "Tap a sound bubble and match it to its Gujarati letter!",
    icon: "🔊",
    bg: "#7c5cff",
    shadow: "#5b3bd6",
    softBg: "#f3f0ff",
  },
  {
    id: "letter-catch",
    title: "Letter Catch",
    guTitle: "અક્ષર પકડો",
    subtitle: "Slide Morli's basket to catch the falling Gujarati letters!",
    icon: "🧺",
    bg: "#00a8e8",
    shadow: "#007ea7",
    softBg: "#e8f8ff",
  },
];

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function dedupeByGu(items: TeachItem[]): TeachItem[] {
  const seen = new Set<string>();
  const out: TeachItem[] = [];
  for (const it of items) {
    if (!seen.has(it.gu)) {
      seen.add(it.gu);
      out.push(it);
    }
  }
  return out;
}

/** Splits a Gujarati word into intact akshara grapheme clusters (keeping matras attached to consonants). */
export function splitGujaratiGraphemes(word: string): string[] {
  const clean = word.trim();
  if (!clean) return [];
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter("gu", { granularity: "grapheme" });
    return [...seg.segment(clean)].map((s) => s.segment).filter((s) => s.trim().length > 0);
  }
  // Fallback combining-mark grouping
  const out: string[] = [];
  for (const ch of clean) {
    if (/^[\u0A81-\u0A83\u0ABC\u0ABE-\u0ACD]$/.test(ch) && out.length > 0) {
      out[out.length - 1] += ch;
    } else if (ch.trim()) {
      out.push(ch);
    }
  }
  return out;
}

/**
 * Returns the pool of Gujarati TeachItems for the selected filter:
 * - "learned": items from completed lessons (falling back to Unit 1 vowels & starters for brand-new kids)
 * - 0..5: items from that specific Unit
 */
export function getArcadePool(progress: KidProgress, poolId: ArcadePoolId): TeachItem[] {
  if (poolId === "learned") {
    const learned: TeachItem[] = [];
    for (const lesson of ALL_LESSONS) {
      if ((progress.completedLessons[lesson.id] ?? 0) > 0) {
        learned.push(...lesson.items);
      }
    }
    const deduped = dedupeByGu(learned);
    if (deduped.length >= 6) return deduped;
    // Brand-new child fallback: Unit 1 vowels અ-ઔ + Unit 1 starter items
    const unit1 = dedupeByGu(LEVELS[0]?.lessons.flatMap((l) => l.items) ?? []);
    return dedupeByGu([...deduped, ...unit1]);
  }
  const level = LEVELS[poolId] ?? LEVELS[0];
  return dedupeByGu(level.lessons.flatMap((l) => l.items));
}

export interface ChoiceRound {
  id: string;
  target: TeachItem;
  sayText: string;
  options: TeachItem[];
}

function buildChoiceRounds(pool: TeachItem[], count: number, dedupeEmoji = false): ChoiceRound[] {
  const usable = dedupeEmoji
    ? pool.filter((it, idx, arr) => arr.findIndex((o) => o.emoji === it.emoji) === idx)
    : pool;
  const source = usable.length >= 4 ? usable : dedupeByGu([...usable, ...(LEVELS[0]?.lessons.flatMap((l) => l.items) ?? [])]);

  const rounds: ChoiceRound[] = [];
  const targets = shuffle(source);
  for (let i = 0; i < count; i++) {
    const target = targets[i % targets.length];
    const distractors = shuffle(
      source.filter((o) => o.gu !== target.gu && (!dedupeEmoji || o.emoji !== target.emoji))
    ).slice(0, 3);
    const options = shuffle([target, ...distractors]);
    rounds.push({
      id: `r-${i}-${target.id}`,
      target,
      sayText: itemSpoken(target),
      options,
    });
  }
  return rounds;
}

export function buildBalloonPopRounds(pool: TeachItem[], count = 8): ChoiceRound[] {
  return buildChoiceRounds(pool, count, false);
}

export function buildKiteCatchRounds(pool: TeachItem[], count = 8): ChoiceRound[] {
  return buildChoiceRounds(pool, count, false);
}

export function buildPictureDashRounds(pool: TeachItem[], count = 8): ChoiceRound[] {
  return buildChoiceRounds(pool, count, true);
}

export interface MemoryCard {
  uid: string;
  pairId: string;
  kind: "gu" | "clue";
  label: string;
  sub?: string;
  emoji?: string;
  sayText: string;
}

export function buildMemoryFlipCards(pool: TeachItem[], isYoung: boolean): MemoryCard[] {
  const pairCount = isYoung ? 3 : 6;
  const uniqueEmojiPool = pool.filter(
    (it, idx, arr) => arr.findIndex((o) => o.emoji === it.emoji) === idx
  );
  const fallbackPool = dedupeByGu([
    ...uniqueEmojiPool,
    ...ALL_LESSONS.flatMap((l) => l.items),
  ]).filter((it, idx, arr) => arr.findIndex((o) => o.emoji === it.emoji) === idx);

  const chosen = shuffle(fallbackPool).slice(0, pairCount);
  const cards: MemoryCard[] = [];
  for (const item of chosen) {
    const spoken = itemSpoken(item);
    cards.push({
      uid: `${item.id}-gu`,
      pairId: item.id,
      kind: "gu",
      label: item.gu,
      sub: isYoung ? item.latin : undefined,
      sayText: spoken,
    });
    cards.push({
      uid: `${item.id}-clue`,
      pairId: item.id,
      kind: "clue",
      label: item.startWord ? item.startWord.en : item.en.split("·")[0].trim(),
      sub: item.startWord ? item.startWord.gu : item.latin,
      emoji: item.emoji,
      sayText: spoken,
    });
  }
  return shuffle(cards);
}

export interface WordRocketRound {
  id: string;
  wordGu: string;
  sayText: string;
  latin: string;
  en: string;
  emoji: string;
  answerTiles: string[];
  bankTiles: { id: string; text: string }[];
}

export function buildWordRocketRounds(pool: TeachItem[], count = 5): WordRocketRound[] {
  // Collect real 2-to-4 akshara Gujarati vegetarian words from pool first, then curriculum WORD items
  const fromPool = pool.filter((it) => {
    if (it.kind === "phrase" || it.gu.includes(" ")) return false;
    const g = splitGujaratiGraphemes(it.gu);
    return g.length >= 2 && g.length <= 4;
  });

  const allCurriculumWords = dedupeByGu(
    ALL_LESSONS.flatMap((l) => l.items).filter((it) => {
      if (it.kind === "phrase" || it.gu.includes(" ")) return false;
      const g = splitGujaratiGraphemes(it.gu);
      return g.length >= 2 && g.length <= 4;
    })
  );

  const candidates = dedupeByGu([...fromPool, ...allCurriculumWords]);
  const chosen = shuffle(candidates).slice(0, count);
  const distractorLetters = LETTERS.map((l) => l.gu);

  return chosen.map((item, idx) => {
    const answerTiles = splitGujaratiGraphemes(item.gu);
    const extras = shuffle(
      distractorLetters.filter((ch) => !answerTiles.includes(ch))
    ).slice(0, answerTiles.length <= 2 ? 2 : 1);
    const bankTiles = shuffle(
      [...answerTiles, ...extras].map((text, tIdx) => ({
        id: `t-${idx}-${tIdx}-${text}`,
        text,
      }))
    );
    return {
      id: `wr-${idx}-${item.id}`,
      wordGu: item.gu,
      sayText: itemSpoken(item),
      latin: item.latin,
      en: item.en,
      emoji: item.emoji,
      answerTiles,
      bankTiles,
    };
  });
}

export function computeStars(correct: number, total: number): 1 | 2 | 3 {
  if (total <= 0) return 1;
  const ratio = correct / total;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.55) return 2;
  return 1;
}
