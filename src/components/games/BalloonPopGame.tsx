"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChoiceRound } from "@/lib/arcade";
import { celebrateCorrect } from "@/lib/praise";
import { playGentleBoing, playPop } from "@/lib/sfx";
import { say } from "@/lib/speech";

const PALETTE = [
  { fill: "#ff4b8b", light: "#ff99be", rim: "#c82362" },
  { fill: "#1cb0f6", light: "#8be0ff", rim: "#0f7ab3" },
  { fill: "#ff9600", light: "#ffd27a", rim: "#c96c00" },
  { fill: "#a855f7", light: "#dfb8ff", rim: "#7627c4" },
];

interface FloatingBalloon {
  id: string;
  gu: string;
  translit: string;
  isTarget: boolean;
  colorIdx: number;
  baseX: number; // % 15..85
  y: number; // px from top (0..440)
  speed: number; // px/sec upward
  phase: number;
  swayAmp: number;
}

interface PopBurst {
  id: number;
  xPct: number;
  yPx: number;
  color: string;
  points: number;
  combo: number;
}

const ARENA_H = 440;
const LANES = [18, 40, 62, 82];

function spawnBalloons(round: ChoiceRound): FloatingBalloon[] {
  const shuffledLanes = [...LANES].sort(() => Math.random() - 0.5);
  return round.options.map((opt, idx) => ({
    id: `${round.target.gu}-${opt.gu}-${idx}`,
    gu: opt.gu,
    translit: opt.en,
    isTarget: opt.gu === round.target.gu,
    colorIdx: idx % PALETTE.length,
    baseX: shuffledLanes[idx % shuffledLanes.length],
    y: 120 + idx * 78 + (Math.random() * 24 - 12),
    speed: 36 + (idx % 3) * 9,
    phase: idx * 1.6,
    swayAmp: 3.5 + (idx % 2) * 1.8,
  }));
}

export function BalloonPopGame({
  rounds,
  young,
  onProgress,
  onFinish,
}: {
  rounds: ChoiceRound[];
  young: boolean;
  onProgress: (roundIdx: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [balloons, setBalloons] = useState<FloatingBalloon[]>(() =>
    rounds[0] ? spawnBalloons(rounds[0]) : []
  );
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [burst, setBurst] = useState<PopBurst | null>(null);
  const [praiseText, setPraiseText] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mistakesRef = useRef(0);
  const timeRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const round = rounds[roundIdx];

  // Auto-speak target sound at start of each round
  useEffect(() => {
    if (!round) return;
    setBalloons(spawnBalloons(round));
    setLocked(false);
    lockedRef.current = false;
    setWobbleId(null);
    const t = window.setTimeout(() => {
      say(round.sayText);
    }, 180);
    return () => window.clearTimeout(t);
  }, [roundIdx, round]);

  // Smooth requestAnimationFrame upward float + gentle sway
  useEffect(() => {
    let rafId = 0;
    lastFrameRef.current = null;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = now;
      timeRef.current += dt;

      if (!lockedRef.current) {
        setBalloons((prev) =>
          prev.map((b) => {
            let nextY = b.y - b.speed * dt;
            if (nextY < -86) nextY = ARENA_H + 46;
            return { ...b, y: nextY };
          })
        );
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (!round) return null;

  function handleTap(b: FloatingBalloon, xPct: number) {
    if (lockedRef.current) return;
    if (b.isTarget) {
      lockedRef.current = true;
      setLocked(true);
      comboRef.current += 1;
      const earned = 20 + Math.min(comboRef.current - 1, 4) * 5;
      scoreRef.current += earned;
      onProgress(roundIdx + 1, scoreRef.current, comboRef.current);

      const color = PALETTE[b.colorIdx].fill;
      setBurst({
        id: Date.now(),
        xPct,
        yPx: b.y + 42,
        color,
        points: earned,
        combo: comboRef.current,
      });
      setBalloons((prev) => prev.filter((item) => item.id !== b.id));
      playPop(comboRef.current);
      const praise = celebrateCorrect();
      setPraiseText(praise.gu);

      window.setTimeout(() => {
        setBurst(null);
        setPraiseText(null);
        if (roundIdx + 1 >= rounds.length) {
          onFinish(scoreRef.current, mistakesRef.current);
        } else {
          setRoundIdx((i) => i + 1);
        }
      }, 780);
    } else {
      comboRef.current = 0;
      mistakesRef.current += 1;
      onProgress(roundIdx, scoreRef.current, 0);
      setWobbleId(b.id);
      playGentleBoing();
      say(round.sayText);
      window.setTimeout(() => setWobbleId(null), 460);
    }
  }

  return (
    <div className="flex flex-col gap-3" data-testid="balloon-pop-arena">
      {/* Compact audio prompt bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#bae6fd] bg-white px-3.5 py-2.5 shadow-sm">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7]">
            Round {roundIdx + 1} of {rounds.length}
          </div>
          <div className="text-sm font-extrabold text-ink">
            Pop the balloon you hear!
          </div>
          {young && (
            <div className="text-xs font-bold text-soft">
              Hint: {round.target.en} · {round.target.emoji}
            </div>
          )}
        </div>
        <button
          type="button"
          data-testid="arcade-hear-again"
          onClick={() => say(round.sayText)}
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border-b-4 border-[#1488c4] bg-[#1cb0f6] px-3.5 py-2 text-xs font-extrabold text-white active:translate-y-0.5 touch-manipulation"
        >
          <Volume2 className="h-4 w-4" />
          Hear
        </button>
      </div>

      {/* Live Animated Sky Playfield */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border-2 border-[#7dd3fc] shadow-md select-none"
        style={{
          height: ARENA_H,
          background: "linear-gradient(180deg, #38bdf8 0%, #7dd3fc 48%, #bae6fd 78%, #e0f2fe 100%)",
        }}
      >
        {/* Warm Sun with soft glow */}
        <div className="pointer-events-none absolute top-4 right-5">
          <div className="h-14 w-14 rounded-full bg-[#fde047] shadow-[0_0_32px_10px_rgba(253,224,71,0.65)]" />
        </div>

        {/* Drifting SVG Clouds */}
        <svg
          viewBox="0 0 120 50"
          className="arcade-cloud-slow pointer-events-none absolute top-7 left-0 h-11 w-28 opacity-90"
        >
          <path
            d="M25 40 H95 C106 40 112 32 110 24 C108 16 99 13 92 15 C88 6 76 2 65 6 C57 1 43 4 39 14 C28 13 18 20 18 30 C18 36 21 40 25 40 Z"
            fill="#ffffff"
          />
        </svg>
        <svg
          viewBox="0 0 120 50"
          className="arcade-cloud-fast pointer-events-none absolute top-28 left-0 h-9 w-24 opacity-80"
          style={{ animationDelay: "-10s" }}
        >
          <path
            d="M25 40 H95 C106 40 112 32 110 24 C108 16 99 13 92 15 C88 6 76 2 65 6 C57 1 43 4 39 14 C28 13 18 20 18 30 C18 36 21 40 25 40 Z"
            fill="#ffffff"
          />
        </svg>

        {/* Rolling Grassy Hills at bottom */}
        <svg
          viewBox="0 0 390 80"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full"
        >
          <path d="M0 44 Q95 10 205 42 T390 30 L390 80 L0 80 Z" fill="#4ade80" />
          <path d="M0 58 Q120 26 260 54 T390 48 L390 80 L0 80 Z" fill="#22c55e" />
        </svg>

        {/* Praise banner on pop */}
        {praiseText && (
          <div className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white/95 px-4 py-1 text-base font-extrabold text-[#16a34a] shadow-md">
            ✨ {praiseText}
          </div>
        )}

        {/* Live Floating Glossy Balloons */}
        {balloons.map((b) => {
          const pal = PALETTE[b.colorIdx];
          const xPct = b.baseX + Math.sin(timeRef.current * 2 + b.phase) * b.swayAmp;
          const isWobble = wobbleId === b.id;

          return (
            <button
              key={b.id}
              type="button"
              data-testid={b.isTarget ? "balloon-target" : "balloon-decoy"}
              data-balloon-y={Math.round(b.y)}
              onClick={() => handleTap(b, xPct)}
              disabled={locked}
              style={{
                left: `${xPct}%`,
                top: `${b.y}px`,
                transform: "translateX(-50%)",
              }}
              className={`absolute z-20 flex flex-col items-center touch-manipulation focus:outline-none active:scale-95 ${isWobble ? "arcade-wobble" : ""}`}
            >
              {/* Glossy 3D Balloon Body */}
              <div
                className="relative flex h-[92px] w-[78px] flex-col items-center justify-center rounded-[50%_50%_48%_48%/46%_46%_54%_54%] shadow-lg"
                style={{
                  background: `radial-gradient(circle at 30% 28%, ${pal.light} 0%, ${pal.fill} 48%, ${pal.rim} 100%)`,
                }}
              >
                {/* Specular highlight */}
                <span className="pointer-events-none absolute top-2.5 left-3.5 h-5 w-2.5 -rotate-12 rounded-full bg-white/55" />
                <span className="gu-text text-4xl font-extrabold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.28)]">
                  {b.gu}
                </span>
              </div>
              {/* Balloon knot */}
              <div
                className="-mt-1 h-2.5 w-3.5"
                style={{
                  backgroundColor: pal.rim,
                  clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
                }}
              />
              {/* Swaying SVG String */}
              <svg viewBox="0 0 18 44" className="arcade-sway -mt-0.5 h-10 w-4 overflow-visible">
                <path
                  d="M9 0 Q15 11 9 22 T9 44"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </svg>
            </button>
          );
        })}

        {/* 12-Dot Particle Pop Burst + Floating +Score / Combo Popup */}
        {burst && (
          <div
            key={burst.id}
            className="pointer-events-none absolute z-30"
            style={{ left: `${burst.xPct}%`, top: `${burst.yPx}px` }}
          >
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i / 12) * Math.PI * 2;
              const dist = 36 + (i % 3) * 16;
              const tx = `${Math.round(Math.cos(angle) * dist)}px`;
              const ty = `${Math.round(Math.sin(angle) * dist)}px`;
              const dotColors = [burst.color, "#fde047", "#ffffff", "#4ade80"];
              return (
                <span
                  key={i}
                  className="arcade-particle absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={
                    {
                      backgroundColor: dotColors[i % dotColors.length],
                      "--tx": tx,
                      "--ty": ty,
                    } as React.CSSProperties
                  }
                />
              );
            })}
            <div className="arcade-score-pop absolute -top-4 left-0 whitespace-nowrap text-center">
              <div className="text-xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                +{burst.points}
              </div>
              {burst.combo >= 2 && (
                <div className="rounded-full bg-[#fde047] px-2 py-0.5 text-[11px] font-black text-[#92400e] shadow">
                  🔥 x{burst.combo} COMBO!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
