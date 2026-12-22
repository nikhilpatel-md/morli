"use client";

import { ArrowRight, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { ITEM_BY_ID, itemSpoken } from "@/content/morli";
import { isYoungTrack, type KidId, type KidProgress, type TeachItem } from "@/content/types";
import { cn } from "@/lib/cn";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { getDueReviewIds, getTrackedReviewIds } from "@/lib/progress";
import { reviewChoices, taughtReviewPool } from "@/lib/review";
import { saySlow } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { AudioPair, useAutoSpeak } from "./Speak";
import { SpeakCompare } from "./SpeakCompare";
import { Button } from "./ui/button";

export function ReviewRunner({
  kidId,
  progress,
  onSpacedHit,
}: {
  kidId: KidId;
  progress: KidProgress;
  onSpacedHit: (itemId: string, correct: boolean) => void;
}) {
  const dueIds = useMemo(() => getDueReviewIds(progress), [progress]);
  const trackedIds = useMemo(() => getTrackedReviewIds(progress), [progress]);

  const [sessionIds, setSessionIds] = useState<string[] | null>(null);
  const [idx, setIdx] = useState(0);
  // Snapshot of taught items, so the choices stay put while answers update progress.
  const [pool, setPool] = useState<TeachItem[]>([]);
  const [firstRound, setFirstRound] = useState(0);
  const [seed, setSeed] = useState(0);
  const isRetry = idx >= firstRound;
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [doneCount, setDoneCount] = useState(0);
  const [reviewPraise, setReviewPraise] = useState<Praise | null>(null);

  const currentItem: TeachItem | undefined =
    sessionIds && sessionIds[idx] ? ITEM_BY_ID[sessionIds[idx]] : undefined;

  useAutoSpeak(
    currentItem ? itemSpoken(currentItem) : undefined,
    `rev-${idx}-${currentItem?.id ?? ""}`,
    Boolean(currentItem)
  );

  const choices = useMemo(() => {
    if (!currentItem) return [];
    return reviewChoices(currentItem, pool, seed + idx);
  }, [currentItem, idx, pool, seed]);

  function startSession(ids: string[]) {
    const session = ids.slice(0, 8);
    setSessionIds(session);
    setFirstRound(session.length);
    setPool(taughtReviewPool(progress));
    setSeed(Math.floor(Math.random() * 1_000_000));
    setIdx(0);
    setFeedback(null);
    setPickedId(null);
    setDoneCount(0);
    setReviewPraise(null);
  }

  function advance() {
    if (!sessionIds) return;
    setFeedback(null);
    setPickedId(null);
    setReviewPraise(null);
    if (idx < sessionIds.length - 1) {
      setIdx((i) => i + 1);
    } else {
      setSessionIds(null);
    }
  }

  if (sessionIds && currentItem) {
    const pct = Math.max(8, Math.round(((idx + (feedback === "right" ? 1 : 0.25)) / sessionIds.length) * 100));
    return (
      <div className="flex flex-col gap-4 pb-36">
        {/* Duolingo Review Progress Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSessionIds(null)}
            className="rounded-full border-2 border-[#e5e7eb] bg-white px-3 py-1 text-xs font-bold text-soft"
          >
            Exit
          </button>
          <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
            <div
              className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
              style={{ width: `${pct}%` }}
            >
              <div className="mx-2 mt-1 h-1 rounded-full bg-white/30" />
            </div>
          </div>
          <span className="text-xs font-bold text-soft">
            {idx + 1}/{sessionIds.length}
          </span>
        </div>

        <div className="card story-in flex flex-col gap-4 p-5">
          <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-[#ddf2ff] bg-[#f7fbff] p-4 text-center">
            {isYoungTrack(kidId) ? (
              <>
                <div className="text-sm font-bold text-soft">
                  {isRetry ? "One more try! Listen & tap the match:" : "Listen & tap the match:"}
                </div>
                <AudioPair text={itemSpoken(currentItem)} />
              </>
            ) : (
              <>
                {isRetry && <div className="text-sm font-bold text-soft">One more try!</div>}
                <div className="gu text-4xl font-bold text-ink">{currentItem.gu}</div>
                <AudioPair text={itemSpoken(currentItem)} compact />
              </>
            )}
          </div>

          <SpeakCompare
            compact
            targetGu={currentItem.gu}
            targetLatin={currentItem.latin}
          />

          <div className="grid grid-cols-1 gap-2.5">
            {choices.map((choice) => {
              const isCorrect = choice.id === currentItem.id;
              const isPicked = pickedId === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => {
                    setPickedId(choice.id);
                    if (isCorrect) {
                      setFeedback("right");
                      setDoneCount((c) => c + 1);
                      // A second-chance win stays due tomorrow instead of jumping ahead in the schedule.
                      if (!isRetry) onSpacedHit(currentItem.id, true);
                      setReviewPraise(celebrateCorrect());
                    } else {
                      setFeedback("wrong");
                      onSpacedHit(currentItem.id, false);
                      // Missed words come back once at the end of the session.
                      if (!isRetry) setSessionIds((ids) => (ids ? [...ids, currentItem.id] : ids));
                      void saySlow(itemSpoken(currentItem));
                    }
                  }}
                  className={cn(
                    "duo-choice flex min-h-16 items-center gap-3 px-4 py-3 text-left touch-manipulation",
                    feedback === "right" && isCorrect && "!border-[#58cc02] !bg-[#e8f8dc]",
                    feedback === "wrong" && isPicked && "shake !border-[#ff4b4b] !bg-[#ffdfe0]",
                    feedback === "wrong" && isCorrect && "!border-[#58cc02] !bg-[#e8f8dc]"
                  )}
                >
                  <span className="text-3xl">{choice.emoji}</span>
                  <div className="min-w-0 flex-1">
                    {isYoungTrack(kidId) ? (
                      <>
                        <div className="gu text-xl font-bold text-ink">{choice.gu}</div>
                        <div className="text-xs font-medium text-soft">{choice.en}</div>
                      </>
                    ) : (
                      <div className="text-base font-bold text-ink">{choice.en}</div>
                    )}
                  </div>
                  {feedback !== null && isCorrect && (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-[#58cc02]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Slide-up Feedback Tray */}
        {feedback && (
          <div
            className={cn(
              "tray-in fixed inset-x-0 bottom-0 z-40 border-t-2 px-4 pt-4",
              feedback === "right"
                ? "border-[#a5ed6e] bg-[#d7ffb8]"
                : "border-[#ffb3b5] bg-[#ffdfe0]"
            )}
            style={{
              paddingBottom:
                "calc(1rem + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))",
            }}
          >
            <div className="mx-auto flex max-w-xl flex-col gap-3">
              {feedback === "right" ? (
                <div className="flex items-center gap-2.5 text-[#3f8f00]">
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-[#58cc02]" />
                  <div>
                    <div className="text-lg font-bold">
                      <span className="gu">{reviewPraise?.gu ?? "સરસ!"}</span>{" "}
                      <span className="text-sm font-semibold">· {reviewPraise?.en ?? "Great!"}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 text-[#c92a2a]">
                  <div className="flex items-center gap-2.5">
                    <XCircle className="h-7 w-7 shrink-0 text-[#ff4b4b]" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide">Correct answer</div>
                      <div className="text-base font-bold">
                        <span className="gu">{currentItem.gu}</span> · {currentItem.en}
                      </div>
                    </div>
                  </div>
                  <AudioPair text={itemSpoken(currentItem)} compact />
                </div>
              )}
              <Button
                variant={feedback === "right" ? "primary" : "coral"}
                onClick={advance}
                className="w-full uppercase tracking-wider"
              >
                {feedback === "right" ? "Continue" : "Got it"}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        <Mascot mood={dueIds.length > 0 ? "cheer" : "idle"} className="h-24 w-28" />
        <h2 className="text-xl font-bold text-ink">Spaced Review</h2>
        <p className="max-w-sm text-sm text-soft">
          Every word you learn returns on a <strong>1-day, 3-day, and 7-day</strong> schedule so it sticks for good.
        </p>

        <div className="mt-1 grid w-full grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[#ffe2b3] bg-[#fff8eb] p-3">
            <div className="text-2xl font-bold text-[#d97d00]">{dueIds.length}</div>
            <div className="text-xs font-bold text-soft">Due Today</div>
          </div>
          <div className="rounded-2xl border-2 border-[#cdebe7] bg-[#effaf8] p-3">
            <div className="text-2xl font-bold text-[#0f8b8d]">{trackedIds.length}</div>
            <div className="text-xs font-bold text-soft">Words Learned</div>
          </div>
        </div>

        {dueIds.length > 0 ? (
          <Button onClick={() => startSession(dueIds)} className="mt-2 w-full uppercase tracking-wider">
            <Sparkles className="h-5 w-5" /> Start Due Review ({Math.min(dueIds.length, 8)})
          </Button>
        ) : trackedIds.length > 0 ? (
          <Button
            variant="peacock"
            onClick={() => startSession(trackedIds)}
            className="mt-2 w-full uppercase tracking-wider"
          >
            <Sparkles className="h-5 w-5" /> Practice Early ({Math.min(trackedIds.length, 8)} words)
          </Button>
        ) : (
          <div className="mt-2 rounded-2xl border-2 border-[#e5e7eb] bg-[#f9fafb] p-3.5 text-sm font-medium text-soft">
            Finish Lesson 0.1 first and your learned words will appear right here for daily review!
          </div>
        )}

        {doneCount > 0 && (
          <div className="text-sm font-bold text-[#46a302]">
            Awesome! You just reviewed {doneCount} words.
          </div>
        )}
      </div>
    </div>
  );
}
