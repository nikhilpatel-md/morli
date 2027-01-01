import { MATRA_MARKS } from "@/content/matra-drills";
import { ITEM_BY_ID, LEVELS } from "@/content/morli";
import type { KidProgress, TeachItem, WordBankEntry } from "@/content/types";
import { WORD_BANK } from "@/content/word-bank";

/** Word Bank quiz words whose letters and vowel signs this child has already learned. */
export function taughtWordBankWords(progress: KidProgress): WordBankEntry[] {
  const chars = new Set<string>();
  const items: TeachItem[] = [];
  const unlocked = new Set<number>();

  for (const level of LEVELS) {
    for (const lesson of level.lessons) {
      if ((progress.completedLessons?.[lesson.id] ?? 0) <= 0) continue;
      items.push(...lesson.items);
      for (let id = 0; id <= level.id; id++) unlocked.add(id);
      // Two vowel-sign lessons teach a second sign alongside the main matra item.
      if (level.id === 4) {
        for (const mark of MATRA_MARKS) {
          if (mark.sign && lesson.title.includes(mark.sign)) chars.add(mark.sign);
        }
      }
    }
  }

  // Older saves retain letters and vowel signs from lessons that were later split.
  for (const id of Object.keys(progress.spaced ?? {})) {
    const item = ITEM_BY_ID[id];
    if (item) items.push(item);
  }

  for (const item of items) {
    if (item.kind === "letter") for (const ch of item.gu) chars.add(ch);
    if (item.matraBlend) for (const ch of item.matraBlend.matra) chars.add(ch);
  }

  return WORD_BANK.filter(
    (word) => unlocked.has(word.levelId) && [...word.gu].every((ch) => chars.has(ch)),
  );
}

export function wordBankDrill(
  progress: KidProgress,
  selectedTag: string,
): { words: WordBankEntry[]; pool: WordBankEntry[] } {
  const pool = taughtWordBankWords(progress);
  if (pool.length < 2) return { words: [], pool };
  const words = (selectedTag === "all" ? pool : pool.filter((w) => w.groupTag === selectedTag)).slice(0, 6);
  return { words, pool };
}

export function wordBankDrillChoices(target: WordBankEntry, pool: WordBankEntry[]): WordBankEntry[] {
  const ordered = [
    ...pool.filter((w) => w.levelId === target.levelId),
    ...pool.filter((w) => w.levelId !== target.levelId),
  ];
  const choices = [target];
  for (const word of ordered) {
    if (choices.length >= 4) break;
    if (choices.some((c) => c.gu === word.gu || c.en.trim().toLowerCase() === word.en.trim().toLowerCase())) continue;
    choices.push(word);
  }
  return choices.sort((a, b) => a.id.localeCompare(b.id));
}
