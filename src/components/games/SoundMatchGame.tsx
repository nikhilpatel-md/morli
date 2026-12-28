"use client";

import { Check, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { itemSpoken } from "@/content/morli";
import type { TeachItem } from "@/content/types";
import { cn } from "@/lib/cn";
import { playPop, playWhoosh } from "@/lib/sfx";
import { say } from "@/lib/speech";

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function SoundMatchGame({
  pool,
  onProgress,
  onFinish,
}: {
  pool: TeachItem[];
  onProgress: (done: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const rounds = useMemo(() => {
    const shuf = shuffle(pool);
    const r1 = shuf.slice(0, 4);
    const r2 = shuf.length >= 8 ? shuf.slice(4, 8) : shuffle(pool).slice(0, 4);
    return [r1, r2];
  }, [pool]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedSoundId, setSelectedSoundId] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);

  const items = rounds[roundIdx] ?? [];
  const rightOrder = useMemo(() => shuffle(items), [items]);

  function handleSoundTap(item: TeachItem) {
    if (matched[item.id]) return;
    setSelectedSoundId(item.id);
    void say(itemSpoken(item));
  }

  function handleLetterTap(item: TeachItem) {
    if (matched[item.id]) return;
    void say(itemSpoken(item));
    if (!selectedSoundId) return;
    if (selectedSoundId === item.id) {
      playPop();
      const nextMatched = { ...matched, [item.id]: true };
      const nextCombo = combo + 1;
      const nextScore = score + 15 + nextCombo * 5;
      setMatched(nextMatched);
      setSelectedSoundId(null);
      setCombo(nextCombo);
      setScore(nextScore);
      const totalMatched = roundIdx * 4 + Object.keys(nextMatched).length;
      onProgress(totalMatched, nextScore, nextCombo);

      if (Object.keys(nextMatched).length === items.length) {
        setTimeout(() => {
          if (roundIdx + 1 < rounds.length) {
            setRoundIdx((r) => r + 1);
            setMatched({});
            setSelectedSoundId(null);
          } else {
            onFinish(nextScore, mistakes);
          }
        }, 550);
      }
    } else {
      playWhoosh();
      setCombo(0);
      setMistakes((m) => m + 1);
      setWrongId(item.id);
      setTimeout(() => setWrongId(null), 420);
    }
  }

  return (
    <div data-testid="game-sound-match" className="flex flex-col gap-4 px-2 py-2">
      <div className="text-center">
        <span className="rounded-full bg-[#f3e8ff] px-3 py-1 text-xs font-extrabold text-[#7c3aed]">
          Round {roundIdx + 1} of {rounds.length}
        </span>
        <p className="mt-1.5 text-sm font-extrabold text-ink">
          Tap a sound bubble, then tap its matching Gujarati tile!
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Sound Bubbles */}
        <div className="flex flex-col gap-2.5">
          {items.map((item, i) => {
            const isDone = Boolean(matched[item.id]);
            const isSel = selectedSoundId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isDone}
                data-testid={`sound-bubble-${i}`}
                onClick={() => handleSoundTap(item)}
                className={cn(
                  "flex h-16 items-center justify-center gap-2 rounded-2xl border-2 font-extrabold transition active:scale-95 touch-manipulation",
                  isDone
                    ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302] opacity-70"
                    : isSel
                    ? "border-[#1cb0f6] bg-[#1cb0f6] text-white shadow-[0_4px_0_#1488c4]"
                    : "border-[#84d8ff] bg-[#eef9ff] text-[#1488c4] shadow-[0_4px_0_#c2e7ff]"
                )}
              >
                {isDone ? <Check className="h-5 w-5" /> : <Volume2 className="h-6 w-6" />}
                <span className="text-xs">{isDone ? "Matched!" : `Sound ${i + 1}`}</span>
              </button>
            );
          })}
        </div>

        {/* Gujarati Letter/Word Tiles */}
        <div className="flex flex-col gap-2.5">
          {rightOrder.map((item) => {
            const isDone = Boolean(matched[item.id]);
            const isWrong = wrongId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isDone}
                data-testid={`sound-tile-${item.id}`}
                onClick={() => handleLetterTap(item)}
                className={cn(
                  "flex h-16 items-center justify-center rounded-2xl border-2 transition active:scale-95 touch-manipulation",
                  isDone
                    ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302] opacity-70"
                    : isWrong
                    ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                    : "border-[#e5e7eb] bg-white text-ink shadow-[0_4px_0_#d1d5db]"
                )}
              >
                <span className={cn("gu font-bold", item.gu.length <= 2 ? "text-3xl" : "text-xl")}>
                  {item.gu}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
