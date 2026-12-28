"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eraser,
  Play,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  TRACING_CATEGORIES,
  TRACE_CONSONANTS,
  TRACE_MATRAS_BY_CONSONANT,
  TRACE_MATRA_CONSONANTS,
  TRACE_NUMBERS,
  TRACE_VOWELS,
  TRACE_WORDS,
  tracingStepSpeakGu,
  type TracingCategoryId,
  type TracingItem,
} from "@/content/tracing-practice";
import { say as speak } from "@/lib/speech";
import { celebrateCorrect, type Praise } from "@/lib/praise";
import { cn } from "@/lib/cn";
import { TraceCanvas } from "./TraceCanvas";
import type { TraceScore } from "@/lib/tracing";

type TracingPracticeViewProps = {
  highestTaughtLevel: number;
  tracedPractice: Record<string, number>;
  onCompleteTrace: (itemId: string) => void;
  onOpenLetterSounds?: () => void;
};

export function TracingPracticeView({
  highestTaughtLevel,
  tracedPractice,
  onCompleteTrace,
  onOpenLetterSounds,
}: TracingPracticeViewProps) {
  const [category, setCategory] = useState<TracingCategoryId>("vowels");
  const [selectedMatraConsonant, setSelectedMatraConsonant] = useState<string>("ક");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const [demoSignal, setDemoSignal] = useState(0);
  const [itemCompleted, setItemCompleted] = useState(false);
  const [praise, setPraise] = useState<Praise | null>(null);

  const items: TracingItem[] = useMemo(() => {
    switch (category) {
      case "vowels":
        return TRACE_VOWELS;
      case "consonants":
        return TRACE_CONSONANTS;
      case "matras":
        return TRACE_MATRAS_BY_CONSONANT[selectedMatraConsonant] ?? TRACE_MATRAS_BY_CONSONANT["ક"];
      case "numbers":
        return TRACE_NUMBERS;
      case "words":
        return TRACE_WORDS;
    }
  }, [category, selectedMatraConsonant]);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  const activeStepGlyph = activeItem ? activeItem.steps[stepIndex] ?? activeItem.steps[0] : "";

  useEffect(() => {
    setStepIndex(0);
    setClearSignal((n) => n + 1);
    setItemCompleted(false);
    setPraise(null);
  }, [activeItem?.id]);

  useEffect(() => {
    if (!activeItem) return;
    void speak(activeItem.speakGu);
  }, [activeItem?.id]);

  const categoryCounts = useMemo(() => {
    const countDone = (list: TracingItem[]) => list.filter((it) => (tracedPractice[it.id] ?? 0) > 0).length;
    const allMatras = Object.values(TRACE_MATRAS_BY_CONSONANT).flat();
    return {
      vowels: { done: countDone(TRACE_VOWELS), total: TRACE_VOWELS.length },
      consonants: { done: countDone(TRACE_CONSONANTS), total: TRACE_CONSONANTS.length },
      matras: { done: countDone(allMatras), total: allMatras.length },
      numbers: { done: countDone(TRACE_NUMBERS), total: TRACE_NUMBERS.length },
      words: { done: countDone(TRACE_WORDS), total: TRACE_WORDS.length },
    };
  }, [tracedPractice]);

  function handleSelectTile(idx: number) {
    const picked = items[idx];
    if (!picked) return;
    void speak(picked.speakGu);
    setActiveIndex(idx);
  }

  function handleNavigate(delta: number) {
    if (activeIndex === null || items.length === 0) return;
    const nextIdx = (activeIndex + delta + items.length) % items.length;
    setActiveIndex(nextIdx);
  }

  function handleTraceScore(score: TraceScore | null) {
    if (!activeItem || !score || !score.pass || itemCompleted) return;
    if (stepIndex + 1 < activeItem.steps.length) {
      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);
      setClearSignal((n) => n + 1);
      void speak(tracingStepSpeakGu(activeItem.steps[nextStep]));
      return;
    }
    setItemCompleted(true);
    onCompleteTrace(activeItem.id);
    const cheer = celebrateCorrect();
    setPraise(cheer);
    window.setTimeout(() => {
      void speak(activeItem.speakGu);
    }, 320);
  }

  if (activeItem && activeIndex !== null) {
    const isMultiStep = activeItem.steps.length > 1;
    const doneCount = tracedPractice[activeItem.id] ?? 0;
    const isUntaught = activeItem.levelId > highestTaughtLevel;

    return (
      <div
        className="mx-auto flex w-full max-w-xl flex-col gap-3"
        data-testid="tracing-studio"
        style={{
          paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="trace-back-tiles-btn"
            onClick={() => setActiveIndex(null)}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border-2 border-[#e5e7eb] bg-white px-3.5 py-2 text-sm font-extrabold text-ink transition hover:bg-[#f9fafb] active:scale-95 touch-manipulation"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Tiles</span>
          </button>

          <button
            type="button"
            data-testid="trace-speak-btn"
            onClick={() => void speak(activeItem.speakGu)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-2 border-[#84d8ff] bg-[#ddf4ff] px-4 py-2 text-[#1488c4] transition active:scale-95 touch-manipulation"
          >
            <span className="gu text-2xl font-bold leading-none text-ink">{activeItem.display}</span>
            <Volume2 className="h-4 w-4 shrink-0" />
          </button>

          <div className="flex items-center gap-1.5">
            {doneCount > 0 && (
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#fff4d6] text-[#d97d00]"
                title="Traced"
              >
                <Star className="h-4 w-4 fill-[#ffc800] text-[#d97d00]" />
              </span>
            )}
            <span className="rounded-full bg-[#f3f4f6] px-2.5 py-1 text-xs font-extrabold text-soft">
              {activeIndex + 1}/{items.length}
            </span>
          </div>
        </div>

        {isMultiStep && (
          <div
            className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-[#e5e7eb] bg-white px-3 py-2.5"
            data-testid="trace-sequence-strip"
          >
            {activeItem.steps.map((glyph, idx) => {
              const done = itemCompleted || idx < stepIndex;
              const current = !itemCompleted && idx === stepIndex;
              return (
                <button
                  key={activeItem.id + "-step-" + idx}
                  type="button"
                  onClick={() => {
                    if (!itemCompleted) {
                      setStepIndex(idx);
                      setClearSignal((n) => n + 1);
                      void speak(tracingStepSpeakGu(glyph));
                    }
                  }}
                  className={cn(
                    "flex min-h-[48px] min-w-[48px] items-center justify-center gap-1 rounded-xl border-2 px-3 py-1.5 transition touch-manipulation",
                    done
                      ? "border-[#a5ed6e] bg-[#e8f8dc] text-[#3f8f00]"
                      : current
                      ? "border-[#1cb0f6] bg-[#ddf4ff] text-[#0c6998] shadow-sm scale-105"
                      : "border-[#e5e7eb] bg-[#f9fafb] text-soft"
                  )}
                >
                  <span className="gu text-2xl font-bold leading-none">{glyph}</span>
                  {done && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        <div className="card flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="gu text-2xl font-bold text-ink">{activeStepGlyph}</span>
              <span className="text-sm font-bold text-soft">
                {activeItem.latin}
                {activeItem.hintEn ? " · " + activeItem.hintEn : ""}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {isUntaught && (
                <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#b45309]">
                  new
                </span>
              )}
              {isMultiStep && !itemCompleted && (
                <span className="rounded-full bg-[#eef9ff] px-2.5 py-0.5 text-xs font-extrabold text-[#1488c4]">
                  {stepIndex + 1} of {activeItem.steps.length}
                </span>
              )}
            </div>
          </div>

          <TraceCanvas
            key={activeItem.id + "-" + stepIndex}
            letter={activeStepGlyph}
            onScore={handleTraceScore}
            clearSignal={clearSignal}
            demoSignal={demoSignal}
          />

          {itemCompleted && (
            <div
              data-testid="trace-praise-banner"
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#a5ed6e] bg-[#e8f8dc] px-4 py-3 text-[#2f6f00]"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 shrink-0 text-[#46a302]" />
                <div>
                  <div className="gu text-base font-bold leading-tight">
                    {praise?.gu ?? "શાબાશ!"} · {activeItem.display}
                  </div>
                  <div className="text-xs font-bold text-[#3f8f00]">
                    {praise?.en ?? "Great tracing!"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setItemCompleted(false);
                  setPraise(null);
                  setClearSignal((n) => n + 1);
                }}
                className="min-h-[40px] rounded-xl border-2 border-[#89d94f] bg-white px-3 py-1 text-xs font-extrabold text-[#3f8f00] touch-manipulation"
              >
                Trace Again
              </button>
            </div>
          )}
        </div>

        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#e5e7eb] bg-white/95 backdrop-blur"
          style={{
            paddingBottom: "calc(14px + env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))",
          }}
        >
          <div className="mx-auto grid max-w-xl grid-cols-4 gap-2 px-3 pt-2.5">
            <button
              type="button"
              data-testid="trace-prev-btn"
              onClick={() => handleNavigate(-1)}
              className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-[#e5e7eb] bg-white px-2 py-1.5 text-xs font-extrabold text-ink transition active:scale-95 touch-manipulation"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              data-testid="trace-replay-btn"
              onClick={() => setDemoSignal((n) => n + 1)}
              className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-[#84d8ff] bg-[#ddf4ff] px-2 py-1.5 text-xs font-extrabold text-[#1488c4] transition active:scale-95 touch-manipulation"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              data-testid="trace-clear-btn"
              onClick={() => {
                setItemCompleted(false);
                setPraise(null);
                setClearSignal((n) => n + 1);
              }}
              className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-[#ffd266] bg-[#fff8e6] px-2 py-1.5 text-xs font-extrabold text-[#b45309] transition active:scale-95 touch-manipulation"
            >
              <Eraser className="h-4 w-4" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              data-testid="trace-next-btn"
              onClick={() => handleNavigate(1)}
              className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-b-[4px] border-[#46a302] bg-[#58cc02] px-2 py-1.5 text-xs font-extrabold text-white transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
            >
              <ArrowRight className="h-4 w-4" />
              <span>Next</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-8" data-testid="tracing-practice-hub">
      <div className="card flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#46a302]">
              Free Tracing Practice
            </div>
            <h2 className="text-lg font-extrabold text-ink">
              Tap any tile to hear &amp; trace
            </h2>
          </div>
          {onOpenLetterSounds && (
            <button
              type="button"
              data-testid="trace-open-letter-sounds"
              onClick={onOpenLetterSounds}
              className="min-h-[44px] shrink-0 rounded-2xl border-2 border-[#e5e7eb] bg-[#f9fafb] px-3 py-1.5 text-xs font-extrabold text-soft hover:text-ink touch-manipulation"
            >
              Letter Sounds
            </button>
          )}
        </div>

        <div
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          role="tablist"
          aria-label="Tracing categories"
        >
          {TRACING_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            const stats = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={"trace-cat-" + cat.id}
                onClick={() => {
                  setCategory(cat.id);
                  setActiveIndex(null);
                }}
                className={cn(
                  "flex min-h-[54px] items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition active:scale-95 touch-manipulation",
                  active
                    ? cat.accentBorder + " " + cat.accentBg + " " + cat.accentText + " shadow-sm"
                    : "border-[#e5e7eb] bg-white text-ink hover:bg-[#f9fafb]"
                )}
              >
                <span
                  className={cn(
                    "gu flex h-9 min-w-[36px] shrink-0 items-center justify-center rounded-xl px-1 text-lg font-bold",
                    active ? "bg-white/80" : "bg-[#f3f4f6] text-ink"
                  )}
                >
                  {cat.badgeGu}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-extrabold">{cat.label}</div>
                  <div className="text-[11px] font-bold opacity-80">
                    {stats.done > 0 ? stats.done + "/" + stats.total + " ★" : String(stats.total)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {category === "matras" && (
        <div className="card flex flex-col gap-2.5 p-4" data-testid="trace-matra-consonant-picker">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#7c3aed]">
            1. Pick a consonant ({selectedMatraConsonant})
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
            {TRACE_MATRA_CONSONANTS.map((c) => {
              const chosen = c.gu === selectedMatraConsonant;
              return (
                <button
                  key={c.gu}
                  type="button"
                  data-testid={"trace-matra-base-" + c.gu}
                  onClick={() => {
                    setSelectedMatraConsonant(c.gu);
                    void speak(c.gu + " અક્ષર");
                  }}
                  className={cn(
                    "gu flex min-h-[48px] items-center justify-center rounded-xl border-2 text-xl font-bold transition active:scale-95 touch-manipulation",
                    chosen
                      ? "border-[#9333ea] bg-[#f3e8ff] text-[#6b21a8] shadow-sm"
                      : "border-[#e5e7eb] bg-white text-ink hover:bg-[#f9fafb]"
                  )}
                >
                  {c.gu}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="card flex flex-col gap-3 p-4" data-testid={"trace-grid-" + category}>
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-extrabold uppercase tracking-wide text-soft">
            {category === "matras"
              ? "2. Pick any of the 13 vowel marks for " + selectedMatraConsonant
              : TRACING_CATEGORIES.find((c) => c.id === category)?.subtitle}
          </div>
          <span className="text-xs font-bold text-soft">{items.length} tiles</span>
        </div>

        <div
          className={cn(
            "grid gap-2",
            category === "words" ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-4 sm:grid-cols-5"
          )}
        >
          {items.map((item, idx) => {
            const done = (tracedPractice[item.id] ?? 0) > 0;
            const isUntaught = item.levelId > highestTaughtLevel;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={"trace-tile-" + item.id}
                onClick={() => handleSelectTile(idx)}
                className={cn(
                  "relative flex min-h-[68px] flex-col items-center justify-center rounded-2xl border-2 px-2 py-2.5 transition active:scale-95 touch-manipulation",
                  done
                    ? "border-[#a5ed6e] bg-[#f0fce6] text-[#2f6f00]"
                    : "border-[#e5e7eb] bg-white text-ink hover:border-[#84d8ff] hover:bg-[#f7fcff]"
                )}
              >
                {done && (
                  <span
                    className="pointer-events-none absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#58cc02] text-white"
                    aria-label="Traced"
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
                {!done && isUntaught && (
                  <span className="pointer-events-none absolute right-1 top-1 rounded-full bg-[#fef3c7] px-1.5 py-0.5 text-[9px] font-extrabold uppercase leading-none text-[#b45309]">
                    new
                  </span>
                )}
                <span
                  className={cn(
                    "gu font-bold leading-tight",
                    category === "words" ? "text-xl" : "text-2xl"
                  )}
                >
                  {item.display}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
