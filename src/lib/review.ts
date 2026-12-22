import { ALL_LESSONS, ITEM_BY_ID } from "@/content/morli";
import type { KidProgress, TeachItem } from "@/content/types";

/** Every item this child has really been taught: finished lessons plus anything already in spaced review. */
export function taughtReviewPool(progress: KidProgress): TeachItem[] {
  const ids = new Set<string>(Object.keys(progress.spaced));
  for (const lesson of ALL_LESSONS) {
    if ((progress.completedLessons[lesson.id] ?? 0) > 0) for (const it of lesson.items) ids.add(it.id);
  }
  return [...ids].map((id) => ITEM_BY_ID[id]).filter(Boolean);
}

function shuffled<T>(list: T[], seed: number): T[] {
  const out = [...list];
  let s = (seed * 2654435761 + 1013904223) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((s / 4294967296) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The target plus up to 2 other choices, only from items the child was taught.
 * Same kind (letter, word, phrase) comes first, and no two choices look or read the same.
 */
export function reviewChoices(target: TeachItem, pool: TeachItem[], seed: number): TeachItem[] {
  const kind = (it: TeachItem) => it.kind ?? "word";
  const mixed = shuffled(pool, seed);
  const ranked = [...mixed.filter((it) => kind(it) === kind(target)), ...mixed.filter((it) => kind(it) !== kind(target))];
  const out = [target];
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  for (const it of ranked) {
    if (out.length >= 3) break;
    if (out.some((o) => o.id === it.id || o.gu === it.gu || same(o.en, it.en))) continue;
    out.push(it);
  }
  return shuffled(out, seed + 17);
}
