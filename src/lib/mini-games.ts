import { localDateKey } from "@/content/missions";
import { MINI_GAMES, type MiniGameId, type MiniGameMeta } from "@/content/mini-games";
import type { KidProgress, TeachItem } from "@/content/types";
import { splitGujaratiGraphemes, taughtGameItems, taughtWordItems } from "@/lib/arcade";

export function mix<T>(arr: readonly T[], random: () => number = Math.random): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function dayNumber(now: number, offset = 0): number {
  const [y, m, d] = localDateKey(now).split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000) + offset;
}

/** Fixed daily rotation by the child's local calendar day. */
export function gameOfTheDay(now = Date.now(), offset = 0): MiniGameMeta {
  const n = MINI_GAMES.length;
  return MINI_GAMES[((dayNumber(now, offset) % n) + n) % n];
}

export function spotlightDoneToday(progress: KidProgress, now = Date.now()): boolean {
  return Boolean(progress.spotlightDays?.[localDateKey(now)]);
}

const norm = (s: string) => s.trim().toLowerCase();

/** Distinct, drawable words the child has already learned. */
export function miniGameWords(progress: KidProgress): TeachItem[] {
  const out: TeachItem[] = [];
  for (const w of taughtWordItems(taughtGameItems(progress))) {
    if (w.kind === "phrase" || !w.emoji) continue;
    if (out.some((o) => o.gu === w.gu || o.emoji === w.emoji || norm(o.en) === norm(w.en))) continue;
    out.push(w);
  }
  return out;
}

export function bridgeWords(words: TeachItem[]): TeachItem[] {
  return words.filter((w) => {
    const n = splitGujaratiGraphemes(w.gu).length;
    return !w.gu.includes(" ") && n >= 2 && n <= 4;
  });
}

export function canPlayMiniGames(progress: KidProgress): boolean {
  const words = miniGameWords(progress);
  return words.length >= 2 && bridgeWords(words).length >= 1;
}

export type MiniRound = {
  target: TeachItem;
  options: TeachItem[];
  sequence: TeachItem[];
  pieces: string[];
  missingIndex: number;
  bridgeOptions: string[];
};

/** Order targets so recently learned words appear often, while every target is still a taught word. */
function targetOrder(words: TeachItem[], count: number): TeachItem[] {
  if (words.length === 0) return [];
  const out: TeachItem[] = [];
  while (out.length < count) {
    const cycle = mix(words);
    const recent = new Set(words.slice(-6).map((w) => w.gu));
    if (words.length > 6) {
      const fresh = cycle.filter((w) => recent.has(w.gu));
      const older = cycle.filter((w) => !recent.has(w.gu));
      cycle.length = 0;
      for (let i = 0; i < Math.max(fresh.length, older.length); i++) {
        if (fresh[i]) cycle.push(fresh[i]);
        if (older[i]) cycle.push(older[i]);
      }
    }
    if (cycle.length > 1 && out.length > 0 && cycle[0].gu === out[out.length - 1].gu) {
      [cycle[0], cycle[1]] = [cycle[1], cycle[0]];
    }
    out.push(...cycle);
  }
  return out.slice(0, count);
}

export function buildMiniRounds(gameId: MiniGameId, progress: KidProgress, young = false): MiniRound[] {
  const words = miniGameWords(progress);
  if (!canPlayMiniGames(progress)) return [];
  const count = gameId === "little-train" ? 4 : 5;
  const source = gameId === "magic-bridge" ? bridgeWords(words) : words;
  const targets = targetOrder(source, count);

  return targets.map((target, idx) => {
    const choiceCount = young ? 3 : idx < 2 ? 3 : 4;
    const options = mix([target, ...mix(words.filter((w) => w.gu !== target.gu)).slice(0, choiceCount - 1)]);
    let sequence: TeachItem[] = [];
    if (gameId === "little-train") {
      const length = !young && idx >= 2 && options.length >= 3 ? 3 : 2;
      sequence = mix(options).slice(0, length);
    }
    const pieces = splitGujaratiGraphemes(target.gu);
    const missingIndex = pieces.length > 0 ? (idx + 1) % pieces.length : 0;
    let bridgeOptions: string[] = [];
    if (gameId === "magic-bridge") {
      const answer = pieces[missingIndex];
      const letters = taughtGameItems(progress)
        .filter((it) => it.kind === "letter" || it.kind === "matra")
        .map((it) => it.gu);
      const parts = [...bridgeWords(words).flatMap((w) => splitGujaratiGraphemes(w.gu)), ...letters];
      const others = mix(Array.from(new Set(parts)).filter((p) => p !== answer)).slice(0, young ? 2 : 3);
      bridgeOptions = mix([answer, ...others]);
    }
    return { target: sequence[0] ?? target, options, sequence, pieces, missingIndex, bridgeOptions };
  });
}
