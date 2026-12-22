"use client";
import { WordArt } from "./WordArt";

import { Sparkles, X } from "lucide-react";
import { useState } from "react";
import { LETTERS, letterWithWordSay } from "@/content/morli";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { getNextLetterIndex, LETTER_MASTERY_TARGET } from "@/lib/progress";
import { ProgressiveTrace } from "./ProgressiveTrace";
import { SpeakCompare } from "./SpeakCompare";
import { AudioPair, useAutoSpeak } from "./Speak";

export function LetterPracticeRunner({
  startIndex,
  practicedLetters,
  onPracticeLetter,
  letterCount = LETTERS.length,
  onExit,
}: {
  startIndex: number;
  practicedLetters: Record<string, number>;
  onPracticeLetter: (letterGu: string) => void;
  letterCount?: number;
  onExit: () => void;
}) {
  const safeStart = Math.max(0, Math.min(letterCount - 1, startIndex));
  const [currentIndex, setCurrentIndex] = useState(safeStart);
  const [sessionDone, setSessionDone] = useState(0);
  const [praise, setPraise] = useState<Praise | null>(null);

  const letter = LETTERS[currentIndex];
  const nextIndex = getNextLetterIndex(currentIndex, letterCount);
  const nextLetter = LETTERS[nextIndex];
  const masteryCount = practicedLetters[letter.gu] ?? 0;

  useAutoSpeak(
    letterWithWordSay(letter),
    "letter-session-" + currentIndex + "-" + letter.gu,
    true
  );

  function advanceTo(idx: number) {
    setPraise(null);
    setCurrentIndex(idx);
  }

  const progressPct = Math.min(
    100,
    Math.max(4, Math.round(((currentIndex + 0.35) / letterCount) * 100))
  );

  return (
    <div
      className="mx-auto flex w-full max-w-xl flex-col gap-4 pb-10"
      data-testid="letter-practice-session"
    >
      {/* Duolingo Top Progress Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="Back to all letters"
          data-testid="letter-session-exit"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft transition hover:text-ink active:scale-95 touch-manipulation"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          className="relative h-4 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          data-testid="letter-session-progress"
        >
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300 ease-out"
            style={{ width: progressPct + "%" }}
          >
            <div className="mx-2 mt-1 h-1 rounded-full bg-white/30" />
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-[#fff4d6] px-2.5 py-1 text-xs font-bold text-[#d97d00]">
          {currentIndex + 1}/{letterCount}
        </span>
      </div>

      {/* Main Letter Writing Card */}
      <div className="card story-in flex flex-col items-center gap-3.5 p-4 text-center sm:p-5">
        <div className="flex w-full items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f8dc] px-3 py-1 text-xs font-bold text-[#46a302]">
            <Sparkles className="h-3.5 w-3.5" />
            {sessionDone > 0 ? "+" + sessionDone * 5 + " XP this session" : "Write & Say"}
          </span>
          <span
            data-testid="letter-mastery-pill"
            className="rounded-full bg-[#f3f4f6] px-2.5 py-1 text-[11px] font-bold text-soft"
          >
            {Math.min(masteryCount, LETTER_MASTERY_TARGET)}/{LETTER_MASTERY_TARGET} stars
          </span>
        </div>

        {/* Letter + Example Word */}
        <div className="flex w-full items-center justify-center gap-4 rounded-2xl border-2 border-[#ddf2ff] bg-[#f7fbff] px-4 py-3">
          <span
            className="gu text-6xl font-bold text-ink"
            data-testid="letter-session-current"
          >
            {letter.gu}
          </span>
          <div className="text-left">
            <div className="text-xl font-bold text-[#1488c4]">{letter.latin}</div>
            <div className="text-xs font-medium text-soft">{letter.hint}</div>
            <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#e5e7eb] bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
              <WordArt emoji={letter.word.emoji} gu={letter.word.gu} size="xs" />
              <span className="gu">{letter.word.gu}</span>
              <span className="text-soft">({letter.word.en})</span>
            </div>
          </div>
        </div>

        <AudioPair text={letterWithWordSay(letter)} compact />

        <SpeakCompare
          compact
          targetGu={letter.word.gu}
          targetLatin={letter.word.latin}
          className="w-full text-left"
        />

        <div className="w-full text-left">
          <ProgressiveTrace
            key={currentIndex + "-" + letter.gu}
            letter={letter.gu}
            rounds={LETTER_MASTERY_TARGET}
            praise={praise}
            continueLabel={"Next Letter (" + nextLetter.gu + ")"}
            continueTestId="letter-next-btn"
            skipLabel={"Next Letter (" + nextLetter.gu + ")"}
            skipTestId="letter-done-btn"
            onRoundComplete={() => {
              onPracticeLetter(letter.gu);
              setSessionDone((n) => n + 1);
            }}
            onAllComplete={() => {
              setPraise(celebrateCorrect());
            }}
            onContinue={() => advanceTo(nextIndex)}
            onSkip={() => advanceTo(nextIndex)}
          />
        </div>
      </div>
    </div>
  );
}
