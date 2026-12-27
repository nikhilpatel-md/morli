"use client";

import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Praise } from "@/lib/praise";
import {
  getTraceRoundStage,
  TRACE_ROUNDS_DEFAULT,
  type TraceScore,
} from "@/lib/tracing";
import { TraceCanvas } from "./TraceCanvas";
import { getMatraTraceGroups } from "@/lib/gujarati-strokes";
import { Button } from "./ui/button";

export function ProgressiveTrace({
  letter,
  rounds = TRACE_ROUNDS_DEFAULT,
  continueLabel = "Continue",
  continueTestId = "trace-continue-btn",
  skipLabel = "Skip to Next",
  skipTestId = "trace-skip-btn",
  praise,
  onRoundComplete,
  onAllComplete,
  onContinue,
  onSkip,
}: {
  letter: string;
  rounds?: number;
  continueLabel?: string;
  continueTestId?: string;
  skipLabel?: string;
  skipTestId?: string;
  praise?: Praise | null;
  onRoundComplete?: (round: number, totalRounds: number) => void;
  onAllComplete?: () => void;
  onContinue: () => void;
  onSkip?: () => void;
}) {
  const totalRounds = Math.max(1, rounds);
  const [round, setRound] = useState(1);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [roundPassed, setRoundPassed] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [traceScore, setTraceScore] = useState<TraceScore | null>(null);
  const [clearSig, setClearSig] = useState(0);

  const stage = getTraceRoundStage(round, totalRounds);

  function handleScore(score: TraceScore | null) {
    setTraceScore(score);
    if (!score?.pass || roundPassed || allDone) return;

    const nextCompleted = Math.min(totalRounds, Math.max(completedRounds, round));
    setRoundPassed(true);
    setCompletedRounds(nextCompleted);
    onRoundComplete?.(round, totalRounds);

    if (round >= totalRounds) {
      setAllDone(true);
      onAllComplete?.();
    }
  }

  function handleStartNextRound() {
    if (round >= totalRounds) return;
    setRound((r) => Math.min(totalRounds, r + 1));
    setRoundPassed(false);
    setTraceScore(null);
    setClearSig((n) => n + 1);
  }

  function handlePracticeAgain() {
    setRound(1);
    setCompletedRounds(0);
    setRoundPassed(false);
    setAllDone(false);
    setTraceScore(null);
    setClearSig((n) => n + 1);
  }

  function handleClearCurrent() {
    setRoundPassed(false);
    setTraceScore(null);
    setClearSig((n) => n + 1);
  }

  const nextRoundStage = round < totalRounds ? getTraceRoundStage(round + 1, totalRounds) : null;

  return (
    <div className="flex flex-col gap-3" data-testid="progressive-trace">
      {/* Round Header + 3 Golden Stars */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#f3dcb8] bg-[#fffaf0] px-3 py-2">
        <div className="flex items-center gap-2">
          <span
            data-testid="trace-round-badge"
            data-trace-round={stage.round}
            data-trace-mode={stage.mode}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold",
              stage.mode === "guided" && "bg-[#e8f8dc] text-[#46a302]",
              stage.mode === "light" && "bg-[#ddf4ff] text-[#1488c4]",
              stage.mode === "independent" && "bg-[#f3e8ff] text-[#8b3dff]"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Write {stage.round} of {stage.totalRounds} · {stage.label}
          </span>
        </div>

        <div
          className="flex items-center gap-1"
          data-testid="trace-stars"
          aria-label={completedRounds + " of " + totalRounds + " stars earned"}
        >
          {Array.from({ length: totalRounds }, (_, i) => {
            const filled = i < completedRounds;
            return (
              <Star
                key={i}
                className={cn(
                  "h-5 w-5 transition-transform duration-300",
                  filled
                    ? "scale-110 fill-[#ffc800] text-[#e5a400]"
                    : "fill-[#e5e7eb] text-[#d1d5db]"
                )}
              />
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs font-bold text-soft" data-testid="trace-round-prompt">
        {stage.prompt}
      </p>

      {/* Canvas */}
      <TraceCanvas
        letter={letter}
        clearSignal={clearSig}
        guideOpacity={stage.guideOpacity}
        showIdleBead={stage.showIdleBead}
        onScore={handleScore}
      />

      {/* Mid-Round Celebration Banner (Round 1 -> 2, Round 2 -> 3) - never auto-skips */}
      {roundPassed && !allDone && nextRoundStage && (
        <div
          data-testid="trace-round-celebrate"
          className="tray-in flex flex-col gap-2.5 rounded-2xl border-2 border-[#89e219] bg-[#f1fce8] p-3.5 text-center"
        >
          <div className="flex items-center justify-center gap-2 text-sm font-extrabold text-[#3f8f00]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#58cc02]" />
            <span>
              Nice! {round} of {totalRounds} done! Ready for{" "}
              <span className="underline decoration-[#89e219] decoration-2">
                {nextRoundStage.label}
              </span>
              ?
            </span>
          </div>
          <Button
            size="lg"
            data-testid="trace-next-round-btn"
            onClick={handleStartNextRound}
            className="w-full text-sm uppercase tracking-wider"
          >
            {nextRoundStage.round === totalRounds
              ? "Write It! (" + nextRoundStage.round + " of " + totalRounds + ")"
              : "Trace Again (" + nextRoundStage.round + " of " + totalRounds + ")"}
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      )}

      {/* All 3 Rounds Complete - Warm Celebratory Tray (no rushed auto-advance) */}
      {allDone && (
        <div
          data-testid="trace-complete-tray"
          className="tray-in flex flex-col gap-3 rounded-2xl border-2 border-[#89e219] bg-[#d7ffb8] p-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 shrink-0 text-[#58cc02]" />
            <div className="text-left">
              <div className="flex items-baseline gap-2">
                <span className="gu text-xl font-extrabold text-[#3f8f00]">
                  {praise?.gu ?? "શાબાશ!"}
                </span>
                <span className="text-sm font-bold text-[#46a302]">
                  {praise?.en ?? "Awesome writing!"} ⭐⭐⭐
                </span>
              </div>
              <div className="text-xs font-bold text-[#3f8f00]">
                You wrote <span className="gu text-sm">{letter}</span> all {totalRounds} times!
              </div>
            </div>
          </div>

          <div className="flex gap-2.5">
            <Button
              variant="paper"
              size="lg"
              data-testid="trace-practice-again-btn"
              onClick={handlePracticeAgain}
              className="flex-1 text-xs font-extrabold uppercase tracking-wider"
            >
              <RotateCcw className="h-4 w-4" />
              Practice Again
            </Button>
            <Button
              size="lg"
              data-testid={continueTestId}
              onClick={onContinue}
              className="flex-1 text-sm uppercase tracking-wider"
            >
              {continueLabel} <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {/* Controls while actively writing */}
      {!allDone && !roundPassed && (
        <>
          {traceScore && !traceScore.pass && !getMatraTraceGroups(letter) && (
            <div className="text-center text-xs font-bold text-[#d97d00]">
              Keep tracing the whole letter!
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <Button
              variant="paper"
              size="lg"
              onClick={handleClearCurrent}
              data-testid="trace-clear-btn"
              className="px-4"
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
            {onSkip && (
              <Button
                variant="paper"
                size="lg"
                data-testid={skipTestId}
                onClick={onSkip}
                className="flex-1 text-xs font-extrabold uppercase tracking-wider text-soft"
              >
                {skipLabel} <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
