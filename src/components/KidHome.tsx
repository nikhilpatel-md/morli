"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, Flame, Gamepad2, BookHeart, Sticker, Play, ChevronRight } from "lucide-react";
import { Mascot } from "./Mascot";
import type { KidProgress } from "@/content/types";
import { getCompanionGreeting } from "@/lib/companion";
import { getEquippedShop } from "@/lib/progress";
import { getQuestDay, questsDoneCount, isFeatherEarnedToday } from "@/lib/quests";
import { say } from "@/lib/speech";

/**
 * v7.6: simplified kid home. Morli, the streak, one big "Today's lesson" button,
 * three tiles (Play, Stories, Stickers) and one quiet Grown-ups link.
 */
export function KidHome({
  progress,
  childName,
  childAvatar,
  lessonCode,
  lessonTitle,
  lessonIcon,
  streakDays,
  onStartLesson,
  onPlay,
  onStories,
  onStickers,
  onGrownUps,
}: {
  progress: KidProgress;
  childName: string;
  childAvatar: string;
  lessonCode: string;
  lessonTitle: string;
  lessonIcon: string;
  streakDays: number;
  onStartLesson: () => void;
  onPlay: () => void;
  onStories: () => void;
  onStickers: () => void;
  onGrownUps: () => void;
}) {
  const [now] = useState(() => new Date());
  const { part, mood, greeting, streak } = useMemo(() => getCompanionGreeting(progress, now), [progress, now]);
  const featherStyle = getEquippedShop(progress).feather;
  const questsDone = questsDoneCount(getQuestDay(progress));
  const feather = isFeatherEarnedToday(progress);
  const speak = () => {
    void say(greeting.gu).then(() => say(streak.gu));
  };

  return (
    <div className="min-h-dvh bg-[#f9fafb]" data-testid="kid-home">
      <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-5 pb-6 pt-5">
        {/* Morli greets the child (tap to hear), with the streak beside */}
        <div
          className="flex w-full flex-col items-center gap-2"
          data-testid="companion-greeting"
          data-part={part}
          data-mood={mood}
        >
          <button
            type="button"
            onClick={speak}
            aria-label="Hear Morli say hello"
            data-testid="companion-morli-btn"
            className="flex h-28 w-32 items-center justify-center rounded-[2rem] bg-[#f1fce8] active:scale-95 touch-manipulation"
          >
            <Mascot
              mood={mood === "today" || mood === "keep" ? "cheer" : "idle"}
              featherStyle={featherStyle}
              className="h-24 w-28"
            />
          </button>
          <button
            type="button"
            onClick={speak}
            data-testid="companion-bubble"
            className="text-center touch-manipulation"
          >
            <span className="block text-lg font-extrabold leading-tight text-ink">
              <span aria-hidden>{childAvatar}</span> {greeting.label}, {childName}!
            </span>
            <span className="gu block text-base font-bold text-[#46a302]" data-testid="companion-greeting-gu">
              {greeting.gu}
            </span>
            <span className="sr-only" data-testid="companion-streak-line">
              {streak.gu} {streak.en}
            </span>
          </button>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-full bg-[#fff4e5] px-3 py-1 text-sm font-extrabold text-[#ff9600]"
              title={streak.en}
              data-testid="topbar-streak"
            >
              <Flame className="h-4 w-4 fill-current" />
              {streakDays} day{streakDays === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              onClick={onStickers}
              data-testid="home-quest-line"
              className="inline-flex items-center gap-1 rounded-full bg-[#ebfdf7] px-3 py-1 text-sm font-extrabold text-[#00795c] touch-manipulation"
            >
              <span aria-hidden>🪶</span>
              {feather ? "Feather won today!" : "Quests " + questsDone + "/3"}
            </button>
          </div>
        </div>

        {/* One big Today's lesson button */}
        <button
          type="button"
          data-testid="home-continue-btn"
          onClick={onStartLesson}
          className="flex min-h-[112px] w-full items-center gap-4 rounded-[2rem] border-2 border-b-[6px] border-[#46a302] bg-[#58cc02] px-5 py-4 text-left text-white shadow-sm transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
        >
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-white/20 text-4xl" aria-hidden>
            {lessonIcon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-2xl font-extrabold leading-tight">Today&apos;s lesson</span>
            <span className="block truncate text-sm font-bold text-white/90">
              {lessonCode} · {lessonTitle}
            </span>
          </span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#46a302]">
            <Play className="h-6 w-6 fill-current" />
          </span>
        </button>

        {/* Exactly three tiles */}
        <div className="grid w-full grid-cols-3 gap-3" data-testid="kid-home-tiles">
          <HomeTile id="home-tile-play" label="Play" bg="#fff4e5" border="#ffd699" color="#d97d00" onClick={onPlay}>
            <Gamepad2 className="h-10 w-10" />
          </HomeTile>
          <HomeTile id="home-tile-stories" label="Stories" bg="#f9f1ff" border="#e8c4ff" color="#9b51e0" onClick={onStories}>
            <BookHeart className="h-10 w-10" />
          </HomeTile>
          <HomeTile id="home-tile-stickers" label="Stickers" bg="#fff9e8" border="#f6d58a" color="#c98a00" onClick={onStickers}>
            <Sticker className="h-10 w-10" />
          </HomeTile>
        </div>

        <button
          type="button"
          data-testid="open-parents-btn"
          onClick={onGrownUps}
          aria-label="Grown-ups: parents info and settings"
          className="mt-2 min-h-11 rounded-xl px-4 py-2 text-sm font-bold text-soft underline-offset-2 hover:underline touch-manipulation"
        >
          Grown-ups
        </button>
      </main>
    </div>
  );
}

function HomeTile({
  id,
  label,
  bg,
  border,
  color,
  onClick,
  children,
}: {
  id: string;
  label: string;
  bg: string;
  border: string;
  color: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-testid={id}
      onClick={onClick}
      className="flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-b-[5px] px-2 py-3 active:translate-y-0.5 active:border-b-2 touch-manipulation"
      style={{ backgroundColor: bg, borderColor: border, color }}
    >
      {children}
      <span className="text-base font-extrabold text-ink">{label}</span>
    </button>
  );
}

/** v7.6: slim top bar on the Play, Stories, Stickers and other inner screens. */
export function KidSectionBar({ title, onHome }: { title: string; onHome: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b-2 border-[#e5e7eb] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-2.5">
        <button
          type="button"
          data-testid="kid-home-back"
          onClick={onHome}
          aria-label="Back to home"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] border-b-4 bg-white px-3 py-1.5 text-sm font-extrabold text-ink active:translate-y-0.5 active:border-b-2 touch-manipulation"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </button>
        <h1 className="text-lg font-extrabold text-ink">{title}</h1>
      </div>
    </header>
  );
}

/** v7.6: big shortcut tile used on the Play and Stickers screens. */
export function ShortcutTile({
  id,
  emoji,
  label,
  sub,
  bg,
  border,
  onClick,
}: {
  id: string;
  emoji: ReactNode;
  label: string;
  sub?: string;
  bg: string;
  border: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-testid={id}
      onClick={onClick}
      className="flex min-h-[76px] w-full items-center gap-2 rounded-3xl border-2 border-b-4 px-2.5 py-3 text-left sm:gap-3 sm:px-4 active:translate-y-0.5 active:border-b-2 touch-manipulation"
      style={{ backgroundColor: bg, borderColor: border }}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm sm:h-12 sm:w-12" aria-hidden>
        {emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-extrabold leading-tight text-ink">{label}</span>
        {sub && <span className="block text-xs font-bold text-soft">{sub}</span>}
      </span>
      <ChevronRight className="hidden h-5 w-5 shrink-0 text-soft sm:block" aria-hidden />
    </button>
  );
}
