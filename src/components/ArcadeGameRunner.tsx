"use client";

import { Flame, RotateCcw, Sparkles, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import { isYoungTrack, type ArcadeGameId, type KidId, type KidProgress } from "@/content/types";
import {
  ARCADE_GAMES,
  arcadeLockReason,
  buildMatraMagnetRounds,
  buildBalloonPopRounds,
  buildKiteCatchRounds,
  buildMemoryFlipCards,
  buildPictureDashRounds,
  buildWordRocketRounds,
  computeStars,
  getArcadePool,
  type ArcadePoolId,
} from "@/lib/arcade";
import { getShopItem } from "@/content/shop";
import { getEquippedShop } from "@/lib/progress";
import { playVictoryFanfare } from "@/lib/sfx";
import { BalloonPopGame } from "./games/BalloonPopGame";
import { KiteCatchGame } from "./games/KiteCatchGame";
import { MemoryFlipGame } from "./games/MemoryFlipGame";
import { PeacockGardenGame } from "./games/PeacockGardenGame";
import { WordRocketGame } from "./games/WordRocketGame";
import { MatraMagnetGame } from "./games/MatraMagnetGame";
import { SoundMatchGame } from "./games/SoundMatchGame";
import { LetterCatchGame } from "./games/LetterCatchGame";
import { TomorrowTeaser } from "./StickerAlbum";
import { QuestStrip } from "./DailyQuests";
import { ParentShareLink } from "./ShareMorli";
import { Button } from "./ui/button";

const CONFETTI_PIECES = Array.from({ length: 24 }).map((_, i) => ({
  left: `${(i * 4.3 + (i % 3) * 2) % 98}%`,
  color: ["#ff4b8b", "#1cb0f6", "#fde047", "#58cc02", "#a855f7", "#fb923c"][i % 6],
  delay: `${(i % 7) * 0.25}s`,
  dur: `${2 + (i % 4) * 0.45}s`,
}));

export function ArcadeGameRunner({
  gameId,
  kidId,
  progress,
  poolId,
  onExit,
  onStartLesson,
  onComplete,
}: {
  gameId: ArcadeGameId;
  kidId: KidId;
  progress: KidProgress;
  poolId: ArcadePoolId;
  onExit: () => void;
  onStartLesson?: () => void;
  onComplete: (score: number, stars: number) => void;
}) {
  const young = isYoungTrack(kidId);
  const equippedShop = getEquippedShop(progress);
  const equippedFlower = getShopItem(equippedShop.flower, "flower");
  const meta = ARCADE_GAMES.find((g) => g.id === gameId) ?? ARCADE_GAMES[0];
  const prevBest = progress.arcadeStats?.[gameId]?.bestScore ?? 0;

  const [playNonce, setPlayNonce] = useState(0);
  const [stepDone, setStepDone] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState<{
    score: number;
    stars: number;
    xp: number;
    isNewBest: boolean;
  } | null>(null);

  const pool = useMemo(() => getArcadePool(progress, poolId), [progress, poolId]);

  const balloonRounds = useMemo(
    () => (gameId === "balloon-pop" ? buildBalloonPopRounds(pool, 8) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameId, pool, playNonce]
  );
  const kiteRounds = useMemo(
    () => (gameId === "kite-catch" ? buildKiteCatchRounds(pool, 8) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameId, pool, playNonce]
  );
  const gardenRounds = useMemo(
    () => (gameId === "picture-dash" ? buildPictureDashRounds(pool, 8) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameId, pool, playNonce]
  );
  const memoryCards = useMemo(
    () => (gameId === "memory-flip" ? buildMemoryFlipCards(pool, young) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameId, pool, young, playNonce]
  );
  const rocketRounds = useMemo(
    () => (gameId === "word-rocket" ? buildWordRocketRounds(pool, 5) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameId, pool, playNonce]
  );

  const magnetRounds = useMemo(
    () => (gameId === "matra-magnet" ? buildMatraMagnetRounds(pool, progress, 6) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameId, pool, playNonce]
  );

  const totalSteps =
    gameId === "memory-flip"
      ? Math.max(1, Math.floor(memoryCards.length / 2))
      : gameId === "sound-match"
        ? 2 * Math.min(4, pool.length)
        : gameId === "word-rocket"
        ? Math.max(1, rocketRounds.length)
        : gameId === "matra-magnet" || gameId === "letter-catch"
          ? 6
          : 8;

  function handleGameFinish(finalScore: number, mistakes: number) {
    const stars = computeStars(Math.max(1, totalSteps - mistakes), totalSteps);
    const xp = stars >= 3 ? 20 : stars === 2 ? 15 : 10;
    const isNewBest = finalScore > prevBest;
    setScore(finalScore);
    setStepDone(totalSteps);
    setFinished({ score: finalScore, stars, xp, isNewBest });
    playVictoryFanfare();
    onComplete(finalScore, stars);
  }

  function handleReplay() {
    setFinished(null);
    setStepDone(0);
    setScore(0);
    setCombo(0);
    setPlayNonce((n) => n + 1);
  }

  // Celebration Victory Screen with Animated Confetti Shower
  if (finished) {
    return (
      <div
        data-testid="arcade-complete-screen"
        className="relative mx-auto flex max-w-md flex-col items-center overflow-hidden rounded-3xl border-2 border-[#fde047] bg-white px-5 py-7 text-center shadow-lg"
      >
        {/* Falling Confetti Shower */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {CONFETTI_PIECES.map((c, idx) => (
            <span
              key={idx}
              className="arcade-confetti absolute -top-3 h-3 w-2 rounded-sm"
              style={
                {
                  left: c.left,
                  backgroundColor: c.color,
                  animationDelay: c.delay,
                  "--dur": c.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-2 text-5xl">{meta.icon}</div>
          {finished.isNewBest && (
            <div className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#fef08a] px-3 py-1 text-xs font-black text-[#92400e] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              NEW BEST SCORE!
            </div>
          )}
          <h2 className="text-2xl font-black text-ink">Awesome Job!</h2>
          <p className="gu-text mt-0.5 text-base font-bold text-[#16a34a]">શાબાશ! ખૂબ સરસ!</p>

          {/* Big Bouncing 1-3 Golden Stars */}
          <div className="my-4 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-11 w-11 transition ${
                  s <= finished.stars
                    ? "animate-bounce fill-[#facc15] text-[#ca8a04]"
                    : "fill-[#e5e7eb] text-[#d1d5db]"
                }`}
                style={{ animationDelay: `${s * 0.12}s` }}
              />
            ))}
          </div>

          <div className="mb-5 grid w-full grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-[#e0f2fe] bg-[#f0f9ff] px-4 py-3">
              <div className="text-[11px] font-extrabold uppercase text-[#0284c7]">Score</div>
              <div
                data-testid="arcade-final-score"
                className="text-2xl font-black text-ink"
              >
                {finished.score}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-[#dcfce7] bg-[#f0fdf4] px-4 py-3">
              <div className="text-[11px] font-extrabold uppercase text-[#16a34a]">XP Earned</div>
              <div className="text-2xl font-black text-[#15803d]">+{finished.xp} XP</div>
            </div>
          </div>

          <div className="flex w-full gap-2.5">
            <Button
              type="button"
              variant="paper"
              onClick={handleReplay}
              className="flex-1 gap-1.5"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </Button>
            <Button
              type="button"
              data-testid="arcade-more-games-btn"
              onClick={onExit}
              className="flex-1"
            >
              More Games
            </Button>
          </div>
          <div className="mt-4 w-full">
            <QuestStrip progress={progress} />
            <TomorrowTeaser progress={progress} />
        <ParentShareLink />
          </div>
        </div>
      </div>
    );
  }

  const lockReason = arcadeLockReason(gameId, pool, progress);
  if (lockReason) {
    return (
      <div data-testid="arcade-locked" className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-3xl border-2 border-[#d9f99d] bg-white p-6 text-center shadow-sm">
        <div className="text-5xl" aria-hidden>{meta.icon}</div>
        <h1 className="text-xl font-extrabold text-ink">{meta.title}</h1>
        <p className="text-base font-semibold text-soft">{lockReason}</p>
        {onStartLesson && (
          <Button type="button" data-testid="arcade-start-lesson" onClick={onStartLesson} className="min-h-12 w-full">
            Continue Learning
          </Button>
        )}
        <Button type="button" variant="paper" data-testid="arcade-locked-back" onClick={onExit} className="min-h-12 w-full">
          More Games
        </Button>
      </div>
    );
  }

  const pct = Math.min(100, Math.round((stepDone / totalSteps) * 100));

  return (
    <div
      data-testid={`arcade-runner-${gameId}`}
      className="mx-auto flex max-w-md flex-col gap-3"
    >
      {/* Top Arcade HUD Bar */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          data-testid="arcade-exit-btn"
          aria-label="Exit game"
          onClick={onExit}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft active:scale-95 touch-manipulation"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, pct)}%`, backgroundColor: meta.bg }}
          />
        </div>

        {combo >= 2 && (
          <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#fff7ed] px-2.5 py-1 text-xs font-black text-[#ea580c]">
            <Flame className="h-3.5 w-3.5 fill-[#f97316]" />x{combo}
          </div>
        )}

        <div className="shrink-0 rounded-full bg-[#eef9ff] px-3 py-1 text-xs font-extrabold text-[#0284c7]">
          {score} pts
        </div>
      </div>

      {/* Active Animated Game Arena */}
      {gameId === "balloon-pop" && (
        <BalloonPopGame
          key={playNonce}
          rounds={balloonRounds}
          young={young}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "kite-catch" && (
        <KiteCatchGame
          key={playNonce}
          rounds={kiteRounds}
          young={young}
          kiteDesign={equippedShop.kite}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "picture-dash" && (
        <PeacockGardenGame
          key={playNonce}
          rounds={gardenRounds}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "memory-flip" && (
        <MemoryFlipGame
          key={playNonce}
          cards={memoryCards}
          young={young}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "matra-magnet" && (
        <MatraMagnetGame
          key={playNonce}
          initialRounds={magnetRounds}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "sound-match" && (
        <SoundMatchGame
          key={playNonce}
          pool={pool}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "letter-catch" && (
        <LetterCatchGame
          key={playNonce}
          pool={pool}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}

      {gameId === "word-rocket" && (
        <WordRocketGame
          key={playNonce}
          rounds={rocketRounds}
          onProgress={(step, sc, cb) => {
            setStepDone(step);
            setScore(sc);
            setCombo(cb);
          }}
          onFinish={handleGameFinish}
        />
      )}
    </div>
  );
}
