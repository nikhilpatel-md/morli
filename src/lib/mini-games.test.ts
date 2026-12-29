import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import forbidden from "@/content/forbidden.json";
import { MINI_GAMES, SPOTLIGHT_GEMS, miniGameSpokenLines } from "@/content/mini-games";
import { localDateKey } from "@/content/missions";
import { ALL_LESSONS, itemSpoken } from "@/content/morli";
import type { KidProgress } from "@/content/types";
import {
  ARCADE_GAMES,
  arcadeLockReason,
  buildBalloonPopRounds,
  buildMatraMagnetRounds,
  buildMemoryFlipCards,
  buildPictureDashRounds,
  buildWordRocketRounds,
  getArcadePool,
  splitGujaratiGraphemes,
} from "./arcade";
import { speechKey } from "./clip-plan";
import { buildMiniRounds, canPlayMiniGames, gameOfTheDay, miniGameWords } from "./mini-games";
import {
  emptyKidProgress,
  hydrateKid,
  loadState,
  mergeKidProgress,
  PREVIOUS_STORE_KEY,
  recordMiniGame,
  STORE_KEY,
} from "./progress";

function through(count: number): KidProgress {
  return {
    ...emptyKidProgress(),
    completedLessons: Object.fromEntries(ALL_LESSONS.slice(0, count).map((l) => [l.id, 1])),
  };
}

/** Independent list of what finished lessons teach. */
function learned(p: KidProgress) {
  const items = ALL_LESSONS.filter((l) => (p.completedLessons[l.id] ?? 0) > 0).flatMap((l) => l.items);
  const all = new Set<string>();
  for (const it of items) {
    all.add(it.gu);
    if (it.startWord && !it.startWord.isBonus) all.add(it.startWord.gu);
  }
  return { items, all };
}

const voiceFile = (text: string) =>
  path.resolve(__dirname, "../../public/voice/gu", speechKey(text) + ".mp3");

afterEach(() => vi.unstubAllGlobals());

describe("v7.4 every arcade game uses taught material only", () => {
  it("never adds untaught letters or words at any point in the course", () => {
    for (let n = 0; n <= ALL_LESSONS.length; n++) {
      const p = through(n);
      const { items, all } = learned(p);
      const itemGu = new Set(items.map((i) => i.gu));
      const pieces = new Set([...all].flatMap((w) => [w, ...splitGujaratiGraphemes(w)]));
      for (const poolId of ["learned", 0, 1, 2, 3, 4, 5] as const) {
        const pool = getArcadePool(p, poolId);
        expect(pool.every((it) => itemGu.has(it.gu))).toBe(true);
      }
      const pool = getArcadePool(p, "learned");
      for (const r of [...buildBalloonPopRounds(pool), ...buildPictureDashRounds(pool)]) {
        expect(itemGu.has(r.target.gu)).toBe(true);
        expect(r.options.every((o) => itemGu.has(o.gu))).toBe(true);
        expect(r.options.some((o) => o.gu === r.target.gu)).toBe(true);
        expect(r.options.length).toBeGreaterThanOrEqual(2);
      }
      for (const young of [true, false]) {
        const cards = buildMemoryFlipCards(pool, young);
        expect(cards.filter((c) => c.kind === "gu").every((c) => itemGu.has(c.label))).toBe(true);
        expect(cards.length).toBe(2 * Math.min(pool.length, young ? 3 : 6));
      }
      for (const r of buildWordRocketRounds(pool)) {
        expect(all.has(r.wordGu)).toBe(true);
        expect(r.bankTiles.every((t) => pieces.has(t.text))).toBe(true);
      }
      const taughtBlends = new Set(items.filter((i) => i.matraBlend).map((i) => i.matraBlend!.result));
      for (const r of buildMatraMagnetRounds(pool, p)) {
        expect(taughtBlends.has(r.targetGu)).toBe(true);
        const laterSigns = new Set<string>();
        for (const l of ALL_LESSONS.slice(0, n)) {
          for (const it of l.items) if (it.matraBlend) laterSigns.add(it.matraBlend.matra);
          if (l.id === "u5-4") laterSigns.add("ૈ");
          if (l.id === "u5-4b") laterSigns.add("ૌ");
        }
        expect(r.distractorSigns.every((sign) => laterSigns.has(sign))).toBe(true);
        expect(r.distractorSigns).toContain(r.targetSign);
      }
    }
  });

  it("opens the first arcade games after lesson 1 and Matra Magnet after two vowel-sign lessons", () => {
    for (const g of ARCADE_GAMES) {
      expect(arcadeLockReason(g.id, [], emptyKidProgress())).toBeTruthy();
    }
    const first = through(1);
    for (const g of ARCADE_GAMES) {
      const reason = arcadeLockReason(g.id, getArcadePool(first, "learned"), first);
      if (g.id === "matra-magnet") expect(reason).toBeTruthy();
      else expect(reason, g.id).toBeNull();
    }
    const magnetAt = ALL_LESSONS.findIndex((l) => l.id === "u5-1");
    const one = through(magnetAt + 1);
    const two = through(magnetAt + 2);
    expect(buildMatraMagnetRounds(getArcadePool(one, "learned"), one)).toEqual([]);
    expect(buildMatraMagnetRounds(getArcadePool(two, "learned"), two)).toHaveLength(6);
  });
});

describe("v7.4 Morli mini-games", () => {
  it("asks a brand-new child to finish the first lesson", () => {
    const p = emptyKidProgress();
    expect(canPlayMiniGames(p)).toBe(false);
    for (const g of MINI_GAMES) expect(buildMiniRounds(g.id, p)).toEqual([]);
  });

  it("builds short, unambiguous, vegetarian rounds from taught words only, with natural voice clips", () => {
    const banned = [...forbidden.gu, ...forbidden.en].map((s) => s.toLowerCase());
    for (let n = 1; n <= ALL_LESSONS.length; n++) {
      const p = through(n);
      const { all } = learned(p);
      const pieces = new Set([...all].flatMap((w) => [w, ...splitGujaratiGraphemes(w)]));
      for (const young of [true, false]) {
        for (const g of MINI_GAMES) {
          const rounds = buildMiniRounds(g.id, p, young);
          expect(rounds.length).toBe(g.id === "little-train" ? 4 : 5);
          for (const r of rounds) {
            expect(r.options.length).toBeGreaterThanOrEqual(2);
            expect(r.options.length).toBeLessThanOrEqual(young ? 3 : 4);
            expect(new Set(r.options.map((o) => o.emoji)).size).toBe(r.options.length);
            expect(r.options.some((o) => o.gu === r.target.gu)).toBe(true);
            for (const o of r.options) {
              expect(all.has(o.gu)).toBe(true);
              expect(existsSync(voiceFile(itemSpoken(o))), o.gu).toBe(true);
              expect(banned.includes(o.gu.toLowerCase())).toBe(false);
              expect(banned.includes(o.en.toLowerCase())).toBe(false);
            }
            if (g.id === "little-train") {
              expect(r.sequence.length).toBeGreaterThanOrEqual(2);
              expect(r.sequence.length).toBeLessThanOrEqual(3);
              for (const s of r.sequence) expect(r.options).toContainEqual(s);
            }
            if (g.id === "magic-bridge") {
              expect(r.pieces.join("")).toBe(r.target.gu);
              const answer = r.pieces[r.missingIndex];
              expect(r.bridgeOptions.filter((x) => x === answer)).toHaveLength(1);
              expect(r.bridgeOptions.length).toBeGreaterThanOrEqual(2);
              expect(r.bridgeOptions.every((x) => pieces.has(x))).toBe(true);
            }
          }
        }
      }
    }
    for (const line of miniGameSpokenLines()) {
      expect(existsSync(voiceFile(line)), line).toBe(true);
      expect(line.includes(String.fromCharCode(0x2014))).toBe(false);
    }
  });

  it("rotates the game of the day in a fixed daily cycle by local date", () => {
    const seen = [];
    for (let d = 0; d < 6; d++) {
      const morning = new Date(2026, 11, 29 + d, 0, 5).getTime();
      const night = new Date(2026, 11, 29 + d, 23, 55).getTime();
      expect(gameOfTheDay(morning).id).toBe(gameOfTheDay(night).id);
      expect(gameOfTheDay(morning, 1).id).toBe(gameOfTheDay(new Date(2026, 11, 30 + d, 12).getTime()).id);
      seen.push(gameOfTheDay(morning).id);
    }
    expect(new Set(seen.slice(0, 3)).size).toBe(3);
    expect(seen.slice(3)).toEqual(seen.slice(0, 3));
  });

  it("gives the fixed daily bonus once, only for the game of the day", () => {
    const today = new Date(2026, 11, 29, 10).getTime();
    const tomorrow = new Date(2026, 11, 30, 10).getTime();
    let p = through(3);
    const spotlight = gameOfTheDay(today).id;
    const other = MINI_GAMES.find((g) => g.id !== spotlight)!.id;

    p = recordMiniGame(p, other, 3, today);
    expect(p.bonusGems).toBe(0);
    expect(p.xp).toBe(20);

    p = recordMiniGame(p, spotlight, 2, today);
    expect(p.bonusGems).toBe(SPOTLIGHT_GEMS);
    expect(p.spotlightDays).toEqual({ [localDateKey(today)]: spotlight });

    p = recordMiniGame(p, spotlight, 3, today);
    expect(p.bonusGems).toBe(SPOTLIGHT_GEMS);
    expect(p.arcadeStats?.["mini-" + spotlight]?.plays).toBe(2);

    p = recordMiniGame(p, gameOfTheDay(tomorrow).id, 1, tomorrow);
    expect(p.bonusGems).toBe(SPOTLIGHT_GEMS * 2);
    expect(Object.keys(p.spotlightDays ?? {})).toHaveLength(2);
  });

  it("loads morli-v5.7 and older morli-v5.1 saves, keeps new tickets, and merges devices", () => {
    const old = {
      version: 51,
      activeChildId: "kid-riya",
      account: null,
      children: [{
        id: "kid-riya", name: "Riya", age: 7, avatar: "🦚", color: "#00cd9c", track: "reader",
        progress: { completedLessons: { "u1-1": 3 }, stars: 9, xp: 110, streakDays: 3, tracedPractice: { "v-અ": 1 } },
      }],
    };
    for (const key of [STORE_KEY, PREVIOUS_STORE_KEY]) {
      const data = new Map<string, string>([[key, JSON.stringify(old)]]);
      vi.stubGlobal("window", {
        localStorage: {
          getItem: (k: string) => data.get(k) ?? null,
          setItem: (k: string, v: string) => void data.set(k, v),
          removeItem: (k: string) => void data.delete(k),
        },
      });
      const p = loadState().children[0].progress;
      expect(p.stars).toBe(9);
      expect(p.xp).toBe(110);
      expect(p.streakDays).toBe(3);
      expect(p.tracedPractice).toEqual({ "v-અ": 1 });
      expect(p.spotlightDays).toEqual({});
      expect(miniGameWords(p).map((w) => w.gu).sort()).toEqual(["અનાર", "આભાર"].sort());
    }

    const a = hydrateKid({ spotlightDays: { "2026-12-28": "hide-seek" } });
    const b = hydrateKid({
      spotlightDays: { "2026-12-29": "little-train", bad: "hide-seek", "2026-12-30": "unknown" } as never,
    });
    expect(mergeKidProgress(a, b).spotlightDays).toEqual({
      "2026-12-28": "hide-seek",
      "2026-12-29": "little-train",
    });
    expect(hydrateKid(a).spotlightDays).toEqual(a.spotlightDays);
  });
});
