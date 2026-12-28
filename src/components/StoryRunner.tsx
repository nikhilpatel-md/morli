"use client";

import { ArrowLeft, Check, Eye, Sparkles, Turtle, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { isYoungTrack, type KidId, type KidProgress, type Story, type StoryLine, type StoryWordToken } from "@/content/types";
import { cn } from "@/lib/cn";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { say, saySlow } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { TomorrowTeaser } from "./StickerAlbum";
import { QuestStrip } from "./DailyQuests";
import { ParentShareLink } from "./ShareMorli";
import { SpeakCompare } from "./SpeakCompare";
import { PraiseBadge } from "./PraiseBadge";
import { Button } from "./ui/button";
import { WordArt } from "./WordArt";

type Phase = "reading" | "match" | "done";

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
  const [phase, setPhase] = useState<Phase>("reading");
  const [revealedCount, setRevealedCount] = useState(1);
  const [activeToken, setActiveToken] = useState<{ lineId: string; idx: number; token: StoryWordToken } | null>(null);
  const [solvedChecks, setSolvedChecks] = useState<Record<string, boolean>>({});
  const [doneActions, setDoneActions] = useState<Record<string, boolean>>({});
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [praise, setPraise] = useState<Praise | null>(null);
  // v7.0: Round 1 shows English on Line 1, fades out English on later lines with a "Show hint" button
  const [showTranslations, setShowTranslations] = useState(false);
  const [revealedLineHints, setRevealedLineHints] = useState<Record<string, boolean>>({});
  const targetWordSet = useMemo(() => new Set(story.targetWords ?? []), [story.targetWords]);

  // Finale Match Pairs state
  const [selectedGu, setSelectedGu] = useState<string | null>(null);
  const [matchedGu, setMatchedGu] = useState<Record<string, boolean>>({});
  const [wrongPairKey, setWrongPairKey] = useState<string | null>(null);
  const completedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const shuffledRight = useMemo(
    () => shuffleDeterministic(story.matchPairs, story.levelId * 31 + 7),
    [story]
  );

  const currentLine = story.lines[revealedCount - 1];
  const pendingCheck =
    phase === "reading" && currentLine?.checkAfter && !solvedChecks[currentLine.id]
      ? currentLine.checkAfter
      : null;

  // Auto-play newly revealed line
  useEffect(() => {
    if (phase !== "reading") return;
    const latest = story.lines[revealedCount - 1];
    if (latest) {
      void say(latest.gu);
    }
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [phase, revealedCount, story.lines]);

  // Complete callback when done
  useEffect(() => {
    if (phase === "done" && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  }, [phase, onComplete]);

  const totalSteps = story.lines.length + 1; // lines + match finale
  const completedSteps =
    phase === "done"
      ? totalSteps
      : phase === "match"
        ? story.lines.length + Object.keys(matchedGu).length / Math.max(1, story.matchPairs.length)
        : Math.max(0.2, revealedCount - (pendingCheck ? 0.4 : 0));
  const pct = Math.min(100, Math.round((completedSteps / totalSteps) * 100));

  function handleWordTap(lineObj: StoryLine, idx: number, token: StoryWordToken) {
    setActiveToken({ lineId: lineObj.id, idx, token });
    void say(token.gu);

    // If there's an active tap-word check on this line, tapping the right word solves it!
    if (
      lineObj.id === currentLine?.id &&
      pendingCheck?.kind === "tap-word" &&
      token.gu === pendingCheck.targetWordGu
    ) {
      setSolvedChecks((prev) => ({ ...prev, [lineObj.id]: true }));
      setWrongPick(null);
      setPraise(celebrateCorrect({ speakPraise: false }));
    }
  }

  function handlePickOption(lineId: string, idx: number, correctIndex: number) {
    if (idx === correctIndex) {
      setSolvedChecks((prev) => ({ ...prev, [lineId]: true }));
      setWrongPick(null);
      setPraise(celebrateCorrect());
    } else {
      setWrongPick(lineId + "-" + idx);
    }
  }

  function handleAdvance() {
    setActiveToken(null);
    setPraise(null);
    setWrongPick(null);
    if (revealedCount < story.lines.length) {
      setRevealedCount((c) => c + 1);
    } else {
      setPhase("match");
    }
  }

  function handleMatchRight(pairGu: string) {
    if (!selectedGu || matchedGu[pairGu]) return;
    if (selectedGu === pairGu) {
      const nextMatched = { ...matchedGu, [pairGu]: true };
      setMatchedGu(nextMatched);
      setSelectedGu(null);
      setWrongPairKey(null);
      setPraise(celebrateCorrect());
      if (Object.keys(nextMatched).length === story.matchPairs.length) {
        setTimeout(() => setPhase("done"), 650);
      }
    } else {
      setWrongPairKey(pairGu);
      setTimeout(() => setWrongPairKey(null), 500);
    }
  }

  if (phase === "done") {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 py-6 text-center" data-testid="story-complete">
        <Mascot mood="cheer" featherStyle={featherStyle} className="h-32 w-36" />
        <div className="rounded-full bg-[#f3e8ff] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#9b51e0]">
          📖 {story.badge} Complete!
        </div>
        <h2 className="text-2xl font-bold text-ink">{story.title}</h2>
        <p className="gu text-xl font-bold text-[#1488c4]">{story.titleGu}</p>
        <div className="flex items-center gap-3">
          <span className="rounded-2xl border-2 border-[#ffc800] bg-[#fffbeb] px-4 py-2 text-base font-bold text-[#d97d00]">
            +25 XP 💎
          </span>
          <span className="rounded-2xl border-2 border-[#a5ed6e] bg-[#e8f8dc] px-4 py-2 text-base font-bold text-[#46a302]">
            Story Badge 🏅
          </span>
        </div>
        {progress && (
          <>
            <QuestStrip progress={progress} />
            <TomorrowTeaser progress={progress} />
            <ParentShareLink />
          </>
        )}
        <Button onClick={onExit} className="mt-2 w-full max-w-sm uppercase tracking-wider" data-testid="story-done-btn">
          Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 pb-28" data-testid="story-runner">
      {/* Top Progress Bar */}
      <div className="sticky top-0 z-20 flex items-center gap-3 bg-[#f9fafb]/95 py-2 backdrop-blur">
        <button
          type="button"
          onClick={onExit}
          aria-label="Close story"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft hover:text-ink touch-manipulation"
        >
          <X className="h-5 w-5" />
        </button>
        {(revealedCount > 1 || phase === "match") && (
          <button
            type="button"
            data-testid="story-back-btn"
            onClick={() => {
              if (phase === "match") {
                setPhase("reading");
              } else if (revealedCount > 1) {
                setRevealedCount((c) => Math.max(1, c - 1));
              }
            }}
            className="flex h-10 shrink-0 items-center gap-1 rounded-full border-2 border-[#c2e7ff] bg-[#eef9ff] px-3 text-xs font-extrabold text-[#1488c4] shadow-[0_2px_0_#c2e7ff] active:translate-y-0.5 touch-manipulation"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
            style={{ width: pct + "%" }}
          />
        </div>
        <span className="shrink-0 rounded-full bg-[#f3e8ff] px-2.5 py-1 text-xs font-bold text-[#9b51e0]">
          {story.icon} {story.badge}
        </span>
      </div>

      {/* Story Header */}
      <div className="card flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#f3e8ff] text-3xl">
            {story.icon}
          </div>
          <div>
            <div className="text-base font-bold text-ink">{story.title}</div>
            <div className="gu text-sm font-bold text-[#9b51e0]">{story.titleGu}</div>
            <div className="text-xs text-soft">Tap any dotted Gujarati word to hear &amp; translate it!</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowTranslations((v) => !v)}
          className="shrink-0 rounded-xl border-2 border-[#e5e7eb] bg-white px-2.5 py-1.5 text-xs font-bold text-soft hover:text-ink touch-manipulation"
        >
          {showTranslations ? "Hide English" : "Show English"}
        </button>
      </div>

      {/* v7.0: Highlighted Target Study Words bar (tap any word to hear it) */}
      {story.targetWords && story.targetWords.length > 0 && (
        <div
          data-testid="story-target-words"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-[#ffd699] bg-[#fff8eb] px-3.5 py-2.5"
        >
          <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-[#c86d00]">
            Study words:
          </span>
          {story.targetWords.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => void say(w)}
              className="gu inline-flex items-center gap-1 rounded-full border border-[#ffbb55] bg-[#fff0cc] px-2.5 py-0.5 text-sm font-bold text-[#8a4700] transition active:scale-95 touch-manipulation"
            >
              <span>{w}</span>
              <Volume2 className="h-3 w-3 text-[#c86d00]" />
            </button>
          ))}
        </div>
      )}

      {/* READING PHASE */}
      {phase === "reading" && (
        <div className="flex flex-col gap-3.5">
          {story.lines.slice(0, revealedCount).map((lineObj) => {
            const isActiveLine = activeToken?.lineId === lineObj.id;
            const check = lineObj.checkAfter;
            const checkSolved = Boolean(solvedChecks[lineObj.id]);

            return (
              <div key={lineObj.id} className="story-in flex flex-col gap-2.5">
                <div className="card flex flex-col gap-2.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef9ff] text-xl">
                        {lineObj.emoji}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wide text-soft">
                        {lineObj.speaker}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void say(lineObj.gu)}
                        aria-label="Hear line"
                        className="inline-flex h-9 items-center gap-1 rounded-full border-2 border-[#84d8ff] bg-[#ddf4ff] px-3 text-xs font-bold text-[#1488c4] active:translate-y-0.5 touch-manipulation"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> Hear
                      </button>
                      <button
                        type="button"
                        onClick={() => void saySlow(lineObj.gu)}
                        aria-label="Hear line slowly"
                        className="inline-flex h-9 items-center gap-1 rounded-full border-2 border-[#e9cca3] bg-[#fff5e4] px-2.5 text-xs font-bold text-ink active:translate-y-0.5 touch-manipulation"
                      >
                        <Turtle className="h-3.5 w-3.5 text-[#d97d00]" /> Slow
                      </button>
                    </div>
                  </div>

                  {/* Tappable Gujarati Word Tokens (with target words highlighted) */}
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-2 pt-1 leading-relaxed">
                    {lineObj.tokens.map((tok, idx) => {
                      const isSelected = isActiveLine && activeToken?.idx === idx;
                      const isTarget = Boolean(tok.highlight || targetWordSet.has(tok.gu));
                      return (
                        <button
                          key={idx}
                          type="button"
                          data-testid="story-word"
                          data-word-gu={tok.gu}
                          data-target-word={isTarget ? "true" : "false"}
                          onClick={() => handleWordTap(lineObj, idx, tok)}
                          className={cn(
                            "gu inline-flex items-baseline rounded-xl px-2 py-1 text-xl font-bold transition touch-manipulation",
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

                  {/* Floating Duolingo-style Word Popup */}
                  {isActiveLine && activeToken && (
                    <div
                      data-testid="word-tooltip"
                      className="story-in flex items-center justify-between gap-3 rounded-2xl border-2 border-[#84d8ff] bg-[#eef9ff] px-3.5 py-2.5"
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
                          <div className="text-sm font-bold text-ink">{activeToken.token.en}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void say(activeToken.token.gu)}
                        aria-label="Replay word"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1cb0f6] text-white active:scale-95 touch-manipulation"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {showTranslations && (
                    <div className="border-t border-[#f3f4f6] pt-2 text-xs font-medium text-soft">
                      {lineObj.en}
                    </div>
                  )}

                  {/* Interactive Scene Beat (#13) */}
                  {lineObj.sceneAction && (
                    <div className="pt-1">
                      {!doneActions[lineObj.id] ? (
                        <button
                          type="button"
                          data-testid={`scene-action-${lineObj.id}`}
                          onClick={() => {
                            setDoneActions((prev) => ({ ...prev, [lineObj.id]: true }));
                            setPraise(celebrateCorrect({ speakPraise: false }));
                          }}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#ffc800] border-b-4 bg-[#fff8eb] px-4 py-2.5 text-xs font-extrabold text-[#b45309] transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
                        >
                          <span className="text-base">{lineObj.sceneAction.emoji}</span>
                          <span>{lineObj.sceneAction.label}</span>
                        </button>
                      ) : (
                        <div
                          data-testid={`scene-action-done-${lineObj.id}`}
                          className="story-in flex items-center gap-2.5 rounded-2xl border-2 border-[#a5ed6e] bg-[#f6ffed] px-3.5 py-2.5 text-xs"
                        >
                          <span className="text-lg">{lineObj.sceneAction.emoji}</span>
                          <div>
                            <div className="font-extrabold text-[#46a302]">✓ {lineObj.sceneAction.doneLabel}</div>
                            <div className="font-medium text-ink">{lineObj.sceneAction.revealNote}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* On-Device Speak & Compare on latest scene (#14) */}
                  {lineObj.id === currentLine?.id && (
                    <SpeakCompare
                      compact
                      targetGu={isActiveLine && activeToken ? activeToken.token.gu : lineObj.gu}
                      targetLatin={isActiveLine && activeToken ? activeToken.token.latin : lineObj.latin}
                      className="mt-1"
                    />
                  )}
                </div>

                {/* Embedded Interactive Check */}
                {check && lineObj.id === currentLine?.id && !checkSolved && (
                  <div
                    data-testid="story-check"
                    className="story-in rounded-2xl border-2 border-[#ce82ff] bg-[#faf5ff] p-4"
                  >
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9b51e0]">
                      <Sparkles className="h-4 w-4" /> Quick Story Check
                    </div>
                    <p className="mb-3 text-base font-bold text-ink">{check.promptEn}</p>

                    {check.kind === "tap-word" ? (
                      <div className="flex flex-wrap gap-2">
                        {lineObj.tokens
                          .filter((t, i, arr) => arr.findIndex((x) => x.gu === t.gu) === i)
                          .map((tok, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                void say(tok.gu);
                                if (tok.gu === check.targetWordGu) {
                                  setSolvedChecks((prev) => ({ ...prev, [lineObj.id]: true }));
                                  setWrongPick(null);
                                  setPraise(celebrateCorrect({ speakPraise: false }));
                                } else {
                                  setWrongPick(lineObj.id + "-tw-" + i);
                                }
                              }}
                              className={cn(
                                "duo-choice gu px-3.5 py-2 text-lg font-bold touch-manipulation",
                                wrongPick === lineObj.id + "-tw-" + i && "!border-[#ff4b4b] !bg-[#fff0f0]"
                              )}
                            >
                              {tok.gu}
                            </button>
                          ))}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {check.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handlePickOption(lineObj.id, idx, check.correctIndex)}
                            className={cn(
                              "duo-choice flex items-center justify-between gap-2 px-4 py-3 text-left touch-manipulation",
                              wrongPick === lineObj.id + "-" + idx && "!border-[#ff4b4b] !bg-[#fff0f0]"
                            )}
                          >
                            <span className="flex items-center gap-2 text-sm font-bold text-ink">
                              {opt.emoji && <WordArt emoji={opt.emoji} gu={opt.gu} size="xs" />}
                              <span>{opt.label}</span>
                            </span>
                            {opt.gu && (
                              <span className="gu text-base font-bold text-[#1488c4]">{opt.gu}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {check && checkSolved && (
                  <div className="flex items-center gap-2 rounded-2xl border-2 border-[#a5ed6e] bg-[#e8f8dc] px-3.5 py-2 text-xs font-bold text-[#3f8f00]">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{check.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      )}

      {/* MATCH THE STORY WORDS FINALE */}
      {phase === "match" && (
        <div className="card story-in flex flex-col gap-4 p-4" data-testid="story-match-finale">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-[#9b51e0]">
              Story Finale · Match the Words!
            </div>
            <h3 className="text-lg font-bold text-ink">Tap a Gujarati word, then tap its meaning</h3>
          </div>
          {praise && (
            <div className="flex justify-center">
              <PraiseBadge praise={praise} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2.5">
              {story.matchPairs.map((pair) => {
                const done = Boolean(matchedGu[pair.gu]);
                const selected = selectedGu === pair.gu;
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
                      "duo-choice flex flex-col items-center justify-center p-3 text-center touch-manipulation",
                      done && "!border-[#a5ed6e] !bg-[#e8f8dc] opacity-60",
                      selected && "!border-[#1cb0f6] !bg-[#ddf4ff]"
                    )}
                  >
                    <span className="gu text-xl font-bold text-ink">{pair.gu}</span>
                    {isYoungTrack(kidId) && (
                      <span className="text-xs font-semibold text-[#1488c4]">{pair.latin}</span>
                    )}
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
                      "duo-choice flex items-center justify-center gap-2 p-3 text-center touch-manipulation",
                      done && "!border-[#a5ed6e] !bg-[#e8f8dc] opacity-60",
                      wrong && "!border-[#ff4b4b] !bg-[#fff0f0]"
                    )}
                  >
                    <WordArt emoji={pair.emoji} gu={pair.gu} size="xs" />
                    <span className="text-sm font-bold text-ink">{pair.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sticky Continue Tray */}
      {phase === "reading" && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#e5e7eb] bg-white/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            {praise ? (
              <PraiseBadge praise={praise} />
            ) : (
              <span className="text-xs font-bold text-soft">
                Line {revealedCount} of {story.lines.length}
              </span>
            )}
            <Button
              onClick={handleAdvance}
              disabled={Boolean(pendingCheck)}
              data-testid="story-continue-btn"
              className="min-w-[150px] uppercase tracking-wider"
            >
              {pendingCheck
                ? "Answer Check"
                : revealedCount < story.lines.length
                  ? "Continue"
                  : "Match Words"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
