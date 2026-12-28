"use client";

import { useEffect, useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { Mascot } from "./Mascot";
import { WordArt } from "./WordArt";
import { STORY_BEAT_INTRO, STORY_BEATS, type StoryBeat } from "@/content/companion";
import type { KidProgress } from "@/content/types";
import { getCompanionGreeting, getSeenStoryBeats } from "@/lib/companion";
import { getEquippedShop } from "@/lib/progress";
import { say } from "@/lib/speech";
import { playVictoryFanfare } from "@/lib/sfx";

/** v7.3: Morli greets the child by time of day and reacts kindly to their streak. Tap Morli to hear it again. */
export function CompanionGreeting({ progress, childName }: { progress: KidProgress; childName: string }) {
  const [now] = useState(() => new Date());
  const { part, mood, greeting, streak } = useMemo(() => getCompanionGreeting(progress, now), [progress, now]);
  const featherStyle = getEquippedShop(progress).feather;
  const speak = () => {
    void say(greeting.gu).then(() => say(streak.gu));
  };
  return (
    <div
      data-testid="companion-greeting"
      data-part={part}
      data-mood={mood}
      className="flex items-center gap-3 rounded-3xl border-2 border-[#d9f0c7] bg-white px-3 py-2.5 shadow-sm"
    >
      <button
        type="button"
        onClick={speak}
        aria-label="Hear Morli say hello"
        data-testid="companion-morli-btn"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f1fce8] active:scale-95 touch-manipulation"
      >
        <Mascot mood={mood === "today" || mood === "keep" ? "cheer" : "idle"} featherStyle={featherStyle} className="h-12 w-14" />
      </button>
      <button
        type="button"
        onClick={speak}
        data-testid="companion-bubble"
        className="relative min-w-0 flex-1 rounded-2xl border-2 border-[#e5e7eb] bg-[#fbfdf8] px-3 py-2 text-left active:translate-y-0.5 touch-manipulation"
      >
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#46a302]">
          <span aria-hidden>{greeting.emoji}</span>
          <span>
            {greeting.label}, {childName}!
          </span>
          <Volume2 className="ml-auto h-4 w-4 shrink-0 text-[#1cb0f6]" />
        </div>
        <div className="gu text-base font-extrabold leading-snug text-ink" data-testid="companion-greeting-gu">
          {greeting.gu}
        </div>
        <div className="text-xs font-bold text-soft">{greeting.en}</div>
        <div className="mt-1 text-xs font-bold text-[#9a4d00]" data-testid="companion-streak-line">
          <span className="gu">{streak.gu}</span> · {streak.en}
        </div>
      </button>
    </div>
  );
}

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 53) % 100,
  delay: (i % 6) * 0.25,
  dur: 2.4 + (i % 4) * 0.4,
  color: ["#58cc02", "#1cb0f6", "#ffc800", "#ff86c8", "#ff9600"][i % 5],
}));

function StoryBeatArt({ beat, size }: { beat: StoryBeat; size: "sm" | "lg" }) {
  if (beat.artWord) {
    return <WordArt emoji={beat.emoji} gu={beat.artWord} size={size} className={size === "lg" ? "h-[60px] w-[60px]" : "h-[30px] w-[30px]"} />;
  }
  return <>{beat.emoji}</>;
}

/** v7.3: tiny Morli story moment after finishing every lesson in a unit. */
export function StoryBeatCelebration({
  beat,
  progress,
  onClose,
}: {
  beat: StoryBeat;
  progress: KidProgress;
  onClose: () => void;
}) {
  const featherStyle = getEquippedShop(progress).feather;
  useEffect(() => {
    playVictoryFanfare();
    void say(STORY_BEAT_INTRO.gu).then(() => say(beat.gu));
  }, [beat]);
  const index = STORY_BEATS.findIndex((b) => b.levelId === beat.levelId) + 1;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1e2a4a]/55 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Morli's story moment"
      data-testid="story-beat-celebration"
      data-level={beat.levelId}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="arcade-confetti absolute -top-3 h-3 w-2 rounded-sm"
            style={{ left: c.left + "%", backgroundColor: c.color, animationDelay: c.delay + "s", ["--dur" as string]: c.dur + "s" }}
          />
        ))}
      </div>
      <div className="sticker-pop relative w-full max-w-sm overflow-hidden rounded-3xl border-4 border-[#b8e986] bg-white pb-5 text-center shadow-2xl">
        <div
          className="relative flex h-40 items-end justify-center"
          style={{ background: "linear-gradient(180deg, " + beat.scene[0] + ", " + beat.scene[1] + ")" }}
        >
          <Mascot mood="celebrate" featherStyle={featherStyle} className="sticker-dance h-32 w-36" />
          <span className="sticker-pop absolute right-12 top-4 text-6xl" aria-hidden>
            <StoryBeatArt beat={beat} size="lg" />
          </span>
        </div>
        <div className="px-5 pt-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#46a302]">
            Morli&apos;s story · Part {index} of {STORY_BEATS.length}
          </div>
          <div className="text-xl font-extrabold text-ink" data-testid="story-beat-title">
            Unit {beat.levelId + 1} finished: {beat.unitTitle}
          </div>
          <button
            type="button"
            onClick={() => void say(beat.gu)}
            className="mt-2 w-full rounded-2xl bg-[#f3fbff] px-3 py-2 touch-manipulation"
            aria-label="Hear Morli's story"
          >
            <div className="gu text-xl font-extrabold leading-snug text-[#14608a]">{beat.gu}</div>
            <div className="text-xs font-bold text-soft">{beat.latin}</div>
          </button>
          <div className="mt-1 text-sm font-bold text-ink">{beat.en}</div>
        </div>
        <div className="mx-5 mt-4">
          <button
            type="button"
            data-testid="story-beat-close"
            onClick={onClose}
            className="min-h-[52px] w-full rounded-2xl border-b-4 border-[#46a302] bg-[#58cc02] text-base font-extrabold uppercase tracking-wide text-white active:translate-y-0.5 active:border-b-2 touch-manipulation"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

/** v7.3: Morli's story so far, a small shelf of the story moments already unlocked. */
export function StoryShelf({ progress }: { progress: KidProgress }) {
  const seen = getSeenStoryBeats(progress);
  return (
    <div data-testid="story-shelf" className="rounded-3xl border-2 border-[#e5e7eb] bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-ink">📖 Morli&apos;s Story</div>
        <div className="text-xs font-extrabold text-soft" data-testid="story-shelf-count">
          {seen.length} of {STORY_BEATS.length} parts
        </div>
      </div>
      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {STORY_BEATS.map((b, i) => {
          const open = seen.some((s) => s.levelId === b.levelId);
          return (
            <button
              key={b.levelId}
              type="button"
              disabled={!open}
              onClick={() => void say(b.gu)}
              data-testid={"story-shelf-" + b.levelId}
              aria-label={open ? "Story part " + (i + 1) + ": " + b.en : "Story part " + (i + 1) + " opens when Unit " + (b.levelId + 1) + " is finished"}
              className={
                "flex min-h-[56px] flex-col items-center justify-center rounded-2xl border-2 text-2xl touch-manipulation " +
                (open ? "border-[#b8e986] bg-[#f1fce8]" : "border-dashed border-[#e5e7eb] bg-[#f9fafb] opacity-70")
              }
            >
              <span aria-hidden className={open ? "" : "grayscale"}>
                {open ? <StoryBeatArt beat={b} size="sm" /> : "🔒"}
              </span>
              <span className="text-[10px] font-extrabold text-soft">{i + 1}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 text-xs font-bold text-soft">
        {seen.length < STORY_BEATS.length
          ? "Finish every lesson in a unit to hear Morli's next story part!"
          : "You heard all of Morli's story! Shabash!"}
      </div>
    </div>
  );
}
