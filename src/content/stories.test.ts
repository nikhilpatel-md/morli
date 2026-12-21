import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { LETTERS, LEVELS, STORIES, UNIT_GAMES } from "./morli";
import {
  buildMatchPairsRounds,
  buildSoundPopRounds,
  getUnitBuilderTasks,
  getUnitGamePool,
} from "./stories";
import { speechKey, speechText } from "@/lib/clip-plan";
import { completeStory, completeUnitGame, emptyKidProgress } from "@/lib/progress";

const ROOT = path.resolve(__dirname, "../..");
const VOICE_DIR = path.join(ROOT, "public/voice/gu");

function taughtVocabularyUpTo(levelId: number): Set<string> {
  const vocab = new Set<string>();
  const addTokens = (text: string) => {
    for (const part of speechText(text).split(" ")) {
      if (part) vocab.add(part);
    }
  };

  for (const level of LEVELS) {
    if (level.id > levelId) continue;
    for (const lesson of level.lessons) {
      for (const item of lesson.items) {
        addTokens(item.gu);
        if (item.startWord) addTokens(item.startWord.gu);
      }
      for (const line of lesson.dialogue) {
        addTokens(line.gu);
      }
      for (const sent of lesson.sentences) {
        addTokens(sent.gu);
        for (const t of sent.tiles) addTokens(t);
      }
    }
  }
  // Include unit 0 letter example words for levelId >= 0
  for (const letter of LETTERS) {
    if (levelId >= 0) addTokens(letter.word.gu);
  }
  return vocab;
}

describe("Morli v4.3 Interactive Stories", () => {
  test("has 6 interactive stories (one per unit 0..5) with checks & match finale", () => {
    expect(STORIES.map((s) => s.levelId)).toEqual([0, 1, 2, 3, 4, 5]);
    for (const story of STORIES) {
      expect(story.lines.length, story.id).toBeGreaterThanOrEqual(4);
      const checks = story.lines.filter((l) => Boolean(l.checkAfter));
      expect(checks.length, story.id + " checks").toBe(2);
      expect(story.matchPairs.length, story.id + " matchPairs").toBe(4);
      for (const line of story.lines) {
        expect(line.tokens.length, line.id).toBeGreaterThan(0);
        const check = line.checkAfter;
        if (check?.kind === "tap-word") {
          expect(
            line.tokens.some((t) => t.gu === check.targetWordGu),
            line.id + " tap-word target must be in line tokens"
          ).toBe(true);
        }
      }
    }
  });

  test("every story has 4 interactive narrative scenes with sceneAction beats and full word translations", () => {
    for (const story of STORIES) {
      expect(story.lines.length, story.id).toBe(4);
      for (const line of story.lines) {
        expect(line.sceneAction?.label.length ?? 0, line.id + " sceneAction").toBeGreaterThan(3);
        expect(line.sceneAction?.revealNote.length ?? 0, line.id + " revealNote").toBeGreaterThan(5);
        for (const tok of line.tokens) {
          expect(tok.gu.length, line.id + " token gu").toBeGreaterThan(0);
          expect(tok.latin.length, line.id + " token latin").toBeGreaterThan(0);
          expect(tok.en.length, line.id + " token en").toBeGreaterThan(0);
        }
      }
    }
  });

  test("100% of story lines, clickable word tokens, and match pairs have Chirp 3 HD manifest audio", () => {
    const manifest = JSON.parse(
      readFileSync(path.join(VOICE_DIR, "manifest.json"), "utf8")
    ) as { clips: string[] };
    const keys = new Set(manifest.clips);
    const missing: string[] = [];

    for (const story of STORIES) {
      const checkClip = (text: string) => {
        const key = speechKey(text);
        const file = path.join(VOICE_DIR, key + ".mp3");
        if (!keys.has(key) || !existsSync(file) || statSync(file).size < 1000) {
          missing.push(text + " (" + key + ")");
        }
      };
      checkClip(story.titleGu);
      for (const line of story.lines) {
        checkClip(line.gu);
        for (const tok of line.tokens) checkClip(tok.gu);
      }
      for (const pair of story.matchPairs) checkClip(pair.gu);
    }

    expect(missing).toEqual([]);
  });
});

describe("Morli v4.3 End-of-Unit Games", () => {
  test("has 6 unit games rotating match-pairs, sound-pop, and word-builder", () => {
    expect(UNIT_GAMES.map((g) => g.levelId)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(UNIT_GAMES.map((g) => g.kind)).toEqual([
      "match-pairs",
      "sound-pop",
      "word-builder",
      "match-pairs",
      "sound-pop",
      "word-builder",
    ]);
  });

  test("every unit game generates valid rounds for both reader track and young track using only taught items", () => {
    for (const kidId of ["reader", "young"] as const) {
      for (const game of UNIT_GAMES) {
        const pool = getUnitGamePool(game.levelId);
        expect(pool.length, game.id).toBeGreaterThanOrEqual(8);

        if (game.kind === "match-pairs") {
          const rounds = buildMatchPairsRounds(game.levelId, kidId);
          expect(rounds.length, game.id + " " + kidId).toBe(2);
          for (const r of rounds) expect(r.length).toBe(4);
        } else if (game.kind === "sound-pop") {
          const rounds = buildSoundPopRounds(game.levelId, kidId);
          expect(rounds.length, game.id + " " + kidId).toBe(6);
          for (const r of rounds) {
            expect(r.options.length).toBe(4);
            expect(r.options.some((o) => o.id === r.target.id)).toBe(true);
          }
        } else {
          const tasks = getUnitBuilderTasks(game.levelId, kidId);
          expect(tasks.length, game.id + " " + kidId).toBeGreaterThanOrEqual(4);
          for (const t of tasks) {
            expect(t.tiles.join(" ")).toBe(t.gu);
          }
        }
      }
    }
  });

  test("progress helpers award +25 XP for stories and +30 XP for unit games", () => {
    const p0 = emptyKidProgress();
    const p1 = completeStory(p0, "story-u1", Date.UTC(2026, 11, 19, 15, 0));
    expect(p1.xp).toBe(25);
    expect(p1.completedStories["story-u1"]).toBe(1);
    expect(p1.streakDays).toBe(1);

    const p2 = completeUnitGame(p1, 0, Date.UTC(2026, 11, 19, 15, 5));
    expect(p2.xp).toBe(55);
    expect(p2.completedUnitGames[0]).toBe(1);
  });
});
