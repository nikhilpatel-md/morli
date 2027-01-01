"use client";

import { BookOpen, Eye, Play, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { WORD_BANK, wordBankByGroup } from "@/content/word-bank";
import type { KidProgress, WordBankEntry } from "@/content/types";
import { wordBankDrill, wordBankDrillChoices } from "@/lib/word-bank-drill";
import { cn } from "@/lib/cn";
import { playPop, playVictoryFanfare } from "@/lib/sfx";
import { say } from "@/lib/speech";
import { Button } from "./ui/button";

export function WordBankView({
  progress,
}: {
  progress: KidProgress;
}) {
  const groups = useMemo(() => wordBankByGroup(), []);
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [drillMode, setDrillMode] = useState(false);
  const [drillRound, setDrillRound] = useState<1 | 2>(1);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillHintShown, setDrillHintShown] = useState(false);
  const [drillPicked, setDrillPicked] = useState<string | null>(null);
  const [drillScore, setDrillScore] = useState(0);

  const visibleWords = useMemo(() => {
    const base = selectedTag === "all" ? WORD_BANK : WORD_BANK.filter((w) => w.groupTag === selectedTag);
    return base;
  }, [selectedTag]);

  const { words: drillWords, pool: drillPool } = useMemo(
    () => wordBankDrill(progress, selectedTag),
    [selectedTag, progress],
  );

  const currentDrillWord: WordBankEntry | undefined = drillWords[drillIdx];
  const drillOptions = useMemo(() => {
    if (!currentDrillWord) return [];
    return wordBankDrillChoices(currentDrillWord, drillPool);
  }, [currentDrillWord, drillPool]);

  function startDrill() {
    setDrillMode(true);
    setDrillRound(1);
    setDrillIdx(0);
    setDrillHintShown(false);
    setDrillPicked(null);
    setDrillScore(0);
    if (drillWords[0]) void say(drillWords[0].gu);
  }

  function handleDrillPick(opt: WordBankEntry) {
    if (!currentDrillWord || drillPicked === currentDrillWord.id) return;
    void say(opt.gu);
    setDrillPicked(opt.id);
    if (opt.id === currentDrillWord.id) {
      playPop();
      setDrillScore((s) => s + 1);
      setTimeout(() => {
        if (drillIdx + 1 < drillWords.length) {
          const next = drillIdx + 1;
          setDrillIdx(next);
          setDrillPicked(null);
          setDrillHintShown(false);
          void say(drillWords[next].gu);
        } else if (drillRound === 1) {
          // Move to Round 2: English hidden by default!
          setDrillRound(2);
          setDrillIdx(0);
          setDrillPicked(null);
          setDrillHintShown(false);
          void say(drillWords[0].gu);
        } else {
          playVictoryFanfare();
          setDrillMode(false);
        }
      }, 650);
    }
  }

  return (
    <div data-testid="word-bank-view" className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-4 px-4 pt-2"
      style={{ paddingBottom: "calc(110px + var(--host-badge-h, 0px))" }}>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1fce8] text-[#46a302]">
            <BookOpen className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-ink">Gujarati Word Bank</h2>
            <p className="text-xs font-bold text-soft">
              {WORD_BANK.length} kid words · Tap any word to hear it!
            </p>
          </div>
        </div>
        {!drillMode ? (
          <Button size="md" data-testid="word-drill-start-btn" onClick={startDrill}>
            <Play className="h-4 w-4" /> Practice Words
          </Button>
        ) : (
          <Button size="md" variant="paper" onClick={() => setDrillMode(false)}>
            <RotateCcw className="h-4 w-4" /> Back to List
          </Button>
        )}
      </div>

      {drillMode && currentDrillWord ? (
        <div data-testid="word-bank-drill" className="card flex flex-col items-center gap-4 p-5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff0d4] px-3 py-1 text-xs font-extrabold text-[#c86d00]">
            <Sparkles className="h-3.5 w-3.5" />
            {drillRound === 1
              ? `Round 1 · With English (${drillIdx + 1}/${drillWords.length})`
              : `Round 2 · No English! (${drillIdx + 1}/${drillWords.length})`}
          </span>

          <button
            type="button"
            onClick={() => void say(currentDrillWord.gu)}
            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#1cb0f6] text-white shadow-[0_5px_0_#1488c4] active:translate-y-0.5 touch-manipulation"
          >
            <Volume2 className="h-9 w-9" />
          </button>

          {drillRound === 1 || drillHintShown ? (
            <div className="text-base font-extrabold text-ink">
              {currentDrillWord.emoji} {currentDrillWord.en} ({currentDrillWord.latin})
            </div>
          ) : (
            <button
              type="button"
              data-testid="word-drill-hint-btn"
              onClick={() => setDrillHintShown(true)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#e5e7eb] bg-white px-3.5 py-1.5 text-xs font-extrabold text-soft"
            >
              <Eye className="h-3.5 w-3.5" /> Show English hint
            </button>
          )}

          <div className="grid w-full grid-cols-2 gap-3 pt-1">
            {drillOptions.map((opt) => {
              const isRight = drillPicked === opt.id && opt.id === currentDrillWord.id;
              const isWrong = drillPicked === opt.id && opt.id !== currentDrillWord.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleDrillPick(opt)}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-4 transition active:translate-y-0.5 touch-manipulation",
                    isRight
                      ? "border-[#58cc02] bg-[#f1fce8] shadow-[0_4px_0_#58cc02]"
                      : isWrong
                      ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                      : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db]"
                  )}
                >
                  <span className="gu text-3xl font-bold text-ink">{opt.gu}</span>
                </button>
              );
            })}
          </div>
          <div className="text-xs font-bold text-soft">Score: {drillScore}</div>
        </div>
      ) : drillMode ? (
        <div data-testid="word-bank-drill-empty" className="card flex flex-col items-center gap-3 p-5 text-center">
          <BookOpen className="h-8 w-8 text-[#46a302]" />
          <p className="text-base font-extrabold text-ink">Keep learning with Morli!</p>
          <p className="text-sm font-medium text-soft">
            {drillPool.length < 2
              ? "Learn more letters on the Learn tab. When you can read at least two words here, come back to practice them."
              : "You haven't learned the letters for this group yet. Choose All to practice words you can read, or keep going with your lessons."}
          </p>
          <Button
            size="md"
            variant="paper"
            onClick={() => {
              setDrillMode(false);
              setSelectedTag("all");
            }}
          >
            Back to all words
          </Button>
        </div>
      ) : (
        <>
          {/* Group Filter Chips */}
          <div className="flex w-full min-w-0 max-w-full gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={cn(
                "shrink-0 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition touch-manipulation",
                selectedTag === "all"
                  ? "border-[#58cc02] bg-[#f1fce8] text-[#46a302]"
                  : "border-[#e5e7eb] bg-white text-soft"
              )}
            >
              All ({WORD_BANK.length})
            </button>
            {groups.map((g) => (
              <button
                key={g.tag}
                type="button"
                onClick={() => setSelectedTag(g.tag)}
                className={cn(
                  "shrink-0 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition touch-manipulation",
                  selectedTag === g.tag
                    ? "border-[#1cb0f6] bg-[#eef9ff] text-[#1488c4]"
                    : "border-[#e5e7eb] bg-white text-soft"
                )}
              >
                {g.label} ({g.words.length})
              </button>
            ))}
          </div>

          {/* Tappable Word Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {visibleWords.map((w) => (
              <button
                key={w.id}
                type="button"
                data-testid={`wb-card-${w.id}`}
                onClick={() => void say(w.gu)}
                className="flex flex-col items-center gap-1 rounded-2xl border-2 border-[#e5e7eb] bg-white p-3 text-center shadow-[0_3px_0_#e5e7eb] transition hover:border-[#84d8ff] active:translate-y-0.5 touch-manipulation"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-2xl">{w.emoji}</span>
                  <Volume2 className="h-4 w-4 text-[#1cb0f6]" />
                </div>
                <span className="gu text-2xl font-bold text-ink">{w.gu}</span>
                <span className="text-xs font-extrabold text-[#1488c4]">{w.latin}</span>
                <span className="text-xs font-bold text-soft">{w.en}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
