"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { STICKERS, STICKER_BY_ID, STICKER_LINES, STICKER_PAGES } from "@/content/stickers";
import type { KidProgress } from "@/content/types";
import {
  getNextSticker,
  getOwnedStickers,
  getStickerEarnedToday,
  isDailyGoalDone,
} from "@/lib/progress";
import { playVictoryFanfare } from "@/lib/sfx";
import { say } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { StickerPicture } from "./StickerArt";
import { Button } from "./ui/button";
import { BONUS_PAGES } from "@/content/milestones";
import { getNextBonusPage, getUnlockedBonusPages, getWeekStickerDays } from "@/lib/milestones";
import { WEEKLY_STICKER_GOAL } from "@/content/milestones";
import type { BonusPage } from "@/content/milestones";
import { BonusPagesSection, BonusPageViewer } from "./BonusPages";

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  color: ["#ffc800", "#ff6b9d", "#1cb0f6", "#58cc02", "#ce82ff", "#ff9600"][i % 6],
  delay: ((i * 13) % 10) / 10,
  dur: 2.2 + ((i * 7) % 5) / 4,
}));

/** Home card: today's sticker goal, streak, and a door into the album. */
export function DailyStickerCard({
  progress,
  streakDays,
  onOpenAlbum,
  onStart,
}: {
  progress: KidProgress;
  streakDays: number;
  onOpenAlbum: () => void;
  onStart: () => void;
}) {
  const done = isDailyGoalDone(progress);
  const earned = getStickerEarnedToday(progress);
  const next = getNextSticker(progress);
  const owned = getOwnedStickers(progress).length;
  const preview = done ? earned : next;
  return (
    <div
      data-testid="daily-sticker-card"
      className="rounded-3xl border-2 border-[#f6d58a] bg-gradient-to-br from-[#fff9e8] via-white to-[#f3fbff] p-4 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenAlbum}
          aria-label="Open sticker album"
          data-testid="daily-sticker-preview"
          className="relative shrink-0 touch-manipulation active:scale-95"
        >
          {preview ? (
            <StickerPicture sticker={preview} locked={!done} className={`h-[72px] w-[72px] ${done ? "sticker-pop" : "sticker-wiggle"}`} />
          ) : (
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#fff3c4] text-4xl">🏆</div>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#d97d00]">Today&apos;s sticker goal</div>
          <div className="text-base font-extrabold leading-tight text-ink" data-testid="daily-sticker-status">
            {done
              ? earned
                ? `You earned the ${earned.en} sticker!`
                : "Album complete! Great learning today!"
              : "Finish 1 lesson to earn a sticker"}
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#f1e6c8]">
              <div
                className="h-full rounded-full bg-[#ffc800] transition-all duration-500"
                style={{ width: done ? "100%" : "8%" }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#9a6b00]">{done ? "1/1" : "0/1"}</span>
          </div>
          <div className="mt-1 text-xs font-bold text-[#9a4d00]">
            🔥 {streakDays} day{streakDays === 1 ? "" : "s"} streak
            {done && next ? " · Next sticker tomorrow!" : ""}
          </div>
        </div>
      </div>
      {/* v6.9 weekly album goal + next bonus page */}
      <WeeklyGoalRow progress={progress} onOpenAlbum={onOpenAlbum} />
      <div className="mt-3 flex gap-2">
        {!done && (
          <Button size="md" onClick={onStart} className="flex-1 uppercase tracking-wider" data-testid="daily-sticker-start">
            Start
          </Button>
        )}
        <Button
          size="md"
          variant="paper"
          onClick={onOpenAlbum}
          className="flex-1 uppercase tracking-wider"
          data-testid="open-sticker-album"
        >
          📒 Album {owned}/{STICKERS.length}
        </Button>
      </div>
    </div>
  );
}

/** v6.9: this week's sticker days (goal 3) and the next bonus page, in one slim row. */
export function WeeklyGoalRow({ progress, onOpenAlbum }: { progress: KidProgress; onOpenAlbum: () => void }) {
  const days = Math.min(getWeekStickerDays(progress), WEEKLY_STICKER_GOAL);
  const next = getNextBonusPage(progress);
  const open = getUnlockedBonusPages(progress).length;
  return (
    <button
      type="button"
      onClick={onOpenAlbum}
      data-testid="weekly-goal-row"
      className="mt-3 flex w-full items-center gap-2 rounded-2xl bg-white/80 px-3 py-2 text-left touch-manipulation active:scale-[0.99]"
    >
      <span className="flex shrink-0 gap-0.5" aria-label={`${days} of ${WEEKLY_STICKER_GOAL} sticker days this week`}>
        {Array.from({ length: WEEKLY_STICKER_GOAL }, (_, i) => (
          <span key={i} className={`text-base ${i < days ? "" : "opacity-30 grayscale"}`} aria-hidden>
            🌟
          </span>
        ))}
      </span>
      <span className="min-w-0 flex-1 text-[11px] font-extrabold leading-tight text-[#9a6b00]" data-testid="weekly-goal-text">
        {days >= WEEKLY_STICKER_GOAL ? "Week star earned!" : `This week: ${days}/${WEEKLY_STICKER_GOAL} sticker days`}
        <span className="block font-bold text-soft" data-testid="next-bonus-text">
          {next
            ? `${next.left} more sticker${next.left === 1 ? "" : "s"} to open ${next.page.title}`
            : `All ${BONUS_PAGES.length} bonus pages open!`}
          {open > 0 && next ? ` · ${open} open` : ""}
        </span>
      </span>
    </button>
  );
}

/** Full sticker album: 4 pages of original stickers. Tap an earned sticker to hear its Gujarati word. */
export function StickerAlbumModal({ progress, onClose }: { progress: KidProgress; onClose: () => void }) {
  const [viewPage, setViewPage] = useState<BonusPage | null>(null);
  const owned = new Set(getOwnedStickers(progress));
  const next = getNextSticker(progress);
  const days = Object.keys(progress.stickerDays ?? {}).length;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" role="dialog" aria-modal="true" aria-label="Sticker album">
      <div
        data-testid="sticker-album"
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#fffaf0] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b-2 border-[#f1e2bd] bg-white px-4 py-3">
          <div>
            <div className="text-lg font-extrabold text-ink">📒 Morli&apos;s Sticker Album</div>
            <div className="text-xs font-bold text-soft" data-testid="sticker-album-count">
              {owned.size} of {STICKERS.length} stickers · {days} day{days === 1 ? "" : "s"} of learning
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sticker album"
            data-testid="close-sticker-album"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-4 pb-6 pt-3">
          <p className="mb-3 rounded-2xl bg-[#fff3c4] px-3 py-2 text-center text-xs font-bold text-[#8a5a00]">
            Finish one lesson, story, letter practice, or game each day to earn the next sticker. Tap a sticker to hear its word!
          </p>
          <BonusPagesSection progress={progress} onOpenPage={setViewPage} />
          {STICKER_PAGES.map((page) => (
            <section key={page} className="mb-4">
              <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wider text-[#9a6b00]">{page}</h3>
              <div className="grid grid-cols-3 gap-3">
                {STICKERS.filter((s) => s.page === page).map((s) => {
                  const have = owned.has(s.id);
                  const isNext = next?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-testid={`sticker-${s.id}`}
                      data-owned={have ? "true" : "false"}
                      onClick={() => {
                        if (have) void say(s.gu);
                      }}
                      className={`flex flex-col items-center rounded-2xl border-2 p-2 touch-manipulation ${
                        have ? "border-[#f6d58a] bg-white shadow-[0_3px_0_#f1e2bd] active:translate-y-0.5" : "border-dashed border-[#d6d9de] bg-[#f6f7f9]"
                      } ${isNext ? "ring-4 ring-[#ffd666]" : ""}`}
                    >
                      <StickerPicture sticker={s} locked={!have} className="h-[76px] w-[76px]" />
                      {have ? (
                        <>
                          <span className="gu mt-1 text-lg font-extrabold leading-tight text-ink">{s.gu}</span>
                          <span className="text-[11px] font-bold text-soft">
                            {s.latin} · {s.en}
                          </span>
                        </>
                      ) : (
                        <span className="mt-1 text-[11px] font-extrabold text-soft">{isNext ? "Next up!" : "Coming soon"}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
      {viewPage && <BonusPageViewer page={viewPage} progress={progress} onClose={() => setViewPage(null)} />}
    </div>
  );
}

/** Celebration when today's sticker is earned: peacock dance, confetti, chime, and a Chirp 3 HD line. */
export function StickerCelebration({
  stickerId,
  progress,
  featherStyle,
  onClose,
  onOpenAlbum,
}: {
  stickerId: string;
  progress: KidProgress;
  featherStyle?: string;
  onClose: () => void;
  onOpenAlbum: () => void;
}) {
  const sticker = STICKER_BY_ID[stickerId];
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOpened(true), 650);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!opened || !sticker) return;
    playVictoryFanfare();
    void say(STICKER_LINES.newSticker).then(() => say(sticker.gu));
  }, [opened, sticker]);
  if (!sticker) return null;
  const owned = getOwnedStickers(progress).length;
  const next = getNextSticker(progress);
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1e2a4a]/55 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="New sticker"
      data-testid="sticker-celebration"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {opened &&
          CONFETTI.map((c, i) => (
            <span
              key={i}
              className="arcade-confetti absolute -top-3 h-3 w-2 rounded-sm"
              style={{ left: `${c.left}%`, backgroundColor: c.color, animationDelay: `${c.delay}s`, ["--dur" as string]: `${c.dur}s` }}
            />
          ))}
      </div>
      <div className="sticker-pop relative w-full max-w-sm rounded-3xl border-4 border-[#ffd666] bg-white px-5 pb-5 pt-4 text-center shadow-2xl">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#d97d00]">Daily goal complete!</div>
        <div className="relative mx-auto mt-1 flex h-44 items-end justify-center">
          <Mascot mood="celebrate" featherStyle={featherStyle} className="absolute left-0 top-6 h-24 w-28 sticker-dance" />
          {!opened ? (
            <div className="sticker-wiggle mb-2 flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd666] to-[#ff9600] text-6xl shadow-lg" aria-hidden>
              🎁
            </div>
          ) : (
            <button type="button" onClick={() => void say(sticker.gu)} aria-label={`Hear ${sticker.en}`} className="mb-1">
              <StickerPicture sticker={sticker} className="sticker-pop h-36 w-36 drop-shadow-lg" />
            </button>
          )}
        </div>
        {opened ? (
          <>
            <div className="gu text-3xl font-extrabold text-ink">{sticker.gu}</div>
            <div className="text-sm font-bold text-soft">
              {sticker.latin} · {sticker.en}
            </div>
            <div className="mt-1 text-sm font-extrabold text-[#1488c4]" data-testid="sticker-celebration-count">
              Sticker {owned} of {STICKERS.length} in your album!
            </div>
            <div className="mt-3 rounded-2xl bg-[#f3fbff] px-3 py-2 text-sm font-bold text-[#14608a]" data-testid="celebration-tomorrow">
              {next ? "Come back tomorrow for your next sticker! 🌙" : "You filled the whole album! 🏆"}
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="paper" onClick={onOpenAlbum} className="flex-1 uppercase tracking-wider" data-testid="celebration-album-btn">
                See Album
              </Button>
              <Button onClick={onClose} className="flex-1 uppercase tracking-wider" data-testid="celebration-continue-btn">
                Continue
              </Button>
            </div>
          </>
        ) : (
          <div className="mt-2 text-base font-extrabold text-ink">Opening your sticker...</div>
        )}
      </div>
    </div>
  );
}

/** Finish-screen teaser: today's sticker (if earned) and a gentle "come back tomorrow" note. */
export function TomorrowTeaser({ progress }: { progress: KidProgress }) {
  const done = isDailyGoalDone(progress);
  const earned = getStickerEarnedToday(progress);
  const next = getNextSticker(progress);
  const owned = getOwnedStickers(progress).length;
  return (
    <div
      data-testid="tomorrow-teaser"
      className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#cfe9fb] bg-[#f3fbff] p-3 text-left"
    >
      {earned ? (
        <StickerPicture sticker={earned} className="h-14 w-14 shrink-0" />
      ) : next ? (
        <StickerPicture sticker={next} locked className="h-14 w-14 shrink-0 sticker-wiggle" />
      ) : (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#fff3c4] text-3xl">🏆</div>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-sm font-extrabold text-ink">
          {done
            ? earned
              ? `Today's sticker: ${earned.en}!`
              : "Today's goal done!"
            : "Finish a lesson today to earn a sticker"}
        </div>
        <div className="text-xs font-bold text-[#14608a]">
          {next
            ? done
              ? "Come back tomorrow for your next sticker! 🌙"
              : "A new sticker is waiting for you."
            : "Your album is full. Come back tomorrow to play with Morli! 🌙"}
        </div>
        <div className="text-[11px] font-bold text-soft">
          📒 {owned}/{STICKERS.length} stickers
        </div>
      </div>
      <button
        type="button"
        onClick={() => void say(STICKER_LINES.comeBack)}
        aria-label="Hear: come back tomorrow"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-lg shadow"
      >
        🔊
      </button>
    </div>
  );
}
