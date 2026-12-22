"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChoiceRound } from "@/lib/arcade";
import { celebrateCorrect } from "@/lib/praise";
import { playGentleBoing, playWhoosh } from "@/lib/sfx";
import { say } from "@/lib/speech";

const KITE_THEMES = [
  { main: "#ff4b8b", accent: "#fde047", border: "#be185d" },
  { main: "#1cb0f6", accent: "#ffffff", border: "#0369a1" },
  { main: "#22c55e", accent: "#fef08a", border: "#15803d" },
  { main: "#a855f7", accent: "#fbcfe8", border: "#6b21a8" },
];

interface FlyingKite {
  id: string;
  gu: string;
  translit: string;
  isTarget: boolean;
  themeIdx: number;
  x: number; // % 0..100
  baseY: number; // px 48..250
  vx: number; // %/sec
  phase: number;
  ampY: number;
}

const ARENA_H = 440;

/** Counts visible Gujarati characters (ignoring spaces) so labels scale cleanly. */
export function kiteLabelFontSize(gu: string): number {
  const words = gu.trim().split(/\s+/);
  const longest = Math.max(...words.map((w) => [...w].length));
  const total = [...gu.replace(/\s+/g, "")].length;
  if (total <= 2 && longest <= 2) return 24;
  if (longest <= 4 && total <= 6) return 19;
  if (longest <= 7) return 16;
  return 14;
}

/** Only phrases with spaces may wrap (between words), never inside a Gujarati word. */
export function kiteLabelNeedsWrap(gu: string): boolean {
  return /\s/.test(gu.trim()) && [...gu.replace(/\s+/g, "")].length > 7;
}

function spawnKites(round: ChoiceRound): FlyingKite[] {
  const rows = [62, 128, 194, 258];
  return round.options.map((opt, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    return {
      id: `${round.target.gu}-${opt.gu}-${idx}`,
      gu: opt.gu,
      translit: opt.en,
      isTarget: opt.gu === round.target.gu,
      themeIdx: idx % KITE_THEMES.length,
      x: 18 + idx * 21,
      baseY: rows[idx % rows.length],
      vx: dir * (13 + (idx % 3) * 4),
      phase: idx * 1.4,
      ampY: 16 + (idx % 2) * 8,
    };
  });
}

const KITE_STYLE_OVERRIDES: Record<string, { main: string; accent: string; border: string }[]> = {
  "kite-sun": [
    { main: "#f59e0b", accent: "#fef08a", border: "#b45309" },
    { main: "#ea580c", accent: "#fde047", border: "#9a3412" },
    { main: "#eab308", accent: "#ffffff", border: "#a16207" },
    { main: "#f97316", accent: "#fef08a", border: "#c2410c" },
  ],
  "kite-starburst": [
    { main: "#ec4899", accent: "#fbcfe8", border: "#9d174d" },
    { main: "#8b5cf6", accent: "#ede9fe", border: "#5b21b6" },
    { main: "#06b6d4", accent: "#cffafe", border: "#155e75" },
    { main: "#d946ef", accent: "#fae8ff", border: "#86198f" },
  ],
  "kite-peacock": [
    { main: "#0f8f86", accent: "#fde047", border: "#115e59" },
    { main: "#147aaf", accent: "#e0f2fe", border: "#075985" },
    { main: "#2f8f55", accent: "#fef08a", border: "#166534" },
    { main: "#0d9488", accent: "#ccfbf1", border: "#134e4a" },
  ],
};

export function KiteCatchGame({
  rounds,
  young,
  kiteDesign,
  onProgress,
  onFinish,
}: {
  rounds: ChoiceRound[];
  young: boolean;
  kiteDesign?: string;
  onProgress: (roundIdx: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const activeThemes = (kiteDesign && KITE_STYLE_OVERRIDES[kiteDesign]) || KITE_THEMES;
  const [roundIdx, setRoundIdx] = useState(0);
  const [kites, setKites] = useState<FlyingKite[]>(() => (rounds[0] ? spawnKites(rounds[0]) : []));
  const [caughtCount, setCaughtCount] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [reelBurst, setReelBurst] = useState<{ x: number; y: number; points: number } | null>(null);
  const [praiseText, setPraiseText] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mistakesRef = useRef(0);
  const timeRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setKites(spawnKites(round));
    setLocked(false);
    lockedRef.current = false;
    setWobbleId(null);
    const t = window.setTimeout(() => say(round.sayText), 180);
    return () => window.clearTimeout(t);
  }, [roundIdx, round]);

  // Smooth requestAnimationFrame gliding + sine-wave swoop
  useEffect(() => {
    let rafId = 0;
    lastFrameRef.current = null;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = now;
      timeRef.current += dt;

      if (!lockedRef.current) {
        setKites((prev) =>
          prev.map((k) => {
            let nextX = k.x + k.vx * dt;
            let nextVx = k.vx;
            if (nextX > 88) {
              nextX = 88;
              nextVx = -Math.abs(k.vx);
            } else if (nextX < 12) {
              nextX = 12;
              nextVx = Math.abs(k.vx);
            }
            return { ...k, x: nextX, vx: nextVx };
          })
        );
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (!round) return null;

  function handleTap(k: FlyingKite, yPx: number) {
    if (lockedRef.current) return;
    if (k.isTarget) {
      lockedRef.current = true;
      setLocked(true);
      comboRef.current += 1;
      const earned = 25 + Math.min(comboRef.current - 1, 4) * 5;
      scoreRef.current += earned;
      setCaughtCount((c) => c + 1);
      onProgress(roundIdx + 1, scoreRef.current, comboRef.current);

      setReelBurst({ x: k.x, y: yPx + 36, points: earned });
      setKites((prev) => prev.filter((item) => item.id !== k.id));
      playWhoosh();
      const praise = celebrateCorrect();
      setPraiseText(praise.gu);

      window.setTimeout(() => {
        setReelBurst(null);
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
      setWobbleId(k.id);
      playGentleBoing();
      say(round.sayText);
      window.setTimeout(() => setWobbleId(null), 460);
    }
  }

  return (
    <div className="flex flex-col gap-3" data-testid="kite-catch-arena">
      <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#fed7aa] bg-white px-3.5 py-2.5 shadow-sm">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#ea580c]">
            Uttarayan Sky · Round {roundIdx + 1} of {rounds.length}
          </div>
          <div className="text-sm font-extrabold text-ink">
            Catch the kite you hear!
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
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border-b-4 border-[#c2410c] bg-[#f97316] px-3.5 py-2 text-xs font-extrabold text-white active:translate-y-0.5 touch-manipulation"
        >
          <Volume2 className="h-4 w-4" />
          Hear
        </button>
      </div>

      {/* Golden-Hour Uttarayan Sky + Illustrated Gujarati Rooftops */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border-2 border-[#fdba74] shadow-md select-none"
        style={{
          height: ARENA_H,
          background:
            "linear-gradient(180deg, #38bdf8 0%, #7dd3fc 32%, #fde68a 68%, #fb923c 100%)",
        }}
      >
        {/* Warm Uttarayan Sun */}
        <div className="pointer-events-none absolute top-5 left-6 h-12 w-12 rounded-full bg-[#fef08a] shadow-[0_0_28px_10px_rgba(254,240,138,0.75)]" />

        {/* Caught Kites Counter Pill */}
        <div className="pointer-events-none absolute top-3 right-3 z-30 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-[#c2410c] shadow">
          🪁 {caughtCount} Caught
        </div>

        {/* Praise banner */}
        {praiseText && (
          <div className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white/95 px-4 py-1 text-base font-extrabold text-[#ea580c] shadow-md">
            🪁 {praiseText}
          </div>
        )}

        {/* Reel line from Firki when a kite is caught */}
        {reelBurst && (
          <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full">
            <line
              x1={`${reelBurst.x}%`}
              y1={reelBurst.y}
              x2="50%"
              y2={ARENA_H - 36}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
          </svg>
        )}

        {/* Flying Traditional Diamond Kites (પતંગ) */}
        {kites.map((k) => {
          const theme = activeThemes[k.themeIdx % activeThemes.length];
          const yPx = k.baseY + Math.sin(timeRef.current * 2.4 + k.phase) * k.ampY;
          const tilt = k.vx > 0 ? 10 : -10;
          const isWobble = wobbleId === k.id;

          return (
            <button
              key={k.id}
              type="button"
              data-testid={k.isTarget ? "kite-target" : "kite-decoy"}
              onClick={() => handleTap(k, yPx)}
              disabled={locked}
              style={{
                left: `${k.x}%`,
                top: `${yPx}px`,
                transform: `translateX(-50%) rotate(${tilt}deg)`,
              }}
              className={`absolute z-20 flex flex-col items-center touch-manipulation focus:outline-none active:scale-95 ${isWobble ? "arcade-wobble" : ""}`}
            >
              {/* Diamond Patang SVG + Gujarati Letter */}
              <div className="relative flex h-[78px] w-[78px] items-center justify-center">
                <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full drop-shadow-md">
                  <polygon
                    points="40,4 76,40 40,76 4,40"
                    fill={theme.main}
                    stroke={theme.border}
                    strokeWidth="3"
                  />
                  {/* Decorative Uttarayan cross-spar & accent */}
                  <line x1="40" y1="6" x2="40" y2="74" stroke={theme.accent} strokeWidth="2" opacity="0.7" />
                  <path d="M8 40 Q40 22 72 40" fill="none" stroke={theme.accent} strokeWidth="2" opacity="0.7" />
                </svg>
                <span
                  data-testid="kite-label"
                  className="gu relative z-10 inline-flex max-w-[124px] items-center justify-center rounded-xl border-2 bg-white/95 px-1.5 text-center font-extrabold leading-tight text-ink shadow-sm"
                  style={{
                    borderColor: theme.border,
                    fontSize: kiteLabelFontSize(k.gu),
                    whiteSpace: kiteLabelNeedsWrap(k.gu) ? "normal" : "nowrap",
                    wordBreak: "keep-all",
                  }}
                >
                  {k.gu}
                </span>
              </div>
              {/* Waving Ribbon Tail */}
              <svg viewBox="0 0 36 36" className="arcade-sway -mt-2 h-8 w-8 overflow-visible">
                <path
                  d="M18 0 Q26 10 14 20 T22 36"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <polygon points="15,12 22,15 16,18" fill={theme.main} />
                <polygon points="18,24 25,27 19,30" fill={theme.main} />
              </svg>
            </button>
          );
        })}

        {/* Sparkle + Score Burst */}
        {reelBurst && (
          <div
            className="pointer-events-none absolute z-30"
            style={{ left: `${reelBurst.x}%`, top: `${reelBurst.y}px` }}
          >
            {Array.from({ length: 10 }).map((_, i) => {
              const angle = (i / 10) * Math.PI * 2;
              const tx = `${Math.round(Math.cos(angle) * 44)}px`;
              const ty = `${Math.round(Math.sin(angle) * 44)}px`;
              return (
                <span
                  key={i}
                  className="arcade-particle absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fef08a]"
                  style={{ "--tx": tx, "--ty": ty } as React.CSSProperties}
                />
              );
            })}
            <div className="arcade-score-pop absolute -top-4 left-0 whitespace-nowrap text-xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
              +{reelBurst.points} 🪁
            </div>
          </div>
        )}

        {/* Illustrated Gujarati Rooftops & Terraces + Spinning Firki Spool */}
        <svg
          viewBox="0 0 390 105"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full"
        >
          {/* Back skyline */}
          <rect x="0" y="42" width="70" height="63" fill="#c2410c" opacity="0.55" />
          <rect x="80" y="34" width="84" height="71" fill="#ea580c" opacity="0.5" />
          <rect x="230" y="38" width="90" height="67" fill="#c2410c" opacity="0.5" />
          <rect x="330" y="44" width="60" height="61" fill="#9a3412" opacity="0.55" />
          {/* Foreground colorful terrace houses */}
          <rect x="0" y="58" width="115" height="47" fill="#9a3412" />
          <rect x="115" y="66" width="160" height="39" fill="#7c2d12" />
          <rect x="275" y="54" width="115" height="51" fill="#9a3412" />
          {/* Glowing warm windows */}
          <rect x="18" y="72" width="16" height="18" rx="3" fill="#fde047" />
          <rect x="48" y="72" width="16" height="18" rx="3" fill="#fde047" />
          <rect x="296" y="70" width="16" height="18" rx="3" fill="#fde047" />
          <rect x="328" y="70" width="16" height="18" rx="3" fill="#fde047" />
          {/* Festive bunting line */}
          <path d="M0 58 Q195 74 390 54" fill="none" stroke="#fef08a" strokeWidth="1.5" />
        </svg>

        {/* Spinning Firki (ફિરકી) Spool on center terrace */}
        <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center">
          <div className="arcade-spin-slow flex h-11 w-11 items-center justify-center rounded-full border-4 border-[#fde047] bg-[#ec4899] shadow-md">
            <div className="h-3 w-3 rounded-full bg-white" />
          </div>
          <span className="mt-0.5 rounded-full bg-[#7c2d12]/90 px-2 py-0.5 text-[9px] font-extrabold text-[#fef08a]">
            ફિરકી
          </span>
        </div>
      </div>
    </div>
  );
}
