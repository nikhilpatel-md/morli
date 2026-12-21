"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChoiceRound } from "@/lib/arcade";
import { celebrateCorrect } from "@/lib/praise";
import { playGentleBoing, playPop } from "@/lib/sfx";
import { say } from "@/lib/speech";

const BUBBLE_COLORS = [
  { bg: "#fff1f2", border: "#fb7185", ring: "#ffe4e6" },
  { bg: "#fefce8", border: "#facc15", ring: "#fef08a" },
  { bg: "#f0f9ff", border: "#38bdf8", ring: "#bae6fd" },
  { bg: "#faf5ff", border: "#c084fc", ring: "#e9d5ff" },
];

interface GardenBubble {
  id: string;
  gu: string;
  emoji: string;
  en: string;
  isTarget: boolean;
  colorIdx: number;
  baseX: number; // % 18..82
  baseY: number; // px 46..198
  phase: number;
  ampX: number;
  ampY: number;
}

function spawnBubbles(round: ChoiceRound): GardenBubble[] {
  const spots = [
    { x: 24, y: 54 },
    { x: 76, y: 58 },
    { x: 22, y: 174 },
    { x: 78, y: 176 },
  ];
  return round.options.map((opt, idx) => ({
    id: `${round.target.gu}-${opt.emoji}-${idx}`,
    gu: opt.gu,
    emoji: opt.emoji,
    en: opt.en,
    isTarget: opt.gu === round.target.gu,
    colorIdx: idx % BUBBLE_COLORS.length,
    baseX: spots[idx % spots.length].x,
    baseY: spots[idx % spots.length].y,
    phase: idx * 1.5,
    ampX: 5 + (idx % 2) * 3,
    ampY: 10 + (idx % 2) * 5,
  }));
}

const GARDEN_FEATHER_COLORS: Record<string, string[]> = {
  "feather-royal": ["#06b6d4", "#10b981", "#3b82f6", "#8b5cf6", "#10b981", "#06b6d4"],
  "feather-sunrise": ["#f59e0b", "#fbbf24", "#ea580c", "#f59e0b", "#fbbf24", "#ea580c"],
  "feather-lotus": ["#ec4899", "#f472b6", "#a855f7", "#ec4899", "#f472b6", "#a855f7"],
  "feather-festive": ["#7c3aed", "#f59e0b", "#9333ea", "#fbbf24", "#7c3aed", "#f59e0b"],
};

export function PeacockGardenGame({
  rounds,
  flowerEmoji = "🌼",
  featherStyle = "feather-royal",
  onProgress,
  onFinish,
}: {
  rounds: ChoiceRound[];
  flowerEmoji?: string;
  featherStyle?: string;
  onProgress: (roundIdx: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [bubbles, setBubbles] = useState<GardenBubble[]>(() =>
    rounds[0] ? spawnBubbles(rounds[0]) : []
  );
  const [dancing, setDancing] = useState(false);
  const [flyingId, setFlyingId] = useState<string | null>(null);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [praiseText, setPraiseText] = useState<string | null>(null);
  const [tickNow, setTickNow] = useState(0);
  const [locked, setLocked] = useState(false);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mistakesRef = useRef(0);
  const lockedRef = useRef(false);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setBubbles(spawnBubbles(round));
    setLocked(false);
    lockedRef.current = false;
    setFlyingId(null);
    setDancing(false);
    const t = window.setTimeout(() => say(round.sayText), 180);
    return () => window.clearTimeout(t);
  }, [roundIdx, round]);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const step = (now: number) => {
      setTickNow((now - start) / 1000);
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (!round) return null;

  function handleTap(b: GardenBubble) {
    if (lockedRef.current) return;
    if (b.isTarget) {
      lockedRef.current = true;
      setLocked(true);
      comboRef.current += 1;
      const earned = 20 + Math.min(comboRef.current - 1, 4) * 5;
      scoreRef.current += earned;
      onProgress(roundIdx + 1, scoreRef.current, comboRef.current);

      setFlyingId(b.id);
      setDancing(true);
      playPop(comboRef.current);
      const praise = celebrateCorrect();
      setPraiseText(praise.gu);

      window.setTimeout(() => {
        setPraiseText(null);
        setDancing(false);
        if (roundIdx + 1 >= rounds.length) {
          onFinish(scoreRef.current, mistakesRef.current);
        } else {
          setRoundIdx((i) => i + 1);
        }
      }, 820);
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
    <div className="flex flex-col gap-3" data-testid="peacock-garden-arena">
      <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#a7f3d0] bg-white px-3.5 py-2.5 shadow-sm">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#059669]">
            Peacock Garden · Round {roundIdx + 1} of {rounds.length}
          </div>
          <div className="text-sm font-extrabold text-ink">
            Feed Morli the picture you hear!
          </div>
        </div>
        <button
          type="button"
          data-testid="arcade-hear-again"
          onClick={() => say(round.sayText)}
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border-b-4 border-[#047857] bg-[#10b981] px-3.5 py-2 text-xs font-extrabold text-white active:translate-y-0.5 touch-manipulation"
        >
          <Volume2 className="h-4 w-4" />
          Hear
        </button>
      </div>

      {/* Sunny Illustrated Garden Playfield */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border-2 border-[#6ee7b7] shadow-md select-none"
        style={{
          height: 440,
          background:
            "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 38%, #dcfce7 66%, #86efac 100%)",
        }}
      >
        {/* Equipped Garden Flowers blooming in the meadow (#15) */}
        <div className="pointer-events-none absolute inset-x-4 bottom-2 z-10 flex items-end justify-between text-2xl opacity-95">
          <span>{flowerEmoji}</span>
          <span className="translate-y-1 text-xl">{flowerEmoji}</span>
          <span className="translate-y-1 text-xl">{flowerEmoji}</span>
          <span>{flowerEmoji}</span>
        </div>

        {/* Warm Sun */}
        <div className="pointer-events-none absolute top-3 right-4 h-12 w-12 rounded-full bg-[#fde047] shadow-[0_0_24px_8px_rgba(253,224,71,0.6)]" />

        {/* Rolling Garden Meadow */}
        <svg
          viewBox="0 0 390 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full"
        >
          <path d="M0 40 Q100 6 210 38 T390 28 L390 120 L0 120 Z" fill="#4ade80" />
          <path d="M0 68 Q130 36 270 64 T390 54 L390 120 L0 120 Z" fill="#22c55e" />
          {/* Little decorative flowers */}
          <circle cx="42" cy="86" r="5" fill="#fb7185" />
          <circle cx="42" cy="86" r="2" fill="#fde047" />
          <circle cx="344" cy="82" r="5" fill="#c084fc" />
          <circle cx="344" cy="82" r="2" fill="#fde047" />
          <circle cx="88" cy="100" r="4" fill="#fde047" />
          <circle cx="304" cy="98" r="4" fill="#fb7185" />
        </svg>

        {/* Praise + Hearts */}
        {praiseText && (
          <div className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white/95 px-4 py-1 text-base font-extrabold text-[#059669] shadow-md">
            💚 {praiseText}
          </div>
        )}

        {/* Floating Garden Flower/Bubble Targets */}
        {bubbles.map((b) => {
          const pal = BUBBLE_COLORS[b.colorIdx];
          const xPct = b.baseX + Math.sin(tickNow * 1.4 + b.phase) * b.ampX;
          const yPx = b.baseY + Math.cos(tickNow * 1.8 + b.phase) * b.ampY;
          const isFlying = flyingId === b.id;
          const isWobble = wobbleId === b.id;
          const fx = `${(50 - xPct) * 3.2}px`;
          const fy = `${335 - yPx}px`;

          return (
            <button
              key={b.id}
              type="button"
              data-testid={b.isTarget ? "garden-target" : "garden-decoy"}
              onClick={() => handleTap(b)}
              disabled={locked}
              style={
                {
                  left: `${xPct}%`,
                  top: `${yPx}px`,
                  transform: "translateX(-50%)",
                  backgroundColor: pal.bg,
                  borderColor: pal.border,
                  boxShadow: `0 8px 18px rgba(0,0,0,0.12), inset 0 4px 0 ${pal.ring}`,
                  "--fx": fx,
                  "--fy": fy,
                } as React.CSSProperties
              }
              className={`absolute z-20 flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 touch-manipulation active:scale-95 ${
                isFlying ? "arcade-fly-to-morli" : isWobble ? "arcade-wobble" : ""
              }`}
            >
              <span className="text-4xl leading-none">{b.emoji}</span>
              <span className="mt-1 max-w-[78px] truncate text-[10px] font-extrabold text-ink">
                {b.en}
              </span>
            </button>
          );
        })}

        {/* Expressive Custom SVG Morli Peacock Mascot at Bottom-Center */}
        <div
          className={`pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 ${
            dancing ? "arcade-peacock-dance" : ""
          }`}
        >
          <svg viewBox="0 0 180 140" className="h-32 w-40 drop-shadow-md">
            {/* Rainbow Tail Feathers — Fan out wider & brighter when dancing! */}
            <g
              style={{
                transformOrigin: "90px 104px",
                transform: dancing ? "scale(1.16)" : "scale(0.84)",
                transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            >
              {[-52, -32, -12, 12, 32, 52].map((deg, idx) => {
                const colors = GARDEN_FEATHER_COLORS[featherStyle] ?? GARDEN_FEATHER_COLORS["feather-royal"];
                return (
                  <g key={deg} transform={`rotate(${deg} 90 104)`}>
                    <ellipse cx="90" cy="48" rx="13" ry="38" fill={colors[idx]} opacity="0.92" />
                    <circle cx="90" cy="28" r="8" fill="#fde047" />
                    <circle cx="90" cy="28" r="4.5" fill="#1d4ed8" />
                  </g>
                );
              })}
            </g>
            {/* Peacock Body */}
            <ellipse cx="90" cy="102" rx="26" ry="28" fill="#0284c7" />
            <ellipse cx="90" cy="106" rx="16" ry="18" fill="#38bdf8" />
            {/* Neck & Head */}
            <circle cx="90" cy="66" r="18" fill="#0284c7" />
            {/* Royal Crest */}
            <line x1="84" y1="48" x2="80" y2="38" stroke="#0284c7" strokeWidth="2.5" />
            <line x1="90" y1="47" x2="90" y2="35" stroke="#0284c7" strokeWidth="2.5" />
            <line x1="96" y1="48" x2="100" y2="38" stroke="#0284c7" strokeWidth="2.5" />
            <circle cx="80" cy="36" r="3" fill="#fde047" />
            <circle cx="90" cy="33" r="3.5" fill="#fde047" />
            <circle cx="100" cy="36" r="3" fill="#fde047" />
            {/* Cute Expressive Eyes */}
            <circle cx="83" cy="64" r="4.5" fill="#ffffff" />
            <circle cx="97" cy="64" r="4.5" fill="#ffffff" />
            <circle cx="84" cy="64" r="2.3" fill="#0f172a" />
            <circle cx="98" cy="64" r="2.3" fill="#0f172a" />
            {/* Happy Beak */}
            <polygon points="86,71 94,71 90,79" fill="#f59e0b" />
            {/* Rosy Cheeks */}
            <circle cx="77" cy="70" r="3" fill="#fb7185" opacity="0.7" />
            <circle cx="103" cy="70" r="3" fill="#fb7185" opacity="0.7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
