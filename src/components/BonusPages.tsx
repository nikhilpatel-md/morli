"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { BONUS_PAGES, MILESTONE_LINES, WEEKLY_STICKER_GOAL, type BonusPage } from "@/content/milestones";
import { STICKER_BY_ID, STICKER_LINES } from "@/content/stickers";
import type { KidProgress } from "@/content/types";
import {
  getNextBonusPage,
  getUnlockedBonusPages,
  getWeekStars,
  type MilestoneEvent,
} from "@/lib/milestones";
import { getEquippedShop } from "@/lib/progress";
import { playVictoryFanfare } from "@/lib/sfx";
import { say } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { Art } from "./StickerArt";
import { Button } from "./ui/button";

const SPOTS: [number, number][] = [
  [58, 128],
  [128, 142],
  [200, 142],
  [268, 126],
  [92, 72],
  [236, 70],
  [164, 62],
  [300, 160],
];

function SceneBackground({ page }: { page: BonusPage }) {
  const night = page.scene !== "garden";
  return (
    <g>
      <defs>
        <linearGradient id={`bonus-sky-${page.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={page.sky[0]} />
          <stop offset="100%" stopColor={page.sky[1]} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="190" fill={`url(#bonus-sky-${page.id})`} />
      {page.scene === "garden" && (
        <g>
          <circle cx="284" cy="32" r="18" fill="#ffd84d" />
          <ellipse cx="60" cy="30" rx="26" ry="10" fill="#ffffff" opacity="0.9" />
          <ellipse cx="150" cy="22" rx="20" ry="8" fill="#ffffff" opacity="0.8" />
        </g>
      )}
      {night &&
        [
          [20, 18],
          [70, 40],
          [120, 14],
          [180, 30],
          [230, 16],
          [300, 44],
          [40, 70],
          [290, 80],
        ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill="#fff6c2" opacity="0.9" />)}
      {page.scene === "festival" && (
        <g>
          <path d="M0 26 Q80 50 160 26 T320 26" stroke="#ffd166" strokeWidth="2" fill="none" />
          {[30, 75, 120, 165, 210, 255, 300].map((x, i) => (
            <path key={x} d={`M${x - 6} ${30 + (i % 2) * 6} L${x + 6} ${30 + (i % 2) * 6} L${x} ${44 + (i % 2) * 6} Z`} fill={["#ff6b9d", "#ffd166", "#6ee7c8", "#ff9600"][i % 4]} />
          ))}
        </g>
      )}
      {page.scene === "starry" && <circle cx="262" cy="40" r="16" fill="#fff3b0" />}
      <ellipse cx="160" cy="196" rx="200" ry="52" fill={page.ground} />
      {page.scene === "garden" && (
        <g>
          {[24, 150, 300].map((x) => (
            <g key={x}>
              <circle cx={x} cy="176" r="4" fill="#ff8fb1" />
              <circle cx={x + 8} cy="182" r="3" fill="#fff" />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** A bonus album page scene. Tap a sticker in the scene to hear its Gujarati word. */
export function BonusSceneView({ page, locked = false, className }: { page: BonusPage; locked?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 320 190"
      className={className}
      role="img"
      aria-label={locked ? `Locked bonus page: ${page.title}` : `${page.title} bonus page`}
      data-testid={`bonus-scene-${page.id}`}
    >
      <SceneBackground page={page} />
      {page.items.map((id, i) => {
        const s = STICKER_BY_ID[id];
        if (!s) return null;
        const [x, y] = SPOTS[i % SPOTS.length];
        const size = i < 4 ? 62 : 52;
        return (
          <g
            key={id}
            transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`}
            onClick={() => {
              if (!locked) void say(s.gu);
            }}
            style={{ cursor: locked ? "default" : "pointer" }}
            opacity={locked ? 0.35 : 1}
          >
            <circle cx="50" cy="50" r="47" fill="#ffffff" opacity="0.95" />
            <circle cx="50" cy="50" r="43" fill={locked ? "#d1d5db" : s.colors[1]} />
            <g style={locked ? { filter: "brightness(0)" } : undefined}>
              <Art art={s.art} />
            </g>
          </g>
        );
      })}
      {locked && (
        <g>
          <circle cx="160" cy="95" r="24" fill="#ffffff" opacity="0.92" />
          <text x="160" y="104" textAnchor="middle" fontSize="26">
            🔒
          </text>
        </g>
      )}
    </svg>
  );
}

/** Bonus pages section inside the sticker album, plus the week stars collected. */
export function BonusPagesSection({ progress, onOpenPage }: { progress: KidProgress; onOpenPage: (page: BonusPage) => void }) {
  const unlocked = new Set(getUnlockedBonusPages(progress).map((p) => p.id));
  const next = getNextBonusPage(progress);
  const stars = getWeekStars(progress).length;
  return (
    <section className="mb-4" data-testid="bonus-pages-section">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#9a6b00]">Bonus Pages</h3>
        <span className="text-xs font-extrabold text-[#9a6b00]" data-testid="bonus-pages-count">
          {unlocked.size} of {BONUS_PAGES.length} open
        </span>
      </div>
      <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white px-3 py-2" data-testid="week-stars-row">
        <span className="text-xl" aria-hidden>
          🌟
        </span>
        <span className="text-xs font-bold text-ink">
          Week stars: <strong>{stars}</strong>
          <span className="block text-[11px] font-semibold text-soft">Earn a sticker on {WEEKLY_STICKER_GOAL} days in one week.</span>
        </span>
        <span className="ml-auto flex gap-0.5 text-base" aria-hidden>
          {Array.from({ length: Math.min(stars, 6) }, (_, i) => (
            <span key={i}>🌟</span>
          ))}
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {BONUS_PAGES.map((page) => {
          const open = unlocked.has(page.id);
          const isNext = next?.page.id === page.id;
          return (
            <button
              key={page.id}
              type="button"
              data-testid={`bonus-page-${page.id}`}
              data-open={open ? "true" : "false"}
              onClick={() => {
                if (open) onOpenPage(page);
              }}
              className={`overflow-hidden rounded-2xl border-2 text-left touch-manipulation ${
                open ? "border-[#f6d58a] bg-white shadow-[0_3px_0_#f1e2bd] active:translate-y-0.5" : "border-dashed border-[#d6d9de] bg-[#f6f7f9]"
              } ${isNext ? "ring-4 ring-[#ffd666]" : ""}`}
            >
              <BonusSceneView page={page} locked={!open} className="block w-full" />
              <div className="flex items-center justify-between px-3 py-2">
                <span>
                  <span className="block text-sm font-extrabold text-ink">{page.title}</span>
                  {open ? (
                    <span className="gu block text-sm font-bold text-soft">{page.gu}</span>
                  ) : (
                    <span className="block text-xs font-bold text-soft">
                      {isNext && next ? `${next.left} more sticker${next.left === 1 ? "" : "s"} to open` : `Opens at ${page.at} stickers`}
                    </span>
                  )}
                </span>
                <span className="rounded-full bg-[#fff3c4] px-2 py-0.5 text-[11px] font-extrabold text-[#8a5a00]">{page.at} 📒</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** Full-screen view of one opened bonus page, with Morli dancing. */
export function BonusPageViewer({ page, progress, onClose }: { page: BonusPage; progress: KidProgress; onClose: () => void }) {
  useEffect(() => {
    void say(page.gu);
  }, [page]);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1e2a4a]/60 px-4" role="dialog" aria-modal="true" aria-label={page.title} data-testid="bonus-page-viewer">
      <div className="sticker-pop relative w-full max-w-md overflow-hidden rounded-3xl border-4 border-[#ffd666] bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bonus page"
          data-testid="close-bonus-page"
          className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="relative">
          <BonusSceneView page={page} className="block w-full" />
          <Mascot mood="cheer" featherStyle={getEquippedShop(progress).feather} className="pointer-events-none absolute bottom-0 left-1 h-14 w-16" />
        </div>
        <div className="px-4 pb-4 pt-3 text-center">
          <div className="text-lg font-extrabold text-ink">{page.title}</div>
          <button type="button" onClick={() => void say(page.gu)} className="gu text-xl font-extrabold text-[#9a6b00]">
            {page.gu} 🔊
          </button>
          <div className="mt-1 text-xs font-bold text-soft">Tap a sticker to hear its word!</div>
        </div>
      </div>
    </div>
  );
}

const CONFETTI = Array.from({ length: 30 }, (_, i) => ({
  left: (i * 37) % 100,
  color: ["#ffc800", "#ff6b9d", "#1cb0f6", "#58cc02", "#ce82ff", "#ff9600"][i % 6],
  delay: ((i * 13) % 10) / 10,
  dur: 2.2 + ((i * 7) % 5) / 4,
}));

/** Celebration for a newly opened bonus page (Morli dance) or a new week star. */
export function MilestoneCelebration({
  event,
  progress,
  onClose,
  onSeePage,
}: {
  event: MilestoneEvent;
  progress: KidProgress;
  onClose: () => void;
  onSeePage: (page: BonusPage) => void;
}) {
  const featherStyle = getEquippedShop(progress).feather;
  const line = event.kind === "page" ? MILESTONE_LINES.newPage : MILESTONE_LINES.weekStar;
  useEffect(() => {
    playVictoryFanfare();
    void say(line).then(() => say(event.kind === "page" ? event.page.gu : STICKER_LINES.comeBack));
  }, [line, event]);
  const stars = getWeekStars(progress).length;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1e2a4a]/55 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={event.kind === "page" ? "New bonus page" : "Week star"}
      data-testid="milestone-celebration"
      data-kind={event.kind}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="arcade-confetti absolute -top-3 h-3 w-2 rounded-sm"
            style={{ left: `${c.left}%`, backgroundColor: c.color, animationDelay: `${c.delay}s`, ["--dur" as string]: `${c.dur}s` }}
          />
        ))}
      </div>
      <div className="sticker-pop relative w-full max-w-sm overflow-hidden rounded-3xl border-4 border-[#ffd666] bg-white pb-5 text-center shadow-2xl">
        {event.kind === "page" ? (
          <>
            <div className="relative">
              <BonusSceneView page={event.page} className="block w-full" />
              <Mascot mood="celebrate" featherStyle={featherStyle} className="sticker-dance pointer-events-none absolute bottom-0 left-1 h-16 w-[72px]" />
            </div>
            <div className="px-5 pt-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#d97d00]">Bonus page opened!</div>
              <div className="text-xl font-extrabold text-ink" data-testid="milestone-title">
                {event.page.title}
              </div>
              <div className="gu text-2xl font-extrabold text-[#9a6b00]">{event.page.gu}</div>
              <div className="mt-1 text-sm font-bold text-[#1488c4]">{event.page.at} stickers collected by learning!</div>
            </div>
          </>
        ) : (
          <div className="px-5 pt-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#d97d00]">Weekly album goal done!</div>
            <div className="relative mx-auto mt-1 flex h-40 items-end justify-center">
              <Mascot mood="celebrate" featherStyle={featherStyle} className="sticker-dance h-32 w-36" />
              <span className="sticker-pop absolute right-10 top-0 text-6xl" aria-hidden>
                🌟
              </span>
            </div>
            <div className="text-xl font-extrabold text-ink" data-testid="milestone-title">
              You earned a week star!
            </div>
            <div className="gu mt-1 text-2xl font-extrabold text-[#9a6b00]">{MILESTONE_LINES.weekStar}</div>
            <div className="mt-1 text-sm font-bold text-[#1488c4]" data-testid="week-star-count">
              {stars} week star{stars === 1 ? "" : "s"} in your album
            </div>
          </div>
        )}
        <div className="mx-5 mt-3 rounded-2xl bg-[#f3fbff] px-3 py-2 text-sm font-bold text-[#14608a]">
          {event.kind === "page" ? "Come back tomorrow to keep filling your album! 🌙" : "A new weekly goal starts on Monday! 🌙"}
        </div>
        <div className="mx-5 mt-4 flex gap-2">
          {event.kind === "page" && (
            <Button variant="paper" onClick={() => onSeePage(event.page)} className="flex-1 uppercase tracking-wider" data-testid="milestone-see-page-btn">
              See Page
            </Button>
          )}
          <Button onClick={onClose} className="flex-1 uppercase tracking-wider" data-testid="milestone-continue-btn">
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
