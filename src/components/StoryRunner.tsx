"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  Home,
  Sparkles,
  Turtle,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KidId, KidProgress, Story, StoryWordToken } from "@/content/types";
import { cn } from "@/lib/cn";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { playPop, playVictoryFanfare, playWhoosh } from "@/lib/sfx";
import { say, saySlow } from "@/lib/speech";
import { QuestStrip } from "./DailyQuests";
import { Mascot } from "./Mascot";
import { PraiseBadge } from "./PraiseBadge";
import { ParentShareLink } from "./ShareMorli";
import { TomorrowTeaser } from "./StickerAlbum";
import { StoryBookScene } from "./StoryBookArt";
import { Button } from "./ui/button";
import { WordArt } from "./WordArt";

type Phase = "cover" | "reading" | "questions" | "match" | "done";

function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed + 17;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function StoryRunner({
  story,
  kidId,
  featherStyle,
  progress,
  onExit,
  onComplete,
}: {
  story: Story;
  kidId: KidId;
  featherStyle?: string;
  progress?: KidProgress;
  onExit: () => void;
  onComplete: () => void;
}) {
  void kidId;
  const [phase, setPhase] = useState<Phase>("cover");
  const [coverOpening, setCoverOpening] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [turnDir, setTurnDir] = useState<"next" | "prev">("next");
  const [activeToken, setActiveToken] = useState<{ idx: number; token: StoryWordToken } | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [doneActions, setDoneActions] = useState<Record<string, boolean>>({});

  // End-of-book questions state
  const storyQuestions = useMemo(
    () =>
      story.lines
        .filter((l) => Boolean(l.checkAfter))
        .map((l) => ({ line: l, check: l.checkAfter! })),
    [story.lines]
  );
  const [qIdx, setQIdx] = useState(0);
  const [qSolved, setQSolved] = useState<Record<number, boolean>>({});
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [praise, setPraise] = useState<Praise | null>(null);

  // End-of-book Match Pairs state
  const [selectedGu, setSelectedGu] = useState<string | null>(null);
  const [matchedGu, setMatchedGu] = useState<Record<string, boolean>>({});
  const [wrongPairKey, setWrongPairKey] = useState<string | null>(null);
  const completedRef = useRef(false);

  // Touch swipe tracking for turning pages on phones
  const touchStartX = useRef<number | null>(null);

  const targetWordSet = useMemo(() => new Set(story.targetWords ?? []), [story.targetWords]);
  const shuffledRight = useMemo(
    () => shuffleDeterministic(story.matchPairs, story.levelId * 31 + 7),
    [story]
  );

  const currentLine = story.lines[pageIdx];

  // Auto-speak line when turning to a page
  useEffect(() => {
    if (phase === "reading" && currentLine) {
      void say(currentLine.gu);
    }
  }, [phase, pageIdx, currentLine]);

  useEffect(() => {
    if (phase === "done" && !completedRef.current) {
      completedRef.current = true;
      playVictoryFanfare();
      onComplete();
    }
  }, [phase, onComplete]);

  function openBook() {
    playWhoosh();
    void say(story.titleGu);
    setCoverOpening(true);
    setTimeout(() => {
      setCoverOpening(false);
      setPhase("reading");
      setPageIdx(0);
      setActiveToken(null);
    }, 280);
  }

  function goNextPage() {
    playWhoosh();
    setActiveToken(null);
    setTurnDir("next");
    if (pageIdx + 1 < story.lines.length) {
      setPageIdx((i) => i + 1);
    } else if (storyQuestions.length > 0) {
      setPhase("questions");
      setQIdx(0);
      setWrongPick(null);
      setPraise(null);
    } else {
      setPhase("match");
    }
  }

  function goPrevPage() {
    playWhoosh();
    setActiveToken(null);
    setTurnDir("prev");
    if (pageIdx > 0) {
      setPageIdx((i) => i - 1);
    } else {
      setPhase("cover");
    }
  }

  function handleWordTap(idx: number, tok: StoryWordToken) {
    setActiveToken({ idx, token: tok });
    void say(tok.gu);
  }

  function handleSwipeStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleSwipeEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -45) goNextPage();
    else if (dx > 45) goPrevPage();
  }

  function handleMatchRight(gu: string) {
    if (!selectedGu || matchedGu[gu]) return;
    if (selectedGu === gu) {
      playPop();
      const next = { ...matchedGu, [gu]: true };
      setMatchedGu(next);
      setSelectedGu(null);
      setPraise(celebrateCorrect());
      if (Object.keys(next).length === story.matchPairs.length) {
        setTimeout(() => setPhase("done"), 500);
      }
    } else {
      playWhoosh();
      setWrongPairKey(gu);
      setTimeout(() => setWrongPairKey(null), 420);
    }
  }

  const totalSteps = story.lines.length + (storyQuestions.length > 0 ? 1 : 0) + 1;
  const doneSteps =
    phase === "cover"
      ? 0
      : phase === "reading"
      ? pageIdx + 1
      : phase === "questions"
      ? story.lines.length + 0.5
      : phase === "match"
      ? totalSteps - 0.5
      : totalSteps;
  const pct = Math.max(8, Math.round((doneSteps / Math.max(1, totalSteps)) * 100));

  return (
    <div
      data-testid="story-book-runner"
      className="mx-auto flex min-h-[calc(100dvh-16px)] max-w-lg flex-col gap-3 px-4 pt-3"
      style={{
        paddingBottom: "calc(130px + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))",
      }}
    >
      {/* Clean Top Book Bar */}
      <div className="sticky top-0 z-20 flex items-center gap-2.5 bg-[#f9fafb]/95 py-2 backdrop-blur">
        <button
          type="button"
          onClick={onExit}
          aria-label="Back to Home"
          data-testid="story-exit-btn"
          className="flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-full border-2 border-[#e5e7eb] bg-white px-3 text-xs font-extrabold text-soft shadow-[0_2px_0_#e5e7eb] active:translate-y-0.5 touch-manipulation"
        >
          <X className="h-4 w-4" /> Close
        </button>

        <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
          <div
            className="h-full rounded-full bg-[#ff9600] transition-all duration-300"
            style={{ width: pct + "%" }}
          />
        </div>

        <span className="shrink-0 rounded-full bg-[#fff5e4] px-2.5 py-1 text-xs font-extrabold text-[#c86d00]">
          {story.icon} {story.badge}
        </span>
      </div>

      {/* ================= PHASE 1: CLOSED PICTURE BOOK COVER ================= */}
      {phase === "cover" && (
        <div
          data-testid="story-book-cover"
          className={cn(
            "relative mx-auto flex w-full max-w-md flex-col overflow-hidden rounded-r-3xl rounded-l-xl border-2 border-b-[6px] border-[#d97d00] bg-gradient-to-b from-[#fffbf2] via-[#fff5e4] to-[#ffe8c2] shadow-xl transition-all duration-300",
            coverOpening && "scale-95 -rotate-2 opacity-60"
          )}
        >
          {/* Decorative Book Spine on Left (pointer-events-none!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#c86d00] via-[#e08b1a] to-transparent opacity-80"
          />

          <div className="flex flex-col items-center gap-4 px-6 pb-6 pt-5 pl-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#c86d00] shadow-sm">
              <BookOpen className="h-3.5 w-3.5" /> Picture Book · {story.badge}
            </span>

            <StoryBookScene
              storyId={story.id}
              pageIdx={0}
              icon={story.icon}
              speakerEmoji={story.lines[0]?.emoji}
              compact
            />

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => void say(story.titleGu)}
                className="gu inline-flex items-center gap-2 text-3xl font-bold text-[#7c3e00]"
              >
                <span>{story.titleGu}</span>
                <Volume2 className="h-5 w-5 text-[#d97d00]" />
              </button>
              <h1 className="text-xl font-extrabold text-ink">{story.title}</h1>
              <p className="text-xs font-bold text-soft">{story.subtitle}</p>
            </div>

            {story.targetWords && story.targetWords.length > 0 && (
              <div
                data-testid="story-target-words"
                className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#ffd699] bg-white/85 px-3 py-2.5"
              >
                <span className="w-full text-[11px] font-extrabold uppercase tracking-wider text-[#c86d00]">
                  Words you&apos;ll spot (tap to hear):
                </span>
                {story.targetWords.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => void say(w)}
                    className="gu inline-flex items-center gap-1 rounded-full border border-[#ffbb55] bg-[#fff3cc] px-3 py-1 text-sm font-bold text-[#8a4700] active:scale-95 touch-manipulation"
                  >
                    <span>{w}</span>
                    <Volume2 className="h-3 w-3 text-[#c86d00]" />
                  </button>
                ))}
              </div>
            )}

            <Button
              size="lg"
              data-testid="open-book-btn"
              onClick={openBook}
              className="min-h-[54px] w-full text-base uppercase tracking-wider"
            >
              <BookOpen className="h-5 w-5" /> Open Book <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {/* ================= PHASE 2: OPEN PICTURE BOOK PAGE ================= */}
      {phase === "reading" && currentLine && (
        <div
          key={currentLine.id}
          data-testid="story-book-page"
          onTouchStart={handleSwipeStart}
          onTouchEnd={handleSwipeEnd}
          className={cn(
            "story-in relative flex flex-col gap-3.5 overflow-hidden rounded-3xl border-2 border-b-[5px] border-[#e7d8b9] bg-[#fffdf7] p-4 pl-6 shadow-md",
            turnDir === "next" ? "origin-left" : "origin-right"
          )}
        >
          {/* Subtle open-book spine crease on left (pointer-events-none!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#e7d8b9]/75 to-transparent"
          />

          {/* Page Header */}
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#fff5e4] px-3 py-1 text-xs font-extrabold text-[#c86d00]">
              Page {pageIdx + 1} of {story.lines.length} · {currentLine.speaker}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void say(currentLine.gu)}
                aria-label="Read page aloud"
                className="inline-flex h-10 items-center gap-1 rounded-full border-2 border-[#84d8ff] bg-[#ddf4ff] px-3 text-xs font-extrabold text-[#1488c4] active:translate-y-0.5 touch-manipulation"
              >
                <Volume2 className="h-4 w-4" /> Read
              </button>
              <button
                type="button"
                onClick={() => void saySlow(currentLine.gu)}
                aria-label="Read slowly"
                className="inline-flex h-10 items-center gap-1 rounded-full border-2 border-[#e9cca3] bg-[#fff5e4] px-2.5 text-xs font-extrabold text-[#a85a00] active:translate-y-0.5 touch-manipulation"
              >
                <Turtle className="h-4 w-4" /> Slow
              </button>
            </div>
          </div>

          {/* Big Friendly Book Illustration on Top */}
          <StoryBookScene
            storyId={story.id}
            pageIdx={pageIdx}
            icon={story.icon}
            speakerEmoji={currentLine.emoji}
          />

          {/* Optional Interactive Scene Action Beat */}
          {currentLine.sceneAction && (
            <button
              type="button"
              onClick={() => {
                playPop();
                setDoneActions((prev) => ({ ...prev, [currentLine.id]: true }));
              }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition touch-manipulation",
                doneActions[currentLine.id]
                  ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302]"
                  : "border-[#ffd699] bg-[#fff8eb] text-[#c86d00] active:scale-95"
              )}
            >
              <span className="text-base">{currentLine.sceneAction.emoji}</span>
              <span>
                {doneActions[currentLine.id]
                  ? currentLine.sceneAction.revealNote
                  : currentLine.sceneAction.label}
              </span>
            </button>
          )}

          {/* Gujarati Story Text — Tap Any Word to Hear, Highlighted Target Words! */}
          <div className="space-y-2 rounded-2xl border border-[#f3e5c8] bg-white p-3.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-soft">
              Tap any word to hear it (gold words are from this unit!)
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-2 leading-relaxed">
              {currentLine.tokens.map((tok, idx) => {
                const isSelected = activeToken?.idx === idx;
                const isTarget = Boolean(tok.highlight || targetWordSet.has(tok.gu));
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid="story-word"
                    data-word-gu={tok.gu}
                    data-target-word={isTarget ? "true" : "false"}
                    onClick={() => handleWordTap(idx, tok)}
                    className={cn(
                      "gu inline-flex items-baseline rounded-xl px-2.5 py-1.5 text-2xl font-bold transition touch-manipulation",
                      isSelected
                        ? "bg-[#ddf4ff] text-[#1488c4] ring-2 ring-[#1cb0f6]"
                        : isTarget
                        ? "border-2 border-[#ffbb55] bg-[#fff3cc] text-[#8a4700] shadow-[0_2px_0_#ffd699]"
                        : "border-b-2 border-dotted border-[#84d8ff] text-ink hover:bg-[#f0f9ff]"
                    )}
                  >
                    <span>{tok.gu}</span>
                    {tok.punct && <span className="ml-0.5">{tok.punct}</span>}
                  </button>
                );
              })}
            </div>

            {/* Inline Word Meaning Popup when any word is tapped */}
            {activeToken && (
              <div
                data-testid="word-tooltip"
                className="story-in mt-2 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#84d8ff] bg-[#eef9ff] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  {activeToken.token.emoji && (
                    <WordArt emoji={activeToken.token.emoji} gu={activeToken.token.gu} size="sm" />
                  )}
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="gu text-lg font-bold text-[#1488c4]">
                        {activeToken.token.gu}
                      </span>
                      <span className="text-xs font-bold text-[#1488c4]/80">
                        ({activeToken.token.latin})
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-ink">{activeToken.token.en}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void say(activeToken.token.gu)}
                  aria-label="Hear word again"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1cb0f6] text-white shadow-[0_2px_0_#1488c4]"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* English Helper Fade-Out: Page 1 visible; Pages 2+ behind "Show English hint" */}
            <div className="pt-1">
              {pageIdx === 0 || revealedHints[pageIdx] ? (
                <div className="rounded-xl bg-[#f9fafb] px-3 py-2 text-xs">
                  <div className="font-bold text-soft">{currentLine.latin}</div>
                  <div className="font-semibold text-ink">{currentLine.en}</div>
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="story-hint-btn"
                  onClick={() => setRevealedHints((prev) => ({ ...prev, [pageIdx]: true }))}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-[#e5e7eb] bg-white px-3.5 py-1.5 text-xs font-extrabold text-soft shadow-[0_2px_0_#e5e7eb] touch-manipulation"
                >
                  <Eye className="h-3.5 w-3.5" /> Show English hint
                </button>
              )}
            </div>
          </div>

          <div className="text-center text-[11px] font-bold text-soft">
            Swipe page left/right or use the arrows below
          </div>
        </div>
      )}

      {/* ================= PHASE 3: END-OF-BOOK QUESTIONS ================= */}
      {phase === "questions" && storyQuestions[qIdx] && (
        <div data-testid="story-book-questions" className="story-in card flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f3e8ff] px-3 py-1 text-xs font-extrabold text-[#7c3aed]">
              <Sparkles className="h-3.5 w-3.5" /> Story Question {qIdx + 1} of {storyQuestions.length}
            </span>
          </div>

          {(() => {
            const { line, check } = storyQuestions[qIdx];
            const solved = Boolean(qSolved[qIdx]);
            return (
              <>
                <h2 className="text-lg font-extrabold text-ink">{check.promptEn}</h2>

                {check.kind === "tap-word" ? (
                  <div className="flex flex-wrap gap-2">
                    {line.tokens.map((tok, i) => {
                      const isRight = solved && tok.gu === check.targetWordGu;
                      const isWrong = wrongPick === tok.gu;
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={solved}
                          onClick={() => {
                            void say(tok.gu);
                            if (tok.gu === check.targetWordGu) {
                              playPop();
                              setQSolved((prev) => ({ ...prev, [qIdx]: true }));
                              setWrongPick(null);
                              setPraise(celebrateCorrect());
                            } else {
                              playWhoosh();
                              setWrongPick(tok.gu);
                            }
                          }}
                          className={cn(
                            "gu min-h-[52px] rounded-2xl border-2 px-4 py-2 text-2xl font-bold transition touch-manipulation",
                            isRight
                              ? "border-[#58cc02] bg-[#f1fce8] text-[#46a302]"
                              : isWrong
                              ? "border-[#ff4b4b] bg-[#fff0f0] text-[#ff4b4b]"
                              : "border-[#e5e7eb] bg-white text-ink shadow-[0_3px_0_#d1d5db]"
                          )}
                        >
                          {tok.gu}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {check.options.map((opt, idx) => {
                      const isRight = solved && idx === check.correctIndex;
                      const isWrong = wrongPick === opt.label;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={solved}
                          onClick={() => {
                            if (opt.gu) void say(opt.gu);
                            if (idx === check.correctIndex) {
                              playPop();
                              setQSolved((prev) => ({ ...prev, [qIdx]: true }));
                              setWrongPick(null);
                              setPraise(celebrateCorrect());
                            } else {
                              playWhoosh();
                              setWrongPick(opt.label);
                            }
                          }}
                          className={cn(
                            "flex min-h-[54px] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-extrabold transition touch-manipulation",
                            isRight
                              ? "border-[#58cc02] bg-[#f1fce8] text-[#46a302]"
                              : isWrong
                              ? "border-[#ff4b4b] bg-[#fff0f0] text-[#ff4b4b]"
                              : "border-[#e5e7eb] bg-white text-ink shadow-[0_3px_0_#d1d5db]"
                          )}
                        >
                          {opt.emoji && <span className="text-2xl">{opt.emoji}</span>}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {solved && (
                  <div className="space-y-3 rounded-2xl border-2 border-[#b8f28b] bg-[#f1fce8] p-3.5">
                    <div className="text-sm font-extrabold text-[#46a302]">✓ {check.explanation}</div>
                    {praise && <PraiseBadge praise={praise} />}
                    <Button
                      size="lg"
                      onClick={() => {
                        setWrongPick(null);
                        setPraise(null);
                        if (qIdx + 1 < storyQuestions.length) {
                          setQIdx((i) => i + 1);
                        } else {
                          setPhase("match");
                        }
                      }}
                      className="min-h-[48px] w-full"
                    >
                      {qIdx + 1 < storyQuestions.length ? "Next Question" : "Play Word Match Finale"}{" "}
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* ================= PHASE 4: WORD MATCH FINALE ================= */}
      {phase === "match" && (
        <div data-testid="story-book-match" className="story-in card flex flex-col gap-4 p-4">
          <div className="text-center">
            <span className="rounded-full bg-[#fff5e4] px-3 py-1 text-xs font-extrabold text-[#c86d00]">
              Book Finale · Match the Words
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-ink">
              Tap a Gujarati word, then its English match!
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2.5">
              {story.matchPairs.map((pair) => {
                const done = Boolean(matchedGu[pair.gu]);
                const sel = selectedGu === pair.gu;
                return (
                  <button
                    key={pair.gu}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      setSelectedGu(pair.gu);
                      void say(pair.gu);
                    }}
                    className={cn(
                      "gu flex min-h-[58px] items-center justify-center gap-1.5 rounded-2xl border-2 px-3 text-xl font-bold transition touch-manipulation",
                      done
                        ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302] opacity-70"
                        : sel
                        ? "border-[#1cb0f6] bg-[#eef9ff] text-[#1488c4] shadow-[0_3px_0_#1cb0f6]"
                        : "border-[#e5e7eb] bg-white text-ink shadow-[0_3px_0_#d1d5db]"
                    )}
                  >
                    {done && <Check className="h-4 w-4" />}
                    <span>{pair.gu}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5">
              {shuffledRight.map((pair) => {
                const done = Boolean(matchedGu[pair.gu]);
                const wrong = wrongPairKey === pair.gu;
                return (
                  <button
                    key={pair.gu}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchRight(pair.gu)}
                    className={cn(
                      "flex min-h-[58px] items-center justify-center gap-1.5 rounded-2xl border-2 px-3 text-sm font-extrabold transition touch-manipulation",
                      done
                        ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302] opacity-70"
                        : wrong
                        ? "border-[#ff4b4b] bg-[#fff0f0] text-[#ff4b4b]"
                        : "border-[#e5e7eb] bg-white text-ink shadow-[0_3px_0_#d1d5db]"
                    )}
                  >
                    <span>{pair.emoji}</span>
                    <span>{pair.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= PHASE 5: BOOK COMPLETE ================= */}
      {phase === "done" && (
        <div data-testid="story-complete" className="story-in flex flex-col items-center gap-4 py-4 text-center">
          <Mascot mood="cheer" className="h-24 w-24" featherStyle={featherStyle} />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#58cc02]">
              Book Complete! +25 XP
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">{story.title}</h2>
            <div className="gu text-lg font-bold text-[#c86d00]">{story.titleGu}</div>
          </div>
          {progress && (
            <div className="w-full space-y-2">
              <QuestStrip progress={progress} />
              <TomorrowTeaser progress={progress} />
              <ParentShareLink />
            </div>
          )}
          <div className="flex w-full gap-2.5 pt-2">
            <Button
              size="lg"
              variant="paper"
              onClick={() => {
                setPhase("cover");
                setPageIdx(0);
                setQSolved({});
                setMatchedGu({});
              }}
              className="min-h-[50px] flex-1"
            >
              Read Again
            </Button>
            <Button size="lg" onClick={onExit} className="min-h-[50px] flex-1">
              <Home className="h-4 w-4" /> Home
            </Button>
          </div>
        </div>
      )}

      {/* ================= FIXED BOOK PAGE-TURN FOOTER (CLEAR OF NETLIFY BADGE!) ================= */}
      {phase === "reading" && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#e7d8b9] bg-[#fffdf7]/95 px-4 pt-3 backdrop-blur"
          style={{
            paddingBottom: "calc(14px + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))",
          }}
        >
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <Button
              size="md"
              variant="paper"
              data-testid="book-prev-btn"
              onClick={goPrevPage}
              className="min-h-[48px] flex-1"
            >
              <ArrowLeft className="h-5 w-5" /> {pageIdx === 0 ? "Cover" : "Back"}
            </Button>
            <Button
              size="md"
              data-testid="book-next-btn"
              onClick={goNextPage}
              className="min-h-[48px] flex-1"
            >
              {pageIdx + 1 < story.lines.length ? "Next Page" : "Story Quiz"}{" "}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
