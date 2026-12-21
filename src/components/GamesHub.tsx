"use client";

import { Play, Sparkles, Star, Trophy } from "lucide-react";
import { LEVELS } from "@/content/morli";
import type { ArcadeGameId, KidProgress } from "@/content/types";
import { ARCADE_GAMES, getArcadePool, type ArcadePoolId } from "@/lib/arcade";
import { cn } from "@/lib/cn";

const POOL_OPTIONS: { id: ArcadePoolId; label: string }[] = [
  { id: "learned", label: "✨ My Learned" },
  ...LEVELS.map((l, idx) => ({ id: idx as ArcadePoolId, label: l.badge })),
];

export function GamesHub({
  childName,
  childAvatar,
  progress,
  poolId,
  onSelectPool,
  onStartGame,
}: {
  childName: string;
  childAvatar: string;
  progress: KidProgress;
  poolId: ArcadePoolId;
  onSelectPool: (id: ArcadePoolId) => void;
  onStartGame: (gameId: ArcadeGameId) => void;
}) {
  const stats = progress.arcadeStats ?? {};
  const totalStars = Object.values(stats).reduce((sum, s) => sum + (s?.bestStars ?? 0), 0);
  const maxStars = ARCADE_GAMES.length * 3;
  const poolItems = getArcadePool(progress, poolId);

  return (
    <div className="flex flex-col gap-4 pb-6" data-testid="games-hub">
      {/* Cheerful Arcade Header */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border-b-4 border-[#9b51e0] bg-[#ce82ff] px-4 py-4 text-white shadow-sm">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-white/90">
            <Sparkles className="h-3.5 w-3.5" />
            {childAvatar} {childName}&apos;s Arcade
          </div>
          <h1 className="mt-0.5 text-xl font-extrabold leading-tight">Gujarati Games</h1>
          <p className="mt-0.5 text-xs font-medium text-white/90">
            Play 5 fun games with natural Gujarati voices!
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-center rounded-2xl bg-white/20 px-3 py-2 text-center">
          <div className="flex items-center gap-1 text-base font-extrabold">
            <Star className="h-4 w-4 fill-[#ffc800] text-[#ffc800]" />
            {totalStars}/{maxStars}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">Stars</span>
        </div>
      </div>

      {/* Word / Letter Pool Selector Pills */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-soft">
            Practice Pool
          </span>
          <span className="text-xs font-bold text-[#1488c4]">
            {poolItems.length} Gujarati {poolItems.length === 1 ? "item" : "items"} ready
          </span>
        </div>
        <div
          className="flex gap-2 overflow-x-auto pb-1 no-scrollbar"
          role="tablist"
          aria-label="Game practice pool"
        >
          {POOL_OPTIONS.map((opt) => {
            const active = poolId === opt.id;
            return (
              <button
                key={String(opt.id)}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`pool-pill-${opt.id}`}
                onClick={() => onSelectPool(opt.id)}
                className={cn(
                  "shrink-0 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition touch-manipulation",
                  active
                    ? "border-[#58cc02] bg-[#e8f8dc] text-[#46a302]"
                    : "border-[#e5e7eb] bg-white text-soft hover:border-[#cbd5e1]"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5 Colorful 3D Playable Game Cards */}
      <div className="grid grid-cols-1 gap-3.5">
        {ARCADE_GAMES.map((game) => {
          const gStat = stats[game.id];
          const stars = gStat?.bestStars ?? 0;
          const best = gStat?.bestScore ?? 0;
          return (
            <div
              key={game.id}
              data-testid={`arcade-card-${game.id}`}
              className="flex items-center gap-3.5 rounded-3xl border-2 border-b-4 bg-white p-3.5 shadow-sm transition"
              style={{ borderColor: game.bg + "55", borderBottomColor: game.shadow + "88" }}
            >
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl shadow-inner"
                style={{ backgroundColor: game.softBg }}
              >
                {game.icon}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <h2 className="text-base font-extrabold text-ink">{game.title}</h2>
                  <span className="gu text-xs font-bold" style={{ color: game.shadow }}>
                    {game.guTitle}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-soft">{game.subtitle}</p>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={cn(
                          "h-3.5 w-3.5",
                          n <= stars
                            ? "fill-[#ffc800] text-[#ffc800]"
                            : "fill-[#e5e7eb] text-[#e5e7eb]"
                        )}
                      />
                    ))}
                  </span>
                  {best > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#fff8eb] px-2 py-0.5 text-[11px] font-extrabold text-[#d97d00]">
                      <Trophy className="h-3 w-3" /> Best {best}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                data-testid={`play-${game.id}`}
                onClick={() => onStartGame(game.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-2xl border-b-4 px-4 py-3 text-sm font-extrabold text-white transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
                style={{ backgroundColor: game.bg, borderBottomColor: game.shadow }}
              >
                <Play className="h-4 w-4 fill-current" />
                Play
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
