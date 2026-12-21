"use client";

import { Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import type { MemoryCard } from "@/lib/arcade";
import { celebrateCorrect } from "@/lib/praise";
import { playCardFlip, playGentleBoing, playPairMatch } from "@/lib/sfx";
import { say } from "@/lib/speech";

export function MemoryFlipGame({
  cards,
  young,
  onProgress,
  onFinish,
}: {
  cards: MemoryCard[];
  young: boolean;
  onProgress: (matchedPairs: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const totalPairs = Math.max(1, Math.floor(cards.length / 2));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [flips, setFlips] = useState(0);
  const [justMatchedPair, setJustMatchedPair] = useState<string | null>(null);
  const [praiseText, setPraiseText] = useState<string | null>(null);

  const lockRef = useRef(false);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mistakesRef = useRef(0);

  function handleCardTap(card: MemoryCard) {
    if (lockRef.current) return;
    if (flippedIds.includes(card.uid) || matchedPairs.includes(card.pairId)) return;

    playCardFlip();
    say(card.sayText);
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setFlips((f) => f + 1);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      if (first && first.pairId === card.pairId) {
        comboRef.current += 1;
        const nextMatched = [...matchedPairs, card.pairId];
        setMatchedPairs(nextMatched);
        setJustMatchedPair(card.pairId);
        scoreRef.current += 30 + Math.min(comboRef.current - 1, 3) * 10;
        onProgress(nextMatched.length, scoreRef.current, comboRef.current);

        playPairMatch();
        const praise = celebrateCorrect();
        setPraiseText(praise.gu);

        window.setTimeout(() => {
          setFlippedIds([]);
          setJustMatchedPair(null);
          setPraiseText(null);
          if (nextMatched.length >= totalPairs) {
            onFinish(scoreRef.current, mistakesRef.current);
          }
        }, 680);
      } else {
        lockRef.current = true;
        comboRef.current = 0;
        mistakesRef.current += 1;
        playGentleBoing();
        window.setTimeout(() => {
          setFlippedIds([]);
          lockRef.current = false;
        }, 820);
      }
    }
  }

  return (
    <div className="flex flex-col gap-3" data-testid="memory-flip-arena">
      {/* Status Header */}
      <div className="flex items-center justify-between rounded-2xl border-2 border-[#e9d5ff] bg-white px-3.5 py-2.5 shadow-sm">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#9333ea]">
            Memory Flip · જોડી શોધો
          </div>
          <div className="text-sm font-extrabold text-ink">
            {matchedPairs.length} of {totalPairs} pairs matched
          </div>
        </div>
        <div className="rounded-full bg-[#f3e8ff] px-3 py-1 text-xs font-extrabold text-[#7e22ce]">
          {flips} {flips === 1 ? "flip" : "flips"}
        </div>
      </div>

      {/* Playful Pastel Felt Game Table */}
      <div
        className="relative rounded-3xl border-4 border-[#d8b4fe] p-3.5 shadow-md select-none"
        style={{
          background:
            "radial-gradient(circle at 50% 25%, #f5f3ff 0%, #ede9fe 58%, #ddd6fe 100%)",
        }}
      >
        {praiseText && (
          <div className="pointer-events-none absolute top-2 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white/95 px-4 py-1 text-sm font-extrabold text-[#7e22ce] shadow-md">
            ✨ {praiseText}
          </div>
        )}

        <div className={`grid gap-2.5 ${young ? "grid-cols-3" : "grid-cols-3"}`}>
          {cards.map((card) => {
            const isMatched = matchedPairs.includes(card.pairId);
            const isOpen = flippedIds.includes(card.uid) || isMatched;
            const isJustMatched = justMatchedPair === card.pairId;

            return (
              <button
                key={card.uid}
                type="button"
                data-testid={`memory-card-${card.pairId}`}
                onClick={() => handleCardTap(card)}
                className="arcade-perspective h-28 w-full touch-manipulation focus:outline-none active:scale-95"
              >
                <div className={`arcade-flip-inner ${isOpen ? "is-flipped" : ""}`}>
                  {/* Card Back — Vibrant Mandala / Peacock Feather Pattern */}
                  <div
                    className="arcade-flip-face flex flex-col items-center justify-center rounded-2xl border-2 border-b-4 border-[#7e22ce] shadow-sm"
                    style={{
                      background:
                        "linear-gradient(135deg, #a855f7 0%, #7c3aed 55%, #6d28d9 100%)",
                    }}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-[#fde047]/80 bg-white/15">
                      <span className="text-2xl">🦚</span>
                    </div>
                  </div>

                  {/* Card Front — Gujarati Letter or Picture */}
                  <div
                    className={`arcade-flip-face arcade-flip-back flex flex-col items-center justify-center rounded-2xl border-2 border-b-4 p-2 shadow-sm ${
                      isMatched
                        ? "border-[#22c55e] bg-[#f0fdf4]"
                        : "border-[#c084fc] bg-white"
                    }`}
                  >
                    {isJustMatched && (
                      <Sparkles className="absolute top-1.5 right-1.5 h-4 w-4 animate-ping text-[#eab308]" />
                    )}
                    {card.kind === "gu" ? (
                      <span className="gu-text text-3xl font-extrabold text-[#6b21a8]">
                        {card.label}
                      </span>
                    ) : (
                      <span className="text-4xl leading-none">{card.emoji ?? card.label}</span>
                    )}
                    {card.kind === "clue" && (
                      <span className="mt-1 max-w-full truncate text-[10px] font-bold text-soft">
                        {card.label}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
