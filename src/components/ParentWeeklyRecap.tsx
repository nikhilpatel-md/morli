"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Check, ChevronRight, Lock, Volume2, X } from "lucide-react";
import { RECAP_LINES } from "@/content/recap";
import type { ChildProfile } from "@/content/types";
import { generateParentChallenge, verifyParentAnswer } from "@/lib/parent-gate";
import { say, stopVoice } from "@/lib/speech";
import { buildWeeklyRecap, type RecapItem } from "@/lib/weekly-recap";
import { Mascot } from "./Mascot";
import { StickerPicture } from "./StickerArt";

const INITIAL_ITEMS = 12;

function date(day: string): Date {
  return new Date(day + "T12:00:00");
}

function shortDate(day: string): string {
  return date(day).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function plural(n: number, one: string, many = one + "s"): string {
  return n + " " + (n === 1 ? one : many);
}

function timeLabel(seconds: number): string {
  if (seconds <= 0) return "0 min";
  if (seconds < 60) return "<1 min";
  return Math.round(seconds / 60) + " min";
}

function HearItem({ item, note }: { item: RecapItem; note?: string }) {
  return (
    <button
      type="button"
      onClick={() => void say(item.say)}
      aria-label={"Hear " + item.gu}
      data-testid={"recap-hear-" + item.id}
      className="flex min-h-12 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border-2 border-[#e5e7eb] bg-white px-3 py-2 text-left active:bg-[#f0faf7] touch-manipulation"
    >
      <span className="min-w-0 break-words">
        <span className="gu block text-xl font-bold leading-snug text-ink">{item.gu}</span>
        <span className="block text-xs leading-snug text-soft">
          {item.latin}
          {item.kind === "word" ? " · " + item.en : ""}
        </span>
        {note && <span className="mt-0.5 block text-xs font-semibold leading-snug text-[#0f766e]">{note}</span>}
      </span>
      <Volume2 className="h-4 w-4 shrink-0 text-[#0f766e]" aria-hidden />
    </button>
  );
}

function ItemGrid({ title, items, empty, testId }: { title: string; items: RecapItem[]; empty: string; testId: string }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, INITIAL_ITEMS);
  return (
    <section data-testid={testId}>
      <h3 className="mb-2 text-base font-extrabold text-ink">
        {title} <span className="font-semibold text-soft">({items.length})</span>
      </h3>
      {items.length ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {shown.map((it) => <HearItem key={it.id} item={it} />)}
        </div>
      ) : (
        <p className="text-sm text-soft">{empty}</p>
      )}
      {items.length > INITIAL_ITEMS && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((v) => !v)}
          className="mt-2 min-h-12 w-full rounded-2xl border-2 border-[#d7eee8] bg-[#f3fbf8] px-3 text-sm font-extrabold text-[#0f766e]"
        >
          {all ? "Show fewer" : "Show all " + items.length}
        </button>
      )}
    </section>
  );
}

export function WeeklyRecapHomeCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      data-testid="home-weekly-recap"
      onClick={onOpen}
      className="flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 border-[#cdeae3] bg-[#f3fbf8] px-3 py-2.5 text-left touch-manipulation"
    >
      <CalendarDays className="h-5 w-5 shrink-0 text-[#0f766e]" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold text-ink">Parents: weekly recap</span>
        <span className="block text-xs text-soft">See what your child learned and collected</span>
      </span>
      <Lock className="h-4 w-4 shrink-0 text-soft" aria-hidden />
      <ChevronRight className="h-4 w-4 shrink-0 text-soft" aria-hidden />
    </button>
  );
}

export function ParentWeeklyRecap({
  childrenProfiles,
  initialChildId,
  unlocked: initiallyUnlocked = false,
  onClose,
}: {
  childrenProfiles: ChildProfile[];
  initialChildId: string;
  /** True when opened from the Parent Guide, which the grown-up has already unlocked. */
  unlocked?: boolean;
  onClose: () => void;
}) {
  const [unlocked, setUnlocked] = useState(initiallyUnlocked);
  const [challenge] = useState(() => generateParentChallenge());
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState(false);
  const [childId, setChildId] = useState(initialChildId);
  const [now] = useState(() => Date.now());
  const child = childrenProfiles.find((c) => c.id === childId) ?? childrenProfiles[0];
  const progress = child?.progress;
  const recap = useMemo(() => (progress ? buildWeeklyRecap(progress, now) : null), [progress, now]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href]')
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      stopVoice();
      previous?.focus?.();
    };
  }, []);

  if (!child || !recap || typeof document === "undefined") return null;

  const line =
    recap.daysPracticed === 0
      ? RECAP_LINES.starting
      : recap.practice.length > 0
        ? RECAP_LINES.practice
        : RECAP_LINES.learning;

  if (!unlocked) {
    return createPortal(
      <div
        className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-4 sm:items-center"
        onClick={onClose}
        data-testid="recap-gate"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Grown-Up Check"
          className="card story-in w-full max-w-sm p-5 outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (verifyParentAnswer(challenge, answer)) setUnlocked(true);
              else setError(true);
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-ink">Grown-Up Check</h2>
              <button type="button" onClick={onClose} aria-label="Close weekly recap" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-soft">Ask a grown-up to open the weekly recap.</p>
            <div data-testid="recap-gate-question" className="rounded-2xl border-2 border-[#d8f1ff] bg-[#f5fbff] py-3 text-center text-2xl font-extrabold text-ink">
              {challenge.prompt}
            </div>
            <input
              type="number"
              inputMode="numeric"
              aria-label="Enter answer"
              data-testid="recap-gate-input"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setError(false);
              }}
              placeholder="Enter answer"
              autoFocus
              className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-center text-lg font-extrabold text-ink outline-none focus:border-[#1cb0f6]"
            />
            {error && <p role="alert" className="text-center text-sm font-bold text-[#9a4d00]">Not quite. Try again!</p>}
            <button type="submit" data-testid="recap-gate-submit" className="min-h-12 rounded-2xl bg-[#0f766e] px-4 py-3 font-extrabold text-white">
              Open weekly recap
            </button>
          </form>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-2 sm:items-center sm:p-4"
      onClick={onClose}
      data-testid="weekly-recap"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="weekly-recap-title"
        className="card story-in flex max-h-[calc(100dvh-16px-var(--host-badge-h,0px))] w-full max-w-2xl flex-col overflow-hidden outline-none"
        style={{ marginBottom: "var(--host-badge-h, 0px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3">
          <div className="min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#0f766e]">Parent weekly recap</div>
            <h2 id="weekly-recap-title" className="break-words text-xl font-extrabold leading-tight text-ink">
              {child.name}&apos;s week with Gujarati
            </h2>
            <p className="text-xs text-soft">
              Last 7 days · {shortDate(recap.start)} – {shortDate(recap.end)}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close weekly recap" data-testid="recap-close" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4" data-testid="recap-scroll">
          {childrenProfiles.length > 1 && (
            <div className="flex flex-wrap gap-2" aria-label="Choose a child">
              {childrenProfiles.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === child.id}
                  onClick={() => {
                    stopVoice();
                    setChildId(c.id);
                  }}
                  data-testid={"recap-child-" + c.id}
                  className={
                    "min-h-12 max-w-full break-words rounded-full border-2 px-4 py-2 text-sm font-extrabold " +
                    (c.id === child.id ? "border-[#0f766e] bg-[#e6f6f1] text-[#0f766e]" : "border-[#e5e7eb] bg-white text-ink")
                  }
                >
                  {c.avatar} {c.name}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            data-testid="recap-morli"
            onClick={() => void say(line.gu)}
            aria-label="Hear Morli"
            className="flex w-full items-center gap-3 rounded-3xl border-2 border-[#d9f0c7] bg-[#f7fdf1] p-3 text-left touch-manipulation"
          >
            <Mascot mood="cheer" className="h-16 w-20 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="gu block text-base font-bold leading-snug text-ink">{line.gu}</span>
              <span className="mt-1 block text-sm text-soft">{line.en}</span>
            </span>
            <Volume2 className="h-5 w-5 shrink-0 text-[#0f766e]" aria-hidden />
          </button>

          <section data-testid="recap-summary">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#eef9ff] p-2.5 text-center">
                <div className="text-2xl font-extrabold text-ink" data-testid="recap-days">{recap.daysPracticed}</div>
                <div className="text-xs font-bold text-soft">{recap.daysPracticed === 1 ? "day practiced" : "days practiced"}</div>
              </div>
              <div className="rounded-2xl bg-[#f1fce8] p-2.5 text-center">
                <div className="text-xl font-extrabold leading-8 text-ink" data-testid="recap-time">{timeLabel(recap.seconds)}</div>
                <div className="text-xs font-bold text-soft">learning time</div>
              </div>
              <div className="rounded-2xl bg-[#fff6e3] p-2.5 text-center">
                <div className="text-2xl font-extrabold text-ink" data-testid="recap-streak">
                  {recap.streak > 0 ? recap.streak : recap.bestStreak > 0 ? recap.bestStreak : 0}
                </div>
                <div className="text-xs font-bold text-soft">
                  {recap.streak > 0 ? "day streak" : recap.bestStreak > 0 ? "best streak (days)" : "day streak"}
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1">
              {recap.days.map((d) => (
                <div
                  key={d.day}
                  data-testid={"recap-day-" + d.day}
                  data-practiced={d.practiced ? "true" : "false"}
                  aria-label={date(d.day).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }) + (d.practiced ? ": practiced" : "")}
                  className="flex flex-col items-center gap-1 text-center"
                >
                  <span className="text-[11px] font-bold text-soft">{d.today ? "Today" : date(d.day).toLocaleDateString("en-US", { weekday: "short" })}</span>
                  <span className={"flex h-9 w-9 max-w-full items-center justify-center rounded-full text-sm font-extrabold " + (d.practiced ? "bg-[#0f766e] text-white" : "bg-[#f3f4f6] text-soft")}>
                    {date(d.day).getDate()}
                  </span>
                  <span aria-hidden className="flex h-4 items-center justify-center">{d.practiced ? <Check className="h-3.5 w-3.5 text-[#0f766e]" /> : null}</span>
                </div>
              ))}
            </div>
            <p className="mt-1 text-sm text-soft">
              {recap.daysPracticed > 0
                ? child.name + " practiced Gujarati on " + plural(recap.daysPracticed, "day") + " in the last week. Every little bit helps!"
                : "This is a lovely time to start together. Lessons, stories, tracing, and games will appear here."}
            </p>
          </section>

          <section data-testid="recap-lessons">
            <h3 className="mb-2 text-base font-extrabold text-ink">
              Lessons <span className="font-semibold text-soft">({recap.lessons.length})</span>
            </h3>
            {recap.lessons.length ? (
              <ul className="space-y-2">
                {recap.lessons.map(({ lesson, status }) => (
                  <li key={lesson.id} className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#e5e7eb] bg-white px-3 py-2">
                    <span className="min-w-0 break-words text-sm font-bold text-ink">
                      {lesson.code} · {lesson.title}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#f1fce8] px-2 py-1 text-[11px] font-bold text-[#3f7d00]">
                      {status === "new" ? "New lesson" : status === "again" ? "Practiced again" : "Recent practice"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-soft">Lessons finished this week will show up here.</p>
            )}
          </section>

          <div key={child.id} className="space-y-5">
            <ItemGrid
              title="Letters & vowel signs"
              items={recap.letters}
              empty="Letters practiced this week will show up here."
              testId="recap-letters"
            />
            <ItemGrid
              title="Words & phrases"
              items={recap.words}
              empty="Words learned this week will show up here."
              testId="recap-words"
            />
          </div>

          <section data-testid="recap-practice" className="rounded-3xl border-2 border-[#ffe2b3] bg-[#fffaf0] p-3">
            <h3 className="text-base font-extrabold text-ink">Words to practice</h3>
            {recap.practice.length ? (
              <>
                <p className="mb-2 mt-1 text-sm text-soft">
                  These took a little extra trying. Listen together and say each one. Tap any word to hear Morli.
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {recap.practice.map((it) => (
                    <HearItem
                      key={it.id}
                      item={it}
                      note={
                        (it.sourceGu !== it.gu ? "With the letter " + it.sourceGu + " · " : "") +
                        (it.corrected ? "Got it right later. Keep it fresh." : "Let's listen together")
                      }
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-sm text-soft">
                  No tricky words to revisit right now.
                  {recap.together.length > 0 ? " Enjoy a few familiar words together:" : " Words to practice will appear here after some learning."}
                </p>
                {recap.together.length > 0 && (
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {recap.together.map((it) => <HearItem key={it.id} item={it} />)}
                  </div>
                )}
              </>
            )}
          </section>

          <section data-testid="recap-stickers">
            <h3 className="mb-2 text-base font-extrabold text-ink">
              Stickers earned <span className="font-semibold text-soft">({recap.stickers.length})</span>
            </h3>
            {recap.stickers.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {recap.stickers.map(({ sticker, day }) => (
                  <button
                    key={sticker.id}
                    type="button"
                    data-testid={"recap-sticker-" + sticker.id}
                    aria-label={"Hear " + sticker.en}
                    onClick={() => void say(sticker.gu)}
                    className="flex min-w-0 flex-col items-center rounded-2xl border-2 border-[#e5e7eb] bg-white p-2 text-center touch-manipulation"
                  >
                    <StickerPicture sticker={sticker} className="h-14 w-14" />
                    <span className="mt-1 max-w-full break-words text-xs font-bold text-ink">{sticker.en}</span>
                    <span className="text-[11px] text-soft">{shortDate(day)}</span>
                  </button>
                ))}
              </div>
            )}
            <p className="mt-2 text-sm text-soft">
              {recap.totalStickers > 0
                ? plural(recap.totalStickers, "sticker") + " collected in the album altogether."
                : "The first sticker arrives when " + child.name + " finishes a learning activity."}
            </p>
          </section>

          <section data-testid="recap-totals" className="rounded-2xl bg-[#f9fafb] p-3">
            <h3 className="text-sm font-extrabold text-ink">All of {child.name}&apos;s learning so far</h3>
            <p className="mt-1 text-sm leading-relaxed text-soft">
              {plural(recap.totals.lessons, "lesson")} · {plural(recap.totals.letters, "letter or vowel sign", "letters & vowel signs")} ·{" "}
              {plural(recap.totals.words, "word or phrase", "words & phrases")} · {plural(recap.totals.stories, "story", "stories")}
            </p>
          </section>

          <p className="text-xs leading-relaxed text-soft">
            {recap.usesEarlierData
              ? "Some earlier progress was saved without full details. This recap uses the dates that were saved; detailed lesson history and learning time are recorded as your child keeps learning. "
              : ""}
            This recap is only shown here in Morli. Morli does not send the recap to anyone.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
