"use client";

import { Flame, Sparkles, Trophy, Turtle, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildMatchPairsRounds,
  buildSoundPopRounds,
  getUnitBuilderTasks,
} from "@/content/stories";
import { itemSpoken } from "@/content/morli";
import { isYoungTrack, type KidId, type KidProgress, type TeachItem, type UnitGameMeta } from "@/content/types";
import { cn } from "@/lib/cn";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { say, saySlow } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { TomorrowTeaser } from "./StickerAlbum";
import { QuestStrip } from "./DailyQuests";
import { ParentShareLink } from "./ShareMorli";
import { PraiseBadge } from "./PraiseBadge";
import { Button } from "./ui/button";

function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed + 29;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const BUBBLE_COLORS = [
  "border-[#84d8ff] bg-[#eef9ff] text-[#1488c4]",
  "border-[#ffd699] bg-[#fff8eb] text-[#d97d00]",
  "border-[#e8c4ff] bg-[#faf5ff] text-[#9b51e0]",
  "border-[#9ef2dc] bg-[#ebfdf7] text-[#008767]",
] as const;

export function UnitGameRunner({
  game,
  kidId,
  progress,
  onExit,
  onComplete,
}: {
  game: UnitGameMeta;
  kidId: KidId;
  progress?: KidProgress;
  onExit: () => void;
  onComplete: () => void;
}) {
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [praise, setPraise] = useState<Praise | null>(null);
  const completedRef = useRef(false);

  // Match Pairs state
  const matchRounds = useMemo(
    () => (game.kind === "match-pairs" ? buildMatchPairsRounds(game.levelId, kidId) : []),
    [game, kidId]
  );
  const [matchRoundIdx, setMatchRoundIdx] = useState(0);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [shakeRight, setShakeRight] = useState<string | null>(null);

  // Sound Pop state
  const popRounds = useMemo(
    () => (game.kind === "sound-pop" ? buildSoundPopRounds(game.levelId, kidId) : []),
    [game, kidId]
  );
  const [popIdx, setPopIdx] = useState(0);
  const [popWrongId, setPopWrongId] = useState<string | null>(null);
  const [popSolved, setPopSolved] = useState(false);

  // Word Builder state
  const builderTasks = useMemo(
    () => (game.kind === "word-builder" ? getUnitBuilderTasks(game.levelId, kidId) : []),
    [game, kidId]
  );
  const [builderIdx, setBuilderIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [builderStatus, setBuilderStatus] = useState<"idle" | "correct" | "wrong">("idle");

  // Auto-play audio for Sound Pop and Word Builder rounds
  useEffect(() => {
    if (done) return;
    if (game.kind === "sound-pop" && popRounds[popIdx]) {
      void say(itemSpoken(popRounds[popIdx].target));
    } else if (game.kind === "word-builder" && builderTasks[builderIdx]) {
      void say(builderTasks[builderIdx].gu);
    }
  }, [done, game.kind, popIdx, popRounds, builderIdx, builderTasks]);

  useEffect(() => {
    if (done && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  }, [done, onComplete]);

  // Compute progress percentage
  let progressPct = 0;
  if (done) {
    progressPct = 100;
  } else if (game.kind === "match-pairs") {
    const totalPairs = matchRounds.reduce((sum, r) => sum + r.length, 0);
    const doneBefore = matchRounds.slice(0, matchRoundIdx).reduce((sum, r) => sum + r.length, 0);
    progressPct = Math.round(((doneBefore + Object.keys(matchedIds).length) / Math.max(1, totalPairs)) * 100);
  } else if (game.kind === "sound-pop") {
    progressPct = Math.round(((popIdx + (popSolved ? 1 : 0)) / Math.max(1, popRounds.length)) * 100);
  } else {
    progressPct = Math.round(((builderIdx + (builderStatus === "correct" ? 1 : 0)) / Math.max(1, builderTasks.length)) * 100);
  }

  // Match Pairs right-side shuffled order
  const currentMatchItems: TeachItem[] = matchRounds[matchRoundIdx] ?? [];
  const shuffledMatchRight = useMemo(
    () => shuffleDeterministic(currentMatchItems, game.levelId * 41 + matchRoundIdx * 13),
    [currentMatchItems, game.levelId, matchRoundIdx]
  );

  // Word Builder scrambled tiles
  const currentBuilderTask = builderTasks[builderIdx];
  const scrambledTiles = useMemo(() => {
    if (!currentBuilderTask) return [];
    const indexed = currentBuilderTask.tiles.map((text, idx) => ({ text, idx }));
    const shuf = shuffleDeterministic(indexed, game.levelId * 53 + builderIdx * 19);
    // Avoid identical order when 2+ tiles
    if (shuf.length >= 2 && shuf.every((t, i) => t.idx === i)) {
      [shuf[0], shuf[1]] = [shuf[1], shuf[0]];
    }
    return shuf;
  }, [currentBuilderTask, game.levelId, builderIdx]);

  function handleMatchTapRight(item: TeachItem) {
    if (!selectedLeft || matchedIds[item.id]) return;
    if (selectedLeft === item.id) {
      const nextMatched = { ...matchedIds, [item.id]: true };
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setShakeRight(null);
      setScore((s) => s + 10);
      setCombo((c) => c + 1);
      setPraise(celebrateCorrect());
      if (Object.keys(nextMatched).length === currentMatchItems.length) {
        setTimeout(() => {
          if (matchRoundIdx + 1 < matchRounds.length) {
            setMatchRoundIdx((r) => r + 1);
            setMatchedIds({});
            setSelectedLeft(null);
          } else {
            setDone(true);
          }
        }, 650);
      }
    } else {
      setCombo(0);
      setShakeRight(item.id);
      setTimeout(() => setShakeRight(null), 450);
    }
  }

  function handleSoundPopTap(item: TeachItem) {
    const round = popRounds[popIdx];
    if (!round || popSolved) return;
    if (item.id === round.target.id) {
      setPopSolved(true);
      setPopWrongId(null);
      setScore((s) => s + 10);
      setCombo((c) => c + 1);
      setPraise(celebrateCorrect());
      setTimeout(() => {
        if (popIdx + 1 < popRounds.length) {
          setPopIdx((i) => i + 1);
          setPopSolved(false);
          setPopWrongId(null);
        } else {
          setDone(true);
        }
      }, 750);
    } else {
      setCombo(0);
      setPopWrongId(item.id);
      void say(itemSpoken(item));
    }
  }

  function handleBuilderTapTile(tileIdx: number, text: string) {
    if (builderStatus === "correct") return;
    void say(text);
    setBuilderStatus("idle");
    if (pickedIndices.includes(tileIdx)) {
      setPickedIndices((prev) => prev.filter((i) => i !== tileIdx));
    } else {
      setPickedIndices((prev) => [...prev, tileIdx]);
    }
  }

  function handleBuilderCheck() {
    if (!currentBuilderTask) return;
    const built = pickedIndices.map((i) => scrambledTiles[i]?.text ?? "").join(" ");
    if (built === currentBuilderTask.gu) {
      setBuilderStatus("correct");
      setScore((s) => s + 15);
      setCombo((c) => c + 1);
      setPraise(celebrateCorrect());
    } else {
      setBuilderStatus("wrong");
      setCombo(0);
    }
  }

  function handleBuilderNext() {
    setPickedIndices([]);
    setBuilderStatus("idle");
    setPraise(null);
    if (builderIdx + 1 < builderTasks.length) {
      setBuilderIdx((i) => i + 1);
    } else {
      setDone(true);
    }
  }

  if (done) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 py-6 text-center" data-testid="game-complete">
        <Mascot mood="cheer" className="h-32 w-36" />
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fff8eb] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#d97d00]">
          <Trophy className="h-4 w-4" /> Unit {game.levelId + 1} Trophy Unlocked!
        </div>
        <h2 className="text-2xl font-bold text-ink">{game.title} Complete!</h2>
        <div className="flex items-center gap-3">
          <span className="rounded-2xl border-2 border-[#ffc800] bg-[#fffbeb] px-4 py-2 text-base font-bold text-[#d97d00]">
            +30 XP 💎
          </span>
          <span className="rounded-2xl border-2 border-[#a5ed6e] bg-[#e8f8dc] px-4 py-2 text-base font-bold text-[#46a302]">
            Score {score} ⭐
          </span>
        </div>
        {progress && (
          <>
            <QuestStrip progress={progress} />
            <TomorrowTeaser progress={progress} />
            <ParentShareLink />
          </>
        )}
        <Button onClick={onExit} className="mt-2 w-full max-w-sm uppercase tracking-wider" data-testid="game-done-btn">
          Back to Path
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 pb-16" data-testid="unit-game-runner">
      {/* Top Bar */}
      <div className="flex items-center gap-3 py-1">
        <button
          type="button"
          onClick={onExit}
          aria-label="Close unit game"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft hover:text-ink touch-manipulation"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
          <div
            className="h-full rounded-full bg-[#ff9600] transition-all duration-300"
            style={{ width: progressPct + "%" }}
          />
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fff4e5] px-3 py-1 text-xs font-bold text-[#d97d00]" data-testid="game-score">
          ⭐ {score}
        </span>
      </div>

      {/* Game Header */}
      <div className="card flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff4e5] text-2xl">
            {game.icon}
          </div>
          <div>
            <div className="text-base font-bold text-ink">{game.title}</div>
            <div className="text-xs font-medium text-soft">{game.subtitle}</div>
          </div>
        </div>
        {combo >= 2 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ff9600] px-2.5 py-1 text-xs font-bold text-white">
            <Flame className="h-3.5 w-3.5 fill-current" /> {combo}x
          </span>
        )}
      </div>

      {praise && (
        <div className="flex justify-center">
          <PraiseBadge praise={praise} />
        </div>
      )}

      {/* GAME 1: MATCH PAIRS */}
      {game.kind === "match-pairs" && (
        <div className="card flex flex-col gap-4 p-4" data-testid="game-match-pairs">
          <div className="flex items-center justify-between text-xs font-bold text-soft">
            <span>Round {matchRoundIdx + 1} of {matchRounds.length}</span>
            <span>Tap Gujarati → Tap Match</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2.5">
              {currentMatchItems.map((item) => {
                const matched = Boolean(matchedIds[item.id]);
                const selected = selectedLeft === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched}
                    data-testid={"match-left-" + item.id}
                    onClick={() => {
                      setSelectedLeft(item.id);
                      void say(itemSpoken(item));
                    }}
                    className={cn(
                      "duo-choice flex min-h-[68px] flex-col items-center justify-center p-3 text-center touch-manipulation",
                      matched && "!border-[#a5ed6e] !bg-[#e8f8dc] opacity-60",
                      selected && "!border-[#1cb0f6] !bg-[#ddf4ff] ring-2 ring-[#84d8ff]"
                    )}
                  >
                    <span className="gu text-xl font-bold text-ink">{item.gu}</span>
                    {isYoungTrack(kidId) && (
                      <span className="text-[11px] font-bold text-[#1488c4]">{item.latin}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-2.5">
              {shuffledMatchRight.map((item) => {
                const matched = Boolean(matchedIds[item.id]);
                const wrong = shakeRight === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched}
                    data-testid={"match-right-" + item.id}
                    onClick={() => handleMatchTapRight(item)}
                    className={cn(
                      "duo-choice flex min-h-[68px] flex-col items-center justify-center gap-0.5 p-3 text-center touch-manipulation",
                      matched && "!border-[#a5ed6e] !bg-[#e8f8dc] opacity-60",
                      wrong && "!border-[#ff4b4b] !bg-[#fff0f0]"
                    )}
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="text-xs font-bold text-ink">{item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME 2: SOUND POP */}
      {game.kind === "sound-pop" && popRounds[popIdx] && (
        <div className="card flex flex-col items-center gap-5 p-5" data-testid="game-sound-pop">
          <div className="text-xs font-bold uppercase tracking-wider text-[#1488c4]">
            Round {popIdx + 1} of {popRounds.length} · Listen &amp; Pop!
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void say(itemSpoken(popRounds[popIdx].target))}
              className="flex h-20 w-20 items-center justify-center rounded-full border-b-[6px] border-[#1488c4] bg-[#1cb0f6] text-white shadow-md active:translate-y-1 active:border-b-2 touch-manipulation"
              aria-label="Play target sound"
            >
              <Volume2 className="h-9 w-9" />
            </button>
            <button
              type="button"
              onClick={() => void saySlow(itemSpoken(popRounds[popIdx].target))}
              className="flex h-13 w-13 items-center justify-center rounded-full border-2 border-[#e9cca3] bg-[#fff5e4] text-[#d97d00] active:scale-95 touch-manipulation"
              aria-label="Play slowly"
            >
              <Turtle className="h-6 w-6" />
            </button>
          </div>

          <div className="grid w-full grid-cols-2 gap-3">
            {popRounds[popIdx].options.map((opt, idx) => {
              const isTarget = opt.id === popRounds[popIdx].target.id;
              const isCorrectNow = popSolved && isTarget;
              const isWrongNow = popWrongId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={"pop-option-" + opt.id}
                  onClick={() => handleSoundPopTap(opt)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 rounded-3xl border-2 border-b-[5px] p-4 text-center transition active:translate-y-0.5 touch-manipulation",
                    BUBBLE_COLORS[idx % BUBBLE_COLORS.length],
                    isCorrectNow && "!border-[#58cc02] !bg-[#e8f8dc] !text-[#3f8f00] scale-105",
                    isWrongNow && "!border-[#ff4b4b] !bg-[#fff0f0] !text-[#d93025]"
                  )}
                >
                  {isYoungTrack(kidId) && <span className="text-3xl">{opt.emoji}</span>}
                  <span className="gu text-2xl font-bold">{opt.gu}</span>
                  {isYoungTrack(kidId) ? (
                    <span className="text-xs font-bold opacity-85">
                      {opt.latin} · {opt.en}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold opacity-75">
                      {opt.emoji} {opt.en}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 3: PHRASE & WORD BUILDER */}
      {game.kind === "word-builder" && currentBuilderTask && (
        <div className="card flex flex-col gap-4 p-5" data-testid="game-word-builder">
          <div className="flex items-center justify-between text-xs font-bold text-soft">
            <span>Round {builderIdx + 1} of {builderTasks.length}</span>
            <span className="inline-flex items-center gap-1 text-[#9b51e0]">
              <Sparkles className="h-3.5 w-3.5" /> Tap tiles in order
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#eef9ff] p-3.5">
            <div>
              <div className="text-xs font-bold uppercase text-[#1488c4]">Build this Gujarati phrase:</div>
              <div className="text-lg font-bold text-ink">{currentBuilderTask.promptEn}</div>
              {isYoungTrack(kidId) && (
                <div className="text-xs font-semibold text-[#1488c4]">{currentBuilderTask.latin}</div>
              )}
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => void say(currentBuilderTask.gu)}
                aria-label="Hear phrase"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1cb0f6] text-white touch-manipulation"
              >
                <Volume2 className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => void saySlow(currentBuilderTask.gu)}
                aria-label="Hear phrase slowly"
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#e9cca3] bg-[#fff5e4] text-[#d97d00] touch-manipulation"
              >
                <Turtle className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Answer Tray */}
          <div
            className={cn(
              "flex min-h-[68px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3",
              builderStatus === "correct"
                ? "border-[#58cc02] bg-[#e8f8dc]"
                : builderStatus === "wrong"
                  ? "border-[#ff4b4b] bg-[#fff0f0]"
                  : "border-[#cbd5e1] bg-[#f9fafb]"
            )}
          >
            {pickedIndices.length === 0 ? (
              <span className="text-xs font-bold text-soft">Tap the Gujarati word tiles below...</span>
            ) : (
              pickedIndices.map((tileIdx) => {
                const tile = scrambledTiles[tileIdx];
                return (
                  <button
                    key={tileIdx}
                    type="button"
                    onClick={() => handleBuilderTapTile(tileIdx, tile.text)}
                    className="gu rounded-xl border-2 border-[#1cb0f6] bg-white px-3.5 py-2 text-lg font-bold text-ink shadow-sm touch-manipulation"
                  >
                    {tile.text}
                  </button>
                );
              })
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            {scrambledTiles.map((tile, i) => {
              const used = pickedIndices.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={used}
                  onClick={() => handleBuilderTapTile(i, tile.text)}
                  className={cn(
                    "duo-choice gu px-4 py-2.5 text-xl font-bold touch-manipulation",
                    used && "opacity-30"
                  )}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>

          {builderStatus === "wrong" && (
            <div className="rounded-xl bg-[#fff0f0] px-3 py-2 text-center text-xs font-bold text-[#d93025]">
              Almost! Tap the tiles to reorder, or tap Hear to listen again.
            </div>
          )}

          {builderStatus === "correct" ? (
            <Button onClick={handleBuilderNext} className="w-full uppercase tracking-wider">
              {builderIdx + 1 < builderTasks.length ? "Next Phrase" : "Claim Trophy 🏆"}
            </Button>
          ) : (
            <Button
              onClick={handleBuilderCheck}
              disabled={pickedIndices.length !== scrambledTiles.length}
              className="w-full uppercase tracking-wider"
            >
              Check
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
