"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { WordRocketRound } from "@/lib/arcade";
import { celebrateCorrect } from "@/lib/praise";
import { playGentleBoing, playRocketBlast, playRocketFuel } from "@/lib/sfx";
import { say } from "@/lib/speech";

const ALTITUDES = ["Launchpad", "100m Sky", "350m Clouds", "1,000m Orbit", "5,000m Stars", "MOON! 🌙"];

const STARS = [
  { x: 10, y: 12, s: 3, d: "2.1s" },
  { x: 24, y: 26, s: 2, d: "1.7s" },
  { x: 38, y: 10, s: 3, d: "2.6s" },
  { x: 62, y: 16, s: 2.5, d: "1.9s" },
  { x: 78, y: 10, s: 3, d: "2.4s" },
  { x: 88, y: 28, s: 2, d: "1.5s" },
  { x: 16, y: 48, s: 2.5, d: "2.8s" },
  { x: 84, y: 46, s: 3, d: "2.0s" },
  { x: 30, y: 62, s: 2, d: "2.3s" },
  { x: 70, y: 60, s: 2.5, d: "1.8s" },
];

export function WordRocketGame({
  rounds,
  onProgress,
  onFinish,
}: {
  rounds: WordRocketRound[];
  onProgress: (roundIdx: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [wrongTileId, setWrongTileId] = useState<string | null>(null);
  const [blasting, setBlasting] = useState(false);
  const [praiseText, setPraiseText] = useState<string | null>(null);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mistakesRef = useRef(0);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setPickedIds([]);
    setWrongTileId(null);
    setBlasting(false);
    const t = window.setTimeout(() => say(round.sayText), 200);
    return () => window.clearTimeout(t);
  }, [roundIdx, round]);

  if (!round) return null;

  const nextPos = pickedIds.length;
  const fuelPct = blasting
    ? 100
    : Math.round((pickedIds.length / Math.max(1, round.answerTiles.length)) * 100);
  const altitudeLabel = ALTITUDES[Math.min(roundIdx + (blasting ? 1 : 0), ALTITUDES.length - 1)];

  function handleTileTap(tile: { id: string; text: string }) {
    if (blasting || pickedIds.includes(tile.id)) return;
    const expected = round.answerTiles[nextPos];
    if (tile.text === expected) {
      const nextPicked = [...pickedIds, tile.id];
      setPickedIds(nextPicked);
      playRocketFuel(nextPicked.length);

      if (nextPicked.length === round.answerTiles.length) {
        setBlasting(true);
        comboRef.current += 1;
        scoreRef.current += 30;
        onProgress(roundIdx + 1, scoreRef.current, comboRef.current);
        playRocketBlast();
        const praise = celebrateCorrect();
        setPraiseText(praise.gu);

        window.setTimeout(() => {
          setPraiseText(null);
          if (roundIdx + 1 >= rounds.length) {
            onFinish(scoreRef.current, mistakesRef.current);
          } else {
            setRoundIdx((i) => i + 1);
          }
        }, 1150);
      }
    } else {
      mistakesRef.current += 1;
      comboRef.current = 0;
      setWrongTileId(tile.id);
      playGentleBoing();
      window.setTimeout(() => setWrongTileId(null), 420);
    }
  }

  return (
    <div className="flex flex-col gap-3" data-testid="word-rocket-arena">
      {/* Starry Space Launchpad Arena */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border-2 border-[#38bdf8]/40 px-4 pt-3.5 pb-4 shadow-lg select-none"
        style={{
          height: 318,
          background: "linear-gradient(180deg, #090d24 0%, #162252 58%, #1e3a8a 100%)",
        }}
      >
        {/* Twinkling Stars */}
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="arcade-twinkle pointer-events-none absolute rounded-full bg-white"
            style={
              {
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: st.s * 2,
                height: st.s * 2,
                "--dur": st.d,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Crescent Moon in top-right */}
        <div className="pointer-events-none absolute top-4 right-5 h-10 w-10 rounded-full bg-[#fef08a] shadow-[0_0_24px_6px_rgba(254,240,138,0.45)]" />

        {/* Top HUD: Altitude & Word Clue */}
        <div className="relative z-20 flex items-center justify-between gap-2">
          <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold text-[#7dd3fc] backdrop-blur-sm">
            🚀 {altitudeLabel}
          </div>
          <button
            type="button"
            data-testid="arcade-hear-again"
            onClick={() => say(round.sayText)}
            className="flex items-center gap-1.5 rounded-full border-b-2 border-[#1488c4] bg-[#1cb0f6] px-3 py-1 text-xs font-extrabold text-white active:translate-y-0.5 touch-manipulation"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {round.emoji} {round.en}
          </button>
        </div>

        {/* Vertical Glowing Fuel Gauge (Left) */}
        <div className="absolute top-16 left-4 z-20 flex flex-col items-center gap-1">
          <span className="text-[10px] font-black tracking-wider text-[#fde047]">FUEL</span>
          <div className="relative h-36 w-5 overflow-hidden rounded-full border-2 border-white/30 bg-[#0f172a]">
            <div
              className="absolute inset-x-0 bottom-0 rounded-full transition-all duration-300"
              style={{
                height: `${fuelPct}%`,
                background: "linear-gradient(180deg, #4ade80 0%, #facc15 55%, #f97316 100%)",
              }}
            />
          </div>
          <span className="text-[10px] font-extrabold text-white">{fuelPct}%</span>
        </div>

        {/* Large Custom SVG Cartoon Rocket */}
        <div
          className="absolute left-1/2 z-20 -translate-x-1/2 transition-all duration-700 ease-in"
          style={{
            bottom: blasting ? "175px" : `${36 + roundIdx * 12}px`,
          }}
        >
          <svg viewBox="0 0 110 150" className="h-36 w-28 drop-shadow-[0_6px_16px_rgba(56,189,248,0.45)]">
            {/* Left & Right Fins */}
            <path d="M30 88 L12 114 L32 108 Z" fill="#ef4444" />
            <path d="M80 88 L98 114 L78 108 Z" fill="#ef4444" />
            {/* Rocket Body */}
            <path
              d="M55 10 C35 32 30 62 30 105 L80 105 C80 62 75 32 55 10 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Nose Cone */}
            <path d="M55 10 C44 22 38 34 36 42 L74 42 C72 34 66 22 55 10 Z" fill="#ef4444" />
            {/* Porthole Window */}
            <circle cx="55" cy="64" r="14" fill="#38bdf8" stroke="#1d4ed8" strokeWidth="4" />
            <circle cx="50" cy="59" r="4" fill="#ffffff" opacity="0.7" />
            {/* Nozzle */}
            <rect x="40" y="105" width="30" height="8" rx="3" fill="#475569" />
            {/* Animated Exhaust Flames */}
            <g className="arcade-flame">
              <path
                d={
                  blasting
                    ? "M42 113 Q55 158 68 113 Z"
                    : fuelPct > 0
                      ? "M44 113 Q55 142 66 113 Z"
                      : "M47 113 Q55 128 63 113 Z"
                }
                fill="#f97316"
              />
              <path
                d={
                  blasting
                    ? "M47 113 Q55 144 63 113 Z"
                    : "M49 113 Q55 129 61 113 Z"
                }
                fill="#fde047"
              />
            </g>
          </svg>
        </div>

        {/* Billowing Smoke Clouds on Blast-Off */}
        {blasting && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center gap-3 opacity-90">
            <div className="h-10 w-10 animate-ping rounded-full bg-white/80" />
            <div className="h-12 w-12 animate-pulse rounded-full bg-[#e2e8f0]" />
            <div className="h-10 w-10 animate-ping rounded-full bg-white/80" />
          </div>
        )}

        {/* Praise Banner */}
        {praiseText && (
          <div className="pointer-events-none absolute top-14 left-1/2 z-30 -translate-x-1/2 rounded-full bg-[#4ade80] px-4 py-1 text-sm font-black text-[#052e16] shadow-lg">
            🚀 BLAST OFF! {praiseText}
          </div>
        )}

        {/* Earth / Launchpad Curve at Bottom */}
        <svg
          viewBox="0 0 390 52"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-11 w-full"
        >
          <path d="M0 32 Q195 -8 390 32 L390 52 L0 52 Z" fill="#15803d" />
          <rect x="145" y="18" width="100" height="8" rx="4" fill="#94a3b8" />
        </svg>
      </div>

      {/* Word Builder Slots */}
      <div className="rounded-2xl border-2 border-[#e5e7eb] bg-white p-3.5 shadow-sm">
        <div className="mb-2.5 flex items-center justify-center gap-2">
          {round.answerTiles.map((ch, idx) => {
            const filled = idx < pickedIds.length;
            return (
              <div
                key={idx}
                className={`gu-text flex h-13 w-13 items-center justify-center rounded-2xl border-2 text-2xl font-extrabold transition ${
                  filled
                    ? "border-[#58cc02] bg-[#f1fce8] text-[#2e7d00] scale-105"
                    : idx === nextPos
                      ? "border-[#1cb0f6] bg-[#eef9ff] text-soft"
                      : "border-dashed border-[#cbd5e1] bg-[#f8fafc] text-transparent"
                }`}
              >
                {filled ? ch : "•"}
              </div>
            );
          })}
        </div>

        {/* Gujarati Akshara Tile Bank */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {round.bankTiles.map((tile) => {
            const used = pickedIds.includes(tile.id);
            const isWrong = wrongTileId === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                data-testid={`rocket-tile-${tile.text}`}
                disabled={used || blasting}
                onClick={() => handleTileTap(tile)}
                className={`gu-text flex h-14 min-w-[58px] items-center justify-center rounded-2xl border-2 border-b-4 px-3 text-2xl font-extrabold transition touch-manipulation ${
                  used
                    ? "border-[#e5e7eb] bg-[#f3f4f6] text-transparent opacity-30"
                    : isWrong
                      ? "arcade-wobble border-[#ef4444] bg-[#fef2f2] text-[#dc2626]"
                      : "border-[#58cc02] border-b-[#46a302] bg-[#f1fce8] text-[#14532d] active:translate-y-0.5"
                }`}
              >
                {tile.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
