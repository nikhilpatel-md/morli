"use client";

import { Eye, EyeOff, Turtle, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { say, saySlow, voice } from "@/lib/speech";
import type { LatinMode } from "@/lib/progress";

/** Says the text when the card appears (after the first tap has unlocked audio on iPhone). */
export function useAutoSpeak(text: string | undefined, key: string, enabled = true) {
  useEffect(() => {
    if (!text || !enabled) return;
    if (!voice.isUnlocked()) return;
    const id = window.setTimeout(() => void say(text), 260);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);
}

/** Normal + Slow (turtle) audio controls side by side. */
export function AudioPair({
  text,
  compact = false,
  className,
}: {
  text: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        aria-label="Hear normal speed"
        data-say={text}
        onClick={(e) => {
          e.stopPropagation();
          void say(text);
        }}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full bg-peacock font-semibold text-white shadow-[0_4px_0_#0b6e68] transition active:translate-y-0.5 touch-manipulation",
          compact ? "h-11 px-3.5 text-sm" : "min-h-12 px-5 text-base"
        )}
      >
        <Volume2 className={compact ? "h-4 w-4" : "h-5 w-5"} />
        <span>Hear</span>
      </button>
      <button
        type="button"
        aria-label="Hear slowly"
        data-say-slow={text}
        onClick={(e) => {
          e.stopPropagation();
          void saySlow(text);
        }}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#e9cca3] bg-[#fff5e4] font-semibold text-ink shadow-[0_3px_0_#e2be8d] transition active:translate-y-0.5 touch-manipulation",
          compact ? "h-11 px-3 text-sm" : "min-h-12 px-4 text-base"
        )}
      >
        <Turtle className={compact ? "h-4 w-4 text-saffron-deep" : "h-5 w-5 text-saffron-deep"} />
        <span>Slow</span>
      </button>
    </div>
  );
}

/** Smart transliteration display that supports the young track (visible) and the reader track (visible -> tap-to-reveal -> hidden with toggle). */
export function LatinText({
  latin,
  mode,
  className,
}: {
  latin: string;
  mode: LatinMode;
  className?: string;
}) {
  const [revealed, setRevealed] = useState(false);

  if (mode === "visible") {
    return <span className={cn("font-medium text-peacock", className)}>{latin}</span>;
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setRevealed((v) => !v);
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#e8d6bc] bg-[#fffaf0] px-2.5 py-0.5 text-xs font-medium text-soft transition hover:text-ink touch-manipulation",
        className
      )}
    >
      {revealed ? (
        <>
          <EyeOff className="h-3.5 w-3.5 text-peacock" />
          <span className="text-peacock">{latin}</span>
        </>
      ) : (
        <>
          <Eye className="h-3.5 w-3.5" />
          <span>{mode === "peek" ? "Tap to peek" : "Show hint"}</span>
        </>
      )}
    </button>
  );
}
