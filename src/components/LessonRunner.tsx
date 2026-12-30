"use client";

import { recapIdsForText } from "@/lib/weekly-recap";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  Lightbulb,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { itemSpoken } from "@/content/morli";
import { isYoungTrack, type KidId, type KidProgress, type Lesson, type TeachItem } from "@/content/types";
import { cn } from "@/lib/cn";
import {
  buildLessonQueue,
  shuffleSeeded,
  type LessonExercise,
  type MatchPairEntry,
} from "@/lib/lesson-queue";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { getLatinMode, getNextLessonAfter } from "@/lib/progress";
import { say, saySlow } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { TomorrowTeaser } from "./StickerAlbum";
import { QuestStrip } from "./DailyQuests";
import { ParentShareLink } from "./ShareMorli";
import { ProgressiveTrace } from "./ProgressiveTrace";
import { AudioPair, LatinText, useAutoSpeak } from "./Speak";
import { SpeakCompare } from "./SpeakCompare";
import { Button } from "./ui/button";
import { WordArt } from "./WordArt";

export function LessonRunner({
  lesson,
  kidId,
  progress,
  onExit,
  onComplete,
  onSpacedHit,
  onRecapMiss,
  onNextLesson,
}: {
  lesson: Lesson;
  kidId: KidId;
  progress: KidProgress;
  onExit: () => void;
  onComplete: (stars: number) => void;
  onSpacedHit: (itemId: string, correct: boolean) => void;
  onRecapMiss?: (itemId: string) => void;
  onNextLesson?: (nextLessonId: string) => void;
}) {
  const queue = useMemo(() => buildLessonQueue(lesson, kidId), [lesson, kidId]);
  const nextLesson = useMemo(() => getNextLessonAfter(lesson.id), [lesson.id]);
  const latinMeet = getLatinMode(kidId, progress, lesson, false);
  const latinPractice = getLatinMode(kidId, progress, lesson, true);

  type SavedStep = {
    feedback: "right" | "wrong" | null;
    pickedId: string | null;
    matchedPairs: Record<string, boolean>;
    pickedTileIdxs: number[];
    hintShown: boolean;
    hintUsed: boolean;
    sgPickedIdx: number | null;
    matraPickedGu: string | null;
    wrongMsg: string;
  };

  const [exIdx, setExIdx] = useState(0);
  const [maxReachedIdx, setMaxReachedIdx] = useState(0);
  const [savedSteps, setSavedSteps] = useState<Record<number, SavedStep>>({});
  const [done, setDone] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [praise, setPraise] = useState<Praise | null>(null);
  const [wrongMsg, setWrongMsg] = useState<string>("");
  const [pickedId, setPickedId] = useState<string | null>(null);

  // English hint fade-out state (v7.0)
  const [hintShown, setHintShown] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);

  // Spelling/Grammar & Matra Ladder state (v7.0)
  const [sgPickedIdx, setSgPickedIdx] = useState<number | null>(null);
  const [matraPickedGu, setMatraPickedGu] = useState<string | null>(null);
  const [activeMatraStep, setActiveMatraStep] = useState<string | null>(null);

  // Match Pairs state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, boolean>>({});
  const [shakeRightId, setShakeRightId] = useState<string | null>(null);

  // Build state
  const [pickedTileIdxs, setPickedTileIdxs] = useState<number[]>([]);

  // Prevent double-counting XP, spaced hits, mistakes, or praise when going back
  const scoredIdxRef = useRef<Set<number>>(new Set());

  // Trace state (managed per-letter inside ProgressiveTrace)

  const completedRef = useRef(false);
  const wrongAudioTimerRef = useRef<number | null>(null);

  function clearWrongAudioTimer() {
    if (wrongAudioTimerRef.current !== null) {
      window.clearTimeout(wrongAudioTimerRef.current);
      wrongAudioTimerRef.current = null;
    }
  }

  useEffect(() => () => clearWrongAudioTimer(), []);

  // Reset when lesson changes
  useEffect(() => {
    setExIdx(0);
    setMaxReachedIdx(0);
    setSavedSteps({});
    setDone(false);
    setMistakes(0);
    setFeedback(null);
    setPraise(null);
    setWrongMsg("");
    setPickedId(null);
    setHintShown(false);
    setHintUsed(false);
    setSgPickedIdx(null);
    setMatraPickedGu(null);
    setActiveMatraStep(null);
    setSelectedLeft(null);
    setMatchedPairs({});
    setShakeRightId(null);
    setPickedTileIdxs([]);
    scoredIdxRef.current = new Set();
    completedRef.current = false;
    clearWrongAudioTimer();
  }, [lesson.id]);

  const current: LessonExercise | undefined = queue[exIdx];

  // Auto-speak audio for the active exercise
  const autoSpeakText = useMemo(() => {
    if (done || !current) return undefined;
    if (current.kind === "meet") return itemSpoken(current.item);
    if (current.kind === "hear-pick") return itemSpoken(current.target);
    if (current.kind === "picture-to-letter") return current.target.startWord?.gu ?? itemSpoken(current.target);
    if (current.kind === "meaning-pick") return itemSpoken(current.target);
    if (current.kind === "trace") return current.sayText;
    if (current.kind === "build") return current.task.gu;
    if (current.kind === "explanation") return current.card.examples[0]?.gu;
    if (current.kind === "matra-ladder") return current.targetStep.gu;
    if (current.kind === "spelling-grammar") return current.task.sayGu ?? current.task.gu;
    return undefined;
  }, [done, current]);

  useAutoSpeak(autoSpeakText, `${lesson.id}-${exIdx}-${current?.id ?? ""}`, Boolean(autoSpeakText));

  // Trigger onComplete once when done
  useEffect(() => {
    if (done && !completedRef.current) {
      completedRef.current = true;
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onComplete(stars);
    }
  }, [done, mistakes, onComplete]);

  // Shuffled right column for Match Pairs
  const shuffledRightPairs: MatchPairEntry[] = useMemo(() => {
    if (!current || current.kind !== "match-pairs") return [];
    const shuf = shuffleSeeded(current.pairs, exIdx * 37 + lesson.levelId * 19 + 5);
    if (shuf.length >= 2 && shuf.every((p, i) => p.id === current.pairs[i].id)) {
      [shuf[0], shuf[1]] = [shuf[1], shuf[0]];
    }
    return shuf;
  }, [current, exIdx, lesson.levelId]);

  // Scrambled tiles for Build & SpellingGrammar order-words
  const scrambledBuildTiles = useMemo(() => {
    if (!current) return [];
    const tiles =
      current.kind === "build"
        ? current.task.tiles
        : current.kind === "spelling-grammar" && current.task.kind === "order-words"
        ? current.task.tiles ?? []
        : [];
    if (tiles.length === 0) return [];
    const indexed = tiles.map((text, idx) => ({ text, idx }));
    const shuf = shuffleSeeded(indexed, exIdx * 43 + lesson.levelId * 11 + 3);
    if (shuf.length >= 2 && shuf.every((t, i) => t.idx === i)) {
      [shuf[0], shuf[1]] = [shuf[1], shuf[0]];
    }
    return shuf;
  }, [current, exIdx, lesson.levelId]);

  function snapshotCurrent(): SavedStep {
    return {
      feedback,
      pickedId,
      matchedPairs,
      pickedTileIdxs,
      hintShown,
      hintUsed,
      sgPickedIdx,
      matraPickedGu,
      wrongMsg,
    };
  }

  function navigateTo(targetIdx: number) {
    clearWrongAudioTimer();
    const snap = snapshotCurrent();
    const nextSaved = { ...savedSteps, [exIdx]: snap };
    setSavedSteps(nextSaved);
    const restored = nextSaved[targetIdx];
    setExIdx(targetIdx);
    setMaxReachedIdx((m) => Math.max(m, targetIdx));
    setPraise(null);
    setSelectedLeft(null);
    setShakeRightId(null);
    setActiveMatraStep(null);
    if (restored) {
      setFeedback(restored.feedback);
      setPickedId(restored.pickedId);
      setMatchedPairs(restored.matchedPairs);
      setPickedTileIdxs(restored.pickedTileIdxs);
      setHintShown(restored.hintShown);
      setHintUsed(restored.hintUsed);
      setSgPickedIdx(restored.sgPickedIdx);
      setMatraPickedGu(restored.matraPickedGu);
      setWrongMsg(restored.wrongMsg);
    } else {
      setFeedback(null);
      setPickedId(null);
      setMatchedPairs({});
      setPickedTileIdxs([]);
      setHintShown(false);
      setHintUsed(false);
      setSgPickedIdx(null);
      setMatraPickedGu(null);
      setWrongMsg("");
    }
  }

  function goBack() {
    if (exIdx > 0) navigateTo(exIdx - 1);
  }

  function goForward() {
    if (exIdx < maxReachedIdx && exIdx + 1 < queue.length) navigateTo(exIdx + 1);
  }

  function advance() {
    if (exIdx + 1 < queue.length) {
      navigateTo(exIdx + 1);
    } else {
      clearWrongAudioTimer();
      setDone(true);
    }
  }

  function handleChoicePick(choice: TeachItem, target: TeachItem) {
    if (feedback === "right") return;
    clearWrongAudioTimer();
    setPickedId(choice.id);
    const alreadyScored = scoredIdxRef.current.has(exIdx);
    if (choice.id === target.id) {
      setFeedback("right");
      setWrongMsg("");
      if (!alreadyScored) {
        scoredIdxRef.current.add(exIdx);
        setPraise(celebrateCorrect());
        onSpacedHit(target.id, true);
      }
    } else {
      if (!alreadyScored) {
        setMistakes((m) => m + 1);
        onSpacedHit(target.id, false);
      }
      setFeedback("wrong");
      setWrongMsg(`You tapped ${choice.gu} (${choice.latin}). Listen to ${choice.gu}, then the right sound!`);
      // Replay what the child tapped first, pause briefly, then play the target sound so they hear the contrast
      void say(itemSpoken(choice));
      wrongAudioTimerRef.current = window.setTimeout(() => {
        wrongAudioTimerRef.current = null;
        void saySlow(itemSpoken(target));
      }, 950);
    }
  }

  function reportRecapMiss(gu: string) {
    for (const id of recapIdsForText(gu)) onRecapMiss?.(id);
  }

  function handlePairTapRight(entry: MatchPairEntry) {
    if (!current || current.kind !== "match-pairs") return;
    if (!selectedLeft || matchedPairs[entry.id]) return;

    if (selectedLeft === entry.id) {
      const nextMatched = { ...matchedPairs, [entry.id]: true };
      setMatchedPairs(nextMatched);
      setSelectedLeft(null);
      setShakeRightId(null);
      const nextPraise = celebrateCorrect();
      setPraise(nextPraise);
      if (Object.keys(nextMatched).length === current.pairs.length) {
        setFeedback("right");
      }
    } else {
      setMistakes((m) => m + 1);
      reportRecapMiss(entry.leftGu);
      setShakeRightId(entry.id);
      setTimeout(() => setShakeRightId(null), 420);
    }
  }

  function handleCheckBuild() {
    if (!current) return;
    const tiles =
      current.kind === "build"
        ? current.task.tiles
        : current.kind === "spelling-grammar" && current.task.kind === "order-words"
        ? current.task.tiles ?? []
        : null;
    const targetGu =
      current.kind === "build"
        ? current.task.gu
        : current.kind === "spelling-grammar"
        ? current.task.gu ?? ""
        : "";
    if (!tiles) return;
    const built = pickedTileIdxs.map((i) => tiles[i]).join(" ");
    const alreadyScored = scoredIdxRef.current.has(exIdx);
    if (built === targetGu) {
      setFeedback("right");
      setWrongMsg("");
      if (!alreadyScored) {
        scoredIdxRef.current.add(exIdx);
        setPraise(celebrateCorrect());
      }
    } else {
      if (!alreadyScored) {
        setMistakes((m) => m + 1);
        reportRecapMiss(targetGu);
      }
      setFeedback("wrong");
      setWrongMsg(`Correct order: ${targetGu}`);
      void saySlow(targetGu);
    }
  }

  function handleMatraLadderPick(gu: string, targetGu: string) {
    if (feedback === "right") return;
    void say(gu);
    setMatraPickedGu(gu);
    const alreadyScored = scoredIdxRef.current.has(exIdx);
    if (gu === targetGu) {
      setFeedback("right");
      setWrongMsg("");
      if (!alreadyScored) {
        scoredIdxRef.current.add(exIdx);
        setPraise(celebrateCorrect());
      }
    } else {
      if (!alreadyScored) {
        setMistakes((m) => m + 1);
        reportRecapMiss(targetGu);
      }
      setFeedback("wrong");
      setWrongMsg(`You tapped ${gu}. Listen again and find ${targetGu}!`);
    }
  }

  function handleSpellingGrammarPick(idx: number, correctIndex: number, optGu: string, explanation: string) {
    if (feedback === "right") return;
    if (/[\u0A80-\u0AFF]/.test(optGu)) void say(optGu);
    setSgPickedIdx(idx);
    const alreadyScored = scoredIdxRef.current.has(exIdx);
    if (idx === correctIndex) {
      setFeedback("right");
      setWrongMsg("");
      if (!alreadyScored) {
        scoredIdxRef.current.add(exIdx);
        setPraise(celebrateCorrect());
      }
    } else {
      if (!alreadyScored) setMistakes((m) => m + 1);
      setFeedback("wrong");
      setWrongMsg(explanation);
    }
  }

  const pct = done
    ? 100
    : Math.max(8, Math.round(((exIdx + (feedback === "right" ? 1 : 0.25)) / Math.max(1, queue.length)) * 100));

  // ===== LESSON COMPLETE SCREEN =====
  if (done) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const xpGain = lesson.isCheck ? 30 : 20;
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-8 text-center">
        <Mascot mood="cheer" className="h-28 w-28" />
        <div className="space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#58cc02]">
            Lesson Complete!
          </div>
          <h2 className="text-3xl font-extrabold text-ink">
            {lesson.code} · {lesson.title}
          </h2>
          <p className="text-sm font-semibold text-soft">
            {stars === 3 ? "Perfect round!" : "Awesome practice!"}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[#ffd699] bg-[#fff8eb] p-4 shadow-[0_3px_0_#ffd699]">
            <div className="text-xs font-extrabold uppercase text-[#d97d00]">Total XP</div>
            <div className="mt-1 text-2xl font-extrabold text-[#d97d00]">+{xpGain} XP</div>
          </div>
          <div className="rounded-2xl border-2 border-[#b8f28b] bg-[#f1fce8] p-4 shadow-[0_3px_0_#b8f28b]">
            <div className="text-xs font-extrabold uppercase text-[#46a302]">Stars</div>
            <div className="mt-1 text-2xl font-extrabold text-[#46a302]">
              {"⭐".repeat(stars)}
            </div>
          </div>
        </div>

        <QuestStrip progress={progress} />
            <TomorrowTeaser progress={progress} />
        <ParentShareLink />

        <div className="flex w-full flex-col gap-3 pt-2">
          {nextLesson && onNextLesson && (
            <Button
              size="lg"
              data-testid="next-lesson-btn"
              onClick={() => onNextLesson(nextLesson.id)}
              className="w-full uppercase tracking-wider"
            >
              Next: {nextLesson.code} {nextLesson.title} <ArrowRight className="h-5 w-5" />
            </Button>
          )}
          <Button
            size="lg"
            variant="paper"
            data-testid="back-to-path-btn"
            onClick={onExit}
            className="w-full uppercase tracking-wider"
          >
            Back to Path
          </Button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div
      className="mx-auto flex min-h-[calc(100dvh-24px)] max-w-lg flex-col px-4 pt-3"
      style={{ paddingBottom: "calc(170px + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))" }}
    >
      {/* DUOLINGO TOP PROGRESS HEADER */}
      <div className="mb-5 flex items-center gap-2">
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit lesson"
          data-testid="exit-lesson-btn"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft shadow-[0_2px_0_#e5e7eb] transition active:translate-y-0.5 touch-manipulation"
        >
          <X className="h-5 w-5" />
        </button>

        {exIdx > 0 && (
          <button
            type="button"
            onClick={goBack}
            aria-label="Previous question"
            data-testid="lesson-back-btn"
            className="flex h-11 shrink-0 items-center gap-1 rounded-full border-2 border-[#c2e7ff] bg-[#eef9ff] px-3.5 text-xs font-extrabold text-[#1488c4] shadow-[0_2px_0_#c2e7ff] transition active:translate-y-0.5 touch-manipulation"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}

        {exIdx < maxReachedIdx && (
          <button
            type="button"
            onClick={goForward}
            aria-label="Next visited question"
            data-testid="lesson-forward-btn"
            className="flex h-11 shrink-0 items-center gap-1 rounded-full border-2 border-[#b8f28b] bg-[#f1fce8] px-3 text-xs font-extrabold text-[#46a302] shadow-[0_2px_0_#b8f28b] transition active:translate-y-0.5 touch-manipulation"
          >
            Next <ArrowRight className="h-4 w-4" />
          </button>
        )}

        <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
            style={{ width: `${pct}%` }}
          >
            <div className="mx-2 mt-1 h-1 rounded-full bg-white/35" />
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-[#f1fce8] px-2.5 py-1 text-xs font-extrabold text-[#46a302]">
          {exIdx + 1}/{queue.length}
        </span>
      </div>


      {/* ===== EXERCISE 0: KID-FRIENDLY EXPLANATION CARD (v7.0) ===== */}
      {current.kind === "explanation" && (
        <div
          className="story-in flex flex-1 flex-col justify-between gap-5"
          data-testid="exercise-explanation"
        >
          <div className="card flex flex-col gap-4 border-2 border-[#ffd699] bg-gradient-to-b from-[#fffbf2] to-white p-5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff0d4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#c86d00]">
                <Lightbulb className="h-3.5 w-3.5" /> {current.card.badge}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-ink">{current.card.title}</h2>
            <p className="text-sm font-bold leading-relaxed text-ink/90">{current.card.body}</p>
            {current.card.tip && (
              <div className="rounded-2xl border-2 border-[#ffe2b3] bg-[#fff8eb] px-4 py-2.5 text-center text-sm font-extrabold text-[#a85a00]">
                <span className="gu">{current.card.tip}</span>
              </div>
            )}
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-soft">
                Tap any example to hear it
              </div>
              <div className="grid grid-cols-1 gap-2">
                {current.card.examples.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => void say(ex.gu)}
                    className="flex items-center justify-between rounded-2xl border-2 border-[#d8f1ff] bg-[#f5fbff] px-4 py-3 text-left shadow-[0_3px_0_#c2e7ff] transition active:translate-y-0.5 touch-manipulation"
                  >
                    <div className="flex items-center gap-3">
                      {ex.emoji && <span className="text-2xl">{ex.emoji}</span>}
                      <div>
                        <div className="gu text-2xl font-bold text-ink">{ex.gu}</div>
                        <div className="text-xs font-bold text-soft">
                          {ex.latin} · {ex.en}
                        </div>
                      </div>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1cb0f6] text-white shadow-[0_2px_0_#1488c4]">
                      <Volume2 className="h-5 w-5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button
            size="lg"
            data-testid="explanation-continue-btn"
            onClick={advance}
            className="w-full uppercase tracking-wider"
          >
            Got it, let&apos;s practice! <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      )}

      {/* ===== EXERCISE: BARAKHADI MATRA-CHANGE LADDER (v7.0) ===== */}
      {current.kind === "matra-ladder" && (
        <div
          className="story-in flex flex-1 flex-col gap-4"
          data-testid="exercise-matra-ladder"
        >
          <div className="text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0d4] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#c86d00]">
              <Sparkles className="h-3.5 w-3.5" /> Vowel-Mark Ladder
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-ink">
              Watch <span className="gu text-2xl text-[#d97d00]">{current.base}</span> change with every mark!
            </h2>
            <p className="text-xs font-bold text-soft">
              Tap any tile to hear it, then pick the sound below
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {current.steps.map((step) => {
              const isSelected = activeMatraStep === step.gu;
              return (
                <button
                  key={step.gu}
                  type="button"
                  data-testid={`ladder-tile-${step.gu}`}
                  onClick={() => {
                    setActiveMatraStep(step.gu);
                    void say(step.gu);
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-2.5 transition active:translate-y-0.5 touch-manipulation",
                    isSelected
                      ? "border-[#ff9600] bg-[#fff5e4] shadow-[0_3px_0_#ff9600]"
                      : "border-[#e5e7eb] bg-white shadow-[0_3px_0_#d1d5db] hover:border-[#ffd699]"
                  )}
                >
                  <span className="gu text-2xl font-bold text-ink">{step.gu}</span>
                  <span className="text-[10px] font-extrabold text-soft">{step.latin}</span>
                </button>
              );
            })}
          </div>

          {activeMatraStep && (
            <div className="rounded-2xl border border-[#ffe2b3] bg-[#fffbf2] px-3 py-2 text-center text-xs font-bold text-[#a85a00]">
              {current.steps.find((s) => s.gu === activeMatraStep)?.markName} ·{" "}
              {current.steps.find((s) => s.gu === activeMatraStep)?.positionEn}
            </div>
          )}

          <div className="card flex flex-col items-center gap-3 p-4">
            <div className="text-sm font-extrabold text-ink">Now hear &amp; pick the matching syllable:</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void say(current.targetStep.gu)}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1cb0f6] text-white shadow-[0_4px_0_#1488c4] active:translate-y-0.5 touch-manipulation"
                aria-label="Hear target syllable"
              >
                <Volume2 className="h-7 w-7" />
              </button>
              {!hintShown ? (
                <button
                  type="button"
                  data-testid="show-hint-btn"
                  onClick={() => {
                    setHintShown(true);
                    setHintUsed(true);
                  }}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] bg-white px-3 text-xs font-extrabold text-soft shadow-[0_2px_0_#e5e7eb] touch-manipulation"
                >
                  <Eye className="h-4 w-4" /> Show hint
                </button>
              ) : (
                <span className="rounded-xl bg-[#fff8eb] px-3 py-2 text-xs font-extrabold text-[#c86d00]">
                  Hint: &ldquo;{current.targetStep.latin}&rdquo; ({current.targetStep.markName})
                </span>
              )}
            </div>

            <div className="grid w-full grid-cols-2 gap-2.5 pt-1">
              {current.options.map((opt) => {
                const isCorrect = opt.gu === current.targetStep.gu;
                const showRight = feedback === "right" && isCorrect;
                const showWrong = feedback === "wrong" && matraPickedGu === opt.gu;
                return (
                  <button
                    key={opt.gu}
                    type="button"
                    disabled={feedback === "right"}
                    data-testid={`matra-opt-${opt.gu}`}
                    data-correct={isCorrect ? "true" : "false"}
                    onClick={() => handleMatraLadderPick(opt.gu, current.targetStep.gu)}
                    className={cn(
                      "flex min-h-[68px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2 transition active:translate-y-0.5 touch-manipulation",
                      showRight
                        ? "border-[#58cc02] bg-[#f1fce8] shadow-[0_4px_0_#58cc02]"
                        : showWrong
                        ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                        : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db]"
                    )}
                  >
                    <span className="gu text-4xl font-bold text-ink">{opt.gu}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== EXERCISE: SPELLING, PUNCTUATION & GRAMMAR PRACTICE (v7.0) ===== */}
      {current.kind === "spelling-grammar" && (
        <div
          className="story-in flex flex-1 flex-col gap-4"
          data-testid="exercise-spelling-grammar"
        >
          <div className="text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#7c3aed]">
              <BookOpen className="h-3.5 w-3.5" />
              {current.task.kind === "spelling-pick"
                ? "Spelling Check"
                : current.task.kind === "punctuation-pick"
                ? "Punctuation Check"
                : current.task.kind === "fix-sentence"
                ? "Fix the Sentence"
                : "Put Words in Order"}
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-ink">{current.task.promptEn}</h2>
          </div>

          {(current.task.promptGu || current.task.sayGu) && (
            <div className="flex flex-col items-center gap-2">
              {current.task.promptGu && (
                <div className="gu rounded-2xl border-2 border-[#e9d5ff] bg-[#faf5ff] px-5 py-3 text-2xl font-bold text-ink">
                  {current.task.promptGu}
                </div>
              )}
              {current.task.sayGu && (
                <button
                  type="button"
                  onClick={() => void say(current.task.sayGu!)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1cb0f6] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#1488c4] active:translate-y-0.5 touch-manipulation"
                >
                  <Volume2 className="h-4 w-4" /> Hear it
                </button>
              )}
            </div>
          )}

          {current.task.kind === "order-words" ? (
            <div className="flex flex-col gap-4">
              {!hintShown ? (
                <div className="flex justify-center">
                  <button
                    type="button"
                    data-testid="show-hint-btn"
                    onClick={() => {
                      setHintShown(true);
                      setHintUsed(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-extrabold text-soft shadow-[0_2px_0_#e5e7eb] touch-manipulation"
                  >
                    <Eye className="h-4 w-4" /> Show hint
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#fff8eb] px-3 py-2 text-center text-xs font-extrabold text-[#c86d00]">
                  Hint: {current.task.latin} · &ldquo;{current.task.en}&rdquo;
                </div>
              )}

              <div className="flex min-h-[68px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#c4b5fd] bg-[#faf5ff] p-3">
                {pickedTileIdxs.length === 0 ? (
                  <span className="text-xs font-bold text-soft">Tap Gujarati words below in order...</span>
                ) : (
                  pickedTileIdxs.map((origIdx, pos) => {
                    const txt = (current.task.tiles ?? [])[origIdx];
                    return (
                      <button
                        key={pos}
                        type="button"
                        disabled={feedback === "right"}
                        onClick={() => {
                          setPickedTileIdxs((prev) => prev.filter((_, p) => p !== pos));
                          if (feedback === "wrong") setFeedback(null);
                        }}
                        className="gu rounded-xl border-2 border-[#1cb0f6] bg-white px-3.5 py-2 text-xl font-bold text-ink shadow-[0_3px_0_#1488c4]"
                      >
                        {txt}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                {scrambledBuildTiles.map((tile) => {
                  const used = pickedTileIdxs.includes(tile.idx);
                  return (
                    <button
                      key={tile.idx}
                      type="button"
                      disabled={used || feedback === "right"}
                      onClick={() => {
                        void say(tile.text);
                        setPickedTileIdxs((prev) => [...prev, tile.idx]);
                        if (feedback === "wrong") setFeedback(null);
                      }}
                      className={cn(
                        "gu rounded-2xl border-2 px-4 py-2.5 text-xl font-bold transition touch-manipulation",
                        used
                          ? "border-[#e5e7eb] bg-[#f3f4f6] text-transparent"
                          : "border-[#e5e7eb] bg-white text-ink shadow-[0_4px_0_#d1d5db] active:translate-y-0.5"
                      )}
                    >
                      {tile.text}
                    </button>
                  );
                })}
              </div>

              {feedback !== "right" && (
                <Button
                  size="lg"
                  disabled={pickedTileIdxs.length !== (current.task.tiles?.length ?? 0)}
                  onClick={handleCheckBuild}
                  className="w-full uppercase tracking-wider"
                >
                  Check Order
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {!hintShown ? (
                <div className="flex justify-center">
                  <button
                    type="button"
                    data-testid="show-hint-btn"
                    onClick={() => {
                      setHintShown(true);
                      setHintUsed(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-extrabold text-soft shadow-[0_2px_0_#e5e7eb] touch-manipulation"
                  >
                    <Eye className="h-4 w-4" /> Show hint
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#fff8eb] px-3 py-2 text-center text-xs font-extrabold text-[#c86d00]">
                  Hint: {current.task.explanation}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
                {(current.task.options ?? []).map((opt, idx) => {
                  const isCorrect = idx === (current.task.correctIndex ?? 0);
                  const showRight = feedback === "right" && isCorrect;
                  const showWrong = feedback === "wrong" && sgPickedIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={feedback === "right"}
                      data-testid={`sg-opt-${idx}`}
                      data-correct={isCorrect ? "true" : "false"}
                      onClick={() =>
                        handleSpellingGrammarPick(
                          idx,
                          current.task.correctIndex ?? 0,
                          opt.gu,
                          current.task.explanation
                        )
                      }
                      className={cn(
                        "flex min-h-[72px] items-center justify-between rounded-2xl border-2 px-5 py-3.5 text-left transition active:translate-y-0.5 touch-manipulation",
                        showRight
                          ? "border-[#58cc02] bg-[#f1fce8] shadow-[0_4px_0_#58cc02]"
                          : showWrong
                          ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                          : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db] hover:border-[#c4b5fd]"
                      )}
                    >
                      <div>
                        <div className="gu text-3xl font-bold text-ink">{opt.gu}</div>
                        {hintShown && (
                          <div className="text-xs font-bold text-soft">
                            {opt.latin}{opt.en ? ` · ${opt.en}` : ""}
                          </div>
                        )}
                      </div>
                      <Volume2 className="h-5 w-5 shrink-0 text-[#1cb0f6]" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== EXERCISE 1: MEET NEW LETTER / WORD / MATRA ===== */}
      {current.kind === "meet" && (
        <div
          className="story-in flex flex-1 flex-col justify-between gap-5"
          data-testid="exercise-meet"
        >
          <div className="card flex flex-col items-center gap-4 p-6 text-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#9b51e0]">
                <Sparkles className="h-3.5 w-3.5" />
                {current.item.kind === "letter"
                  ? "New Letter"
                  : current.item.kind === "matra"
                  ? "New Vowel Sign"
                  : current.item.kind === "phrase"
                  ? "New Phrase"
                  : "New Word"}
              </span>
              {current.item.isBonus && (
                <span
                  data-testid="bonus-word-badge"
                  className="inline-flex items-center rounded-full border border-[#ffd699] bg-[#fff5e4] px-2.5 py-1 text-[11px] font-extrabold text-[#c86d00]"
                >
                  Bonus sounding-out word
                </span>
              )}
            </div>

            {current.item.matraBlend ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#ffd6eb] bg-[#fff5fa] px-4 py-3">
                <span className="gu text-4xl font-bold text-ink">{current.item.matraBlend.base}</span>
                <span className="text-2xl font-extrabold text-[#d9306e]">+</span>
                <span className="gu text-4xl font-bold text-[#d9306e]">{current.item.matraBlend.matra}</span>
                <span className="text-2xl font-extrabold text-[#d9306e]">=</span>
                <span className="gu text-5xl font-bold text-[#58cc02]">{current.item.matraBlend.result}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void say(itemSpoken(current.item))}
                className="flex min-h-[120px] min-w-[140px] flex-col items-center justify-center rounded-3xl border-2 border-[#e5e7eb] bg-[#fafcff] px-6 py-4 shadow-[0_4px_0_#e5e7eb] transition active:translate-y-0.5"
              >
                <span
                  className={cn(
                    "gu font-bold text-ink",
                    current.item.gu.length <= 2 ? "text-7xl leading-none" : "text-4xl leading-snug"
                  )}
                >
                  {current.item.gu}
                </span>
              </button>
            )}

            <AudioPair text={itemSpoken(current.item)} />

            <SpeakCompare
              compact
              targetGu={itemSpoken(current.item)}
              targetLatin={current.item.latin}
              className="w-full text-left"
            />

            <div className="space-y-1">
              <LatinText
                latin={current.item.latin}
                mode={latinMeet}
                className="text-xl font-extrabold text-[#1488c4]"
              />
              <div className="text-base font-bold text-ink">{current.item.en}</div>
              <p className="mx-auto max-w-xs text-xs font-semibold text-soft">
                {current.item.mouthTip}
              </p>
            </div>

            {current.item.startWord && (
              <button
                type="button"
                onClick={() => void say(current.item.startWord!.gu)}
                className="mt-1 flex w-full items-center justify-between rounded-2xl border-2 border-[#d8f1ff] bg-[#eef9ff] px-4 py-3 text-left shadow-[0_3px_0_#c2e7ff] transition active:translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <WordArt emoji={current.item.startWord.emoji} gu={current.item.startWord.gu} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="gu text-2xl font-bold text-ink">{current.item.startWord.gu}</span>
                      {current.item.startWord.isBonus && (
                        <span className="rounded-full bg-[#fff5e4] px-2 py-0.5 text-[10px] font-extrabold text-[#c86d00]">
                          Bonus sounding-out word
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-soft">
                      {current.item.startWord.latin} · {current.item.startWord.en}
                    </div>
                  </div>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1cb0f6] text-white shadow-[0_2px_0_#1488c4]">
                  <Volume2 className="h-5 w-5" />
                </span>
              </button>
            )}
          </div>

          <Button
            size="lg"
            data-testid="meet-continue-btn"
            onClick={advance}
            className="w-full uppercase tracking-wider"
          >
            Got it <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      )}

      {/* ===== EXERCISE 2: HEAR & PICK LETTER / WORD ===== */}
      {current.kind === "hear-pick" && (
        <div
          className="story-in flex flex-1 flex-col gap-5"
          data-testid="exercise-hear-pick"
        >
          <h2 className="text-center text-2xl font-extrabold text-ink">
            Tap what you hear
          </h2>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Hear sound"
              data-testid="hear-pick-play"
              onClick={() => void say(itemSpoken(current.target))}
              className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#1cb0f6] text-white shadow-[0_6px_0_#1488c4] transition active:translate-y-1 touch-manipulation"
            >
              <Volume2 className="h-10 w-10" />
            </button>
            <button
              type="button"
              aria-label="Hear slowly"
              onClick={() => void saySlow(itemSpoken(current.target))}
              className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#e9cca3] bg-[#fff5e4] text-saffron-deep shadow-[0_4px_0_#e2be8d] transition active:translate-y-0.5 touch-manipulation"
            >
              <Turtle className="h-6 w-6" />
            </button>
          </div>

          {/* v7.0: English hint hidden by default on practice rounds; tap to reveal */}
          <div className="flex justify-center">
            {!hintShown ? (
              <button
                type="button"
                data-testid="show-hint-btn"
                onClick={() => {
                  setHintShown(true);
                  setHintUsed(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#e5e7eb] bg-white px-3.5 py-1.5 text-xs font-extrabold text-soft shadow-[0_2px_0_#e5e7eb] transition active:translate-y-0.5 touch-manipulation"
              >
                <Eye className="h-3.5 w-3.5" /> Show English hint
              </button>
            ) : (
              <span
                data-testid="hint-revealed-pill"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd699] bg-[#fff8eb] px-3.5 py-1.5 text-xs font-extrabold text-[#c86d00]"
              >
                {current.target.emoji} {current.target.en} ({current.target.latin})
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {current.options.map((opt) => {
              const isCorrect = opt.id === current.target.id;
              const showRight = feedback === "right" && isCorrect;
              const showWrong = feedback === "wrong" && pickedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={feedback === "right"}
                  data-testid={`choice-${opt.id}`}
                  data-correct={isCorrect ? "true" : "false"}
                  onClick={() => handleChoicePick(opt, current.target)}
                  className={cn(
                    "flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-4 text-center transition active:translate-y-0.5 touch-manipulation",
                    showRight
                      ? "border-[#58cc02] bg-[#f1fce8] shadow-[0_4px_0_#58cc02]"
                      : showWrong
                      ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                      : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db] hover:border-[#84d8ff]"
                  )}
                >
                  <span
                    className={cn(
                      "gu font-bold text-ink",
                      opt.gu.length <= 2 ? "text-5xl" : opt.gu.length <= 6 ? "text-2xl" : "text-lg"
                    )}
                  >
                    {opt.gu}
                  </span>
                  {isYoungTrack(kidId) && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-soft">
                      <WordArt emoji={opt.emoji} gu={opt.startWord?.gu ?? opt.gu} size="xs" />
                      <span>{opt.latin}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== EXERCISE 3: PICTURE & STARTING WORD -> LETTER ===== */}
      {current.kind === "picture-to-letter" && (
        <div
          className="story-in flex flex-1 flex-col gap-5"
          data-testid="exercise-picture-to-letter"
        >
          <h2 className="text-center text-2xl font-extrabold text-ink">
            Which letter starts this word?
          </h2>

          <button
            type="button"
            onClick={() => void say(current.target.startWord?.gu ?? itemSpoken(current.target))}
            className="card flex flex-col items-center gap-2 border-2 border-[#d8f1ff] bg-[#f5fbff] p-5 text-center shadow-[0_4px_0_#cbe9ff] transition active:translate-y-0.5"
          >
            <WordArt
              emoji={current.target.startWord?.emoji ?? current.target.emoji}
              gu={current.target.startWord?.gu ?? current.target.gu}
              size="lg"
            />
            <div className="gu text-3xl font-bold text-ink">
              {current.target.startWord?.gu ?? current.target.gu}
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-soft">
              <span>{current.target.startWord?.en ?? current.target.en}</span>
              {isYoungTrack(kidId) && current.target.startWord?.latin && (
                <span>· {current.target.startWord.latin}</span>
              )}
              <Volume2 className="h-4 w-4 text-[#1cb0f6]" />
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3">
            {current.options.map((opt) => {
              const isCorrect = opt.id === current.target.id;
              const showRight = feedback === "right" && isCorrect;
              const showWrong = feedback === "wrong" && pickedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={feedback === "right"}
                  data-testid={`pic-choice-${opt.id}`}
                  data-correct={isCorrect ? "true" : "false"}
                  onClick={() => handleChoicePick(opt, current.target)}
                  className={cn(
                    "flex min-h-[100px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-4 transition active:translate-y-0.5 touch-manipulation",
                    showRight
                      ? "border-[#58cc02] bg-[#f1fce8] shadow-[0_4px_0_#58cc02]"
                      : showWrong
                      ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                      : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db] hover:border-[#84d8ff]"
                  )}
                >
                  <span className="gu text-5xl font-bold text-ink">{opt.gu}</span>
                  {isYoungTrack(kidId) && (
                    <span className="text-xs font-extrabold text-[#1488c4]">{opt.latin}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== EXERCISE 4: READ WORD/PHRASE -> PICK MEANING ===== */}
      {current.kind === "meaning-pick" && (
        <div
          className="story-in flex flex-1 flex-col gap-5"
          data-testid="exercise-meaning-pick"
        >
          <h2 className="text-center text-2xl font-extrabold text-ink">
            What does this mean?
          </h2>

          <div className="card flex flex-col items-center gap-3 border-2 border-[#d8f1ff] bg-[#f5fbff] p-5 text-center">
            <div className="gu text-4xl font-bold text-ink">{current.target.gu}</div>
            <LatinText latin={current.target.latin} mode={latinPractice} className="text-sm font-bold" />
            <AudioPair text={itemSpoken(current.target)} compact />
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {current.options.map((opt) => {
              const isCorrect = opt.id === current.target.id;
              const showRight = feedback === "right" && isCorrect;
              const showWrong = feedback === "wrong" && pickedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={feedback === "right"}
                  data-testid={`meaning-choice-${opt.id}`}
                  data-correct={isCorrect ? "true" : "false"}
                  onClick={() => handleChoicePick(opt, current.target)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition active:translate-y-0.5 touch-manipulation",
                    showRight
                      ? "border-[#58cc02] bg-[#f1fce8] shadow-[0_4px_0_#58cc02]"
                      : showWrong
                      ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                      : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db] hover:border-[#84d8ff]"
                  )}
                >
                  <WordArt emoji={opt.emoji} gu={opt.gu} size="sm" />
                  <span className="text-base font-extrabold text-ink">{opt.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== EXERCISE 5: DUOLINGO IN-LESSON MATCH PAIRS ===== */}
      {current.kind === "match-pairs" && (
        <div
          className="story-in flex flex-1 flex-col gap-4"
          data-testid="exercise-match-pairs"
        >
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-ink">{current.promptEn}</h2>
            <p className="text-xs font-bold text-soft">
              Tap a Gujarati tile on the left, then its match on the right
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* LEFT COLUMN: GUJARATI */}
            <div className="flex flex-col gap-2.5">
              {current.pairs.map((pair) => {
                const isMatched = Boolean(matchedPairs[pair.id]);
                const isSelected = selectedLeft === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched}
                    data-testid={`pair-left-${pair.id}`}
                    onClick={() => {
                      setSelectedLeft(pair.id);
                      void say(pair.leftSay);
                    }}
                    className={cn(
                      "flex min-h-[76px] items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 text-center transition active:translate-y-0.5 touch-manipulation",
                      isMatched
                        ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302] opacity-70"
                        : isSelected
                        ? "border-[#1cb0f6] bg-[#eef9ff] shadow-[0_4px_0_#1cb0f6]"
                        : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db]"
                    )}
                  >
                    {isMatched && <Check className="h-4 w-4 shrink-0 text-[#58cc02]" />}
                    <span
                      className={cn(
                        "gu font-bold",
                        pair.leftGu.length <= 2 ? "text-3xl" : "text-xl"
                      )}
                    >
                      {pair.leftGu}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* RIGHT COLUMN: SOUND / PICTURE / MEANING */}
            <div className="flex flex-col gap-2.5">
              {shuffledRightPairs.map((pair) => {
                const isMatched = Boolean(matchedPairs[pair.id]);
                const isShaking = shakeRightId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched}
                    data-testid={`pair-right-${pair.id}`}
                    onClick={() => handlePairTapRight(pair)}
                    className={cn(
                      "flex min-h-[76px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-3 py-2 text-center transition active:translate-y-0.5 touch-manipulation",
                      isMatched
                        ? "border-[#b8f28b] bg-[#f1fce8] text-[#46a302] opacity-70"
                        : isShaking
                        ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                        : "border-[#e5e7eb] bg-white shadow-[0_4px_0_#d1d5db] hover:border-[#84d8ff]"
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      {pair.rightEmoji && <WordArt emoji={pair.rightEmoji} gu={pair.leftGu} size="xs" />}
                      <span className="text-sm font-extrabold text-ink">{pair.rightLabel}</span>
                    </div>
                    {pair.rightSub && (
                      <span className="text-xs font-semibold text-soft">{pair.rightSub}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== EXERCISE 6: CUMULATIVE WORD / PHRASE BUILDER ===== */}
      {current.kind === "build" && (
        <div
          className="story-in flex flex-1 flex-col gap-5"
          data-testid="exercise-build"
        >
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-ink">{current.task.promptEn}</h2>
            <div className="mt-2 flex justify-center">
              <AudioPair text={current.task.gu} compact />
            </div>
          </div>

          {/* Answer drop zone */}
          <div className="flex min-h-[74px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] p-3">
            {pickedTileIdxs.length === 0 ? (
              <span className="text-sm font-bold text-soft">Tap tiles below in order</span>
            ) : (
              pickedTileIdxs.map((tileIdx, pos) => (
                <button
                  key={`picked-${pos}-${tileIdx}`}
                  type="button"
                  disabled={feedback === "right"}
                  onClick={() =>
                    setPickedTileIdxs((prev) => prev.filter((_, i) => i !== pos))
                  }
                  className="gu rounded-2xl border-2 border-[#1cb0f6] bg-[#eef9ff] px-4 py-2 text-2xl font-bold text-ink shadow-[0_3px_0_#1cb0f6]"
                >
                  {current.task.tiles[tileIdx]}
                </button>
              ))
            )}
          </div>

          {/* Tile bank */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {scrambledBuildTiles.map(({ text, idx }) => {
              const used = pickedTileIdxs.includes(idx);
              return (
                <button
                  key={`bank-${idx}`}
                  type="button"
                  disabled={used || feedback === "right"}
                  onClick={() => {
                    void say(text);
                    setPickedTileIdxs((prev) => [...prev, idx]);
                    if (feedback === "wrong") setFeedback(null);
                  }}
                  className={cn(
                    "gu rounded-2xl border-2 px-5 py-3 text-2xl font-bold transition active:translate-y-0.5 touch-manipulation",
                    used
                      ? "border-[#e5e7eb] bg-[#f3f4f6] text-transparent"
                      : "border-[#e5e7eb] bg-white text-ink shadow-[0_4px_0_#d1d5db]"
                  )}
                >
                  {text}
                </button>
              );
            })}
          </div>

          {feedback !== "right" && (
            <Button
              size="lg"
              disabled={pickedTileIdxs.length !== current.task.tiles.length}
              data-testid="build-check-btn"
              onClick={handleCheckBuild}
              className="mt-auto w-full uppercase tracking-wider"
            >
              Check
            </Button>
          )}
        </div>
      )}

      {/* ===== EXERCISE 7: PROGRESSIVE 3-ROUND LETTER WRITING ===== */}
      {current.kind === "trace" && (
        <div
          className="story-in flex flex-1 flex-col gap-3"
          data-testid="exercise-trace"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-ink">
                Write <span className="gu text-3xl text-[#58cc02]">{current.char}</span>
              </h2>
              {current.wordHint && (
                <div className="text-xs font-bold text-soft">{current.wordHint}</div>
              )}
            </div>
            <AudioPair text={current.sayText} compact />
          </div>

          <div className="card overflow-hidden p-3">
            <ProgressiveTrace
              key={current.id}
              letter={current.char}
              rounds={current.rounds}
              praise={praise}
              continueLabel="Continue"
              continueTestId="trace-continue-btn"
              skipLabel="Skip to Next"
              skipTestId="trace-skip-btn"
              onAllComplete={() => {
                setPraise(celebrateCorrect());
              }}
              onContinue={advance}
              onSkip={advance}
            />
          </div>
        </div>
      )}

      {/* ===== DUOLINGO SLIDE-UP FEEDBACK TRAY ===== */}
      {feedback && (
        <div
          data-testid={feedback === "right" ? "feedback-right" : "feedback-wrong"}
          style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))" }}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 border-t-2 px-4 pt-4 shadow-2xl",
            feedback === "right"
              ? "border-[#b8f28b] bg-[#d7ffb8]"
              : "border-[#ffc1c1] bg-[#ffdfe0]"
          )}
        >
          <div className="mx-auto flex max-w-lg flex-col gap-3">
            <div className="flex items-center gap-3">
              {feedback === "right" ? (
                <CheckCircle2 className="h-8 w-8 shrink-0 text-[#58cc02]" />
              ) : (
                <XCircle className="h-8 w-8 shrink-0 text-[#ea2b2b]" />
              )}
              <div className="min-w-0 flex-1">
                {feedback === "right" ? (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="gu text-xl font-extrabold text-[#46a302]">
                        {praise?.gu ?? "શાબાશ!"}
                      </span>
                      <span className="text-sm font-bold text-[#46a302]">
                        {praise?.en ?? "Well done!"}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-base font-extrabold text-[#ea2b2b]">Try again!</div>
                    <div className="text-xs font-bold text-[#b91c1c]">{wrongMsg}</div>
                  </>
                )}
              </div>
            </div>

            {feedback === "right" ? (
              <Button
                size="lg"
                data-testid="feedback-continue-btn"
                onClick={advance}
                className="w-full uppercase tracking-wider"
              >
                Continue <ArrowRight className="h-5 w-5" />
              </Button>
            ) : (
              <Button
                size="lg"
                variant="paper"
                data-testid="feedback-retry-btn"
                onClick={() => {
                  setFeedback(null);
                  setPickedId(null);
                }}
                className="w-full border-[#ff4b4b] text-[#ea2b2b] uppercase tracking-wider"
              >
                Got it, try again
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
