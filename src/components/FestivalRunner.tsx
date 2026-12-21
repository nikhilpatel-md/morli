"use client";

import { Check, Gem, Sparkles, Volume2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { FestivalEvent, FestivalWord } from "@/content/festivals";
import { cn } from "@/lib/cn";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { say } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { PraiseBadge } from "./PraiseBadge";
import { SpeakCompare } from "./SpeakCompare";
import { Button } from "./ui/button";

type Phase = "learn" | "play" | "done";

export function FestivalRunner({
  festival,
  featherStyle,
  onExit,
  onComplete,
}: {
  festival: FestivalEvent;
  featherStyle?: string;
  onExit: () => void;
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("learn");
  const [selectedWord, setSelectedWord] = useState<FestivalWord>(festival.words[0]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [wrongGu, setWrongGu] = useState<string | null>(null);
  const [praise, setPraise] = useState<Praise | null>(null);
  const [completed, setCompleted] = useState(false);

  const target = festival.words[roundIdx % festival.words.length];

  useEffect(() => {
    if (phase === "play" && target) {
      void say(target.gu);
    }
  }, [phase, roundIdx, target]);

  useEffect(() => {
    if (phase === "done" && !completed) {
      setCompleted(true);
      onComplete();
    }
  }, [phase, completed, onComplete]);

  function handlePick(word: FestivalWord) {
    if (word.gu === target.gu) {
      setWrongGu(null);
      setPraise(celebrateCorrect());
      setTimeout(() => {
        setPraise(null);
        if (roundIdx + 1 < festival.words.length) {
          setRoundIdx((i) => i + 1);
        } else {
          setPhase("done");
        }
      }, 650);
    } else {
      setWrongGu(word.gu);
      void say(word.gu);
      setTimeout(() => {
        setWrongGu(null);
        void say(target.gu);
      }, 750);
    }
  }

  if (phase === "done") {
    return (
      <div
        className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 px-4 py-8 text-center"
        data-testid="festival-complete"
      >
        <Mascot mood="cheer" featherStyle={featherStyle} className="h-32 w-36" />
        <span className="rounded-full bg-[#fff8eb] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#d97d00]">
          {festival.emoji} {festival.name} Celebration!
        </span>
        <h2 className="text-2xl font-extrabold text-ink">{festival.gameTitle} Complete!</h2>
        <p className="gu text-2xl font-extrabold text-[#1488c4]">{festival.gu}</p>
        <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#bae6fd] bg-[#eef9ff] px-5 py-2.5 text-base font-extrabold text-[#1488c4]">
          <Gem className="h-5 w-5 fill-current text-[#1cb0f6]" />
          +{festival.rewardGems} Gems!
        </div>
        <Button onClick={onExit} size="lg" className="w-full max-w-xs">
          Back to Morli
        </Button>
      </div>
    );
  }

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 px-4 pb-10 pt-4"
      data-testid={`festival-runner-${festival.id}`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="Close festival event"
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="text-center">
          <div className="text-xs font-extrabold uppercase tracking-wider text-soft">
            {festival.emoji} {festival.dateLabel} Festival
          </div>
          <div className="text-base font-extrabold text-ink">
            {festival.name} · <span className="gu">{festival.gu}</span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef9ff] px-2.5 py-1 text-xs font-extrabold text-[#1488c4]">
          <Gem className="h-3.5 w-3.5 fill-current text-[#1cb0f6]" />+{festival.rewardGems}
        </span>
      </div>

      {phase === "learn" && (
        <>
          <div className={cn("rounded-3xl bg-gradient-to-br p-5 text-white shadow-md", festival.gradient)}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-white/85">
                  Festival Words
                </div>
                <h2 className="mt-1 text-xl font-extrabold">{festival.tagline}</h2>
              </div>
              <span className="text-4xl">{festival.emoji}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {festival.words.map((w) => {
              const active = selectedWord.gu === w.gu;
              return (
                <button
                  key={w.gu}
                  type="button"
                  onClick={() => {
                    setSelectedWord(w);
                    void say(w.gu);
                  }}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 border-b-4 bg-white p-4 text-center transition active:translate-y-0.5 active:border-b-2 touch-manipulation",
                    active ? "border-[#1cb0f6] bg-[#f0f9ff]" : "border-[#e5e7eb]"
                  )}
                >
                  <span className="text-3xl">{w.emoji}</span>
                  <span className="gu text-xl font-extrabold text-ink">{w.gu}</span>
                  <span className="text-xs font-bold text-[#1488c4]">{w.latin}</span>
                  <span className="text-xs font-medium text-soft">{w.en}</span>
                </button>
              );
            })}
          </div>

          <SpeakCompare targetGu={selectedWord.gu} targetLatin={selectedWord.latin} />

          <Button
            type="button"
            size="lg"
            data-testid="festival-start-game-btn"
            onClick={() => {
              setRoundIdx(0);
              setPhase("play");
            }}
            className="mt-1 w-full uppercase tracking-wider"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Play {festival.gameTitle}!
          </Button>
        </>
      )}

      {phase === "play" && (
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border-2 border-[#e5e7eb] bg-white p-5 text-center shadow-sm">
            <div className="flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider text-soft">
              <span>Round {roundIdx + 1} of {festival.words.length}</span>
              <span>·</span>
              <span>{festival.gameTitle}</span>
            </div>
            <p className="mt-2 text-sm font-bold text-ink">{festival.gamePrompt}</p>

            {/* Visual progress icons (diyas / kites / colors / claps) */}
            <div className="mt-3 flex items-center justify-center gap-2">
              {festival.words.map((w, idx) => (
                <span
                  key={w.gu}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-lg transition",
                    idx < roundIdx
                      ? "border-[#58cc02] bg-[#e8f8dc]"
                      : idx === roundIdx
                        ? "border-[#1cb0f6] bg-[#eef9ff] scale-110"
                        : "border-[#e5e7eb] bg-[#f9fafb] opacity-50"
                  )}
                >
                  {idx < roundIdx ? <Check className="h-4 w-4 text-[#46a302]" /> : festival.emoji}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void say(target.gu)}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-[#1488c4] border-b-4 bg-[#1cb0f6] px-6 py-3 text-base font-extrabold text-white active:translate-y-0.5 active:border-b-2 touch-manipulation"
            >
              <Volume2 className="h-5 w-5" />
              Hear Word
            </button>
          </div>

          {praise && <PraiseBadge praise={praise} />}

          <div className="grid grid-cols-2 gap-3">
            {festival.words.map((w) => {
              const isWrong = wrongGu === w.gu;
              return (
                <button
                  key={w.gu}
                  type="button"
                  onClick={() => handlePick(w)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 border-b-4 bg-white p-4 text-center transition active:translate-y-0.5 active:border-b-2 touch-manipulation",
                    isWrong
                      ? "border-[#ff4b4b] bg-[#fff0f0]"
                      : "border-[#e5e7eb] hover:border-[#1cb0f6]"
                  )}
                >
                  <span className="text-3xl">{w.emoji}</span>
                  <span className="gu text-xl font-extrabold text-ink">{w.gu}</span>
                  <span className="text-xs font-semibold text-soft">{w.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
