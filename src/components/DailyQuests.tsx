"use client";

import { Check } from "lucide-react";
import { useEffect } from "react";
import { DAILY_QUESTS, FAN_SIZE, QUEST_LINES, QUEST_REWARD_GEMS, type QuestKind } from "@/content/quests";
import { STICKER_LINES } from "@/content/stickers";
import type { KidProgress } from "@/content/types";
import { getFeatherFan, getQuestDay, isFeatherEarnedToday, questsDoneCount } from "@/lib/quests";
import { playVictoryFanfare } from "@/lib/sfx";
import { say } from "@/lib/speech";
import { Button } from "./ui/button";

/** Feathers fill from the middle of the tail outward, so even one feather looks proud. */
const FILL_ORDER = [3, 2, 4, 1, 5, 0, 6];

/** Front-facing Morli whose tail fills with one feather per quest day. */
export function FeatherFan({
  colors,
  filled,
  popLast = false,
  className,
}: {
  colors: readonly string[];
  filled: number;
  popLast?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 150" className={className} role="img" aria-label={`${filled} of ${FAN_SIZE} feathers`}>
      {colors.map((color, i) => {
        const rank = FILL_ORDER.indexOf(i);
        const have = rank < filled;
        return (
          <g key={i} transform={`rotate(${(i - 3) * 26} 100 112)`} data-feather={have ? "on" : "off"}>
            <g
              className={popLast && rank === filled - 1 ? "sticker-pop" : undefined}
              style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
            >
              <path
                d="M100 112C82 82 80 50 86 28C90 14 110 14 114 28C120 50 118 82 100 112Z"
                fill={have ? color : "#f3f4f6"}
                stroke={have ? "#ffffff" : "#c5cad3"}
                strokeWidth="2"
                strokeDasharray={have ? undefined : "5 4"}
              />
              {have && (
                <>
                  <circle cx="100" cy="37" r="9" fill="#fff6e8" />
                  <circle cx="100" cy="38" r="5" fill="#1e2a4a" />
                </>
              )}
            </g>
          </g>
        );
      })}
      <path d="M100 66C116 66 122 84 124 108C126 134 114 144 100 144C86 144 74 134 76 108C78 84 84 66 100 66Z" fill="#0f8f86" />
      <ellipse cx="100" cy="122" rx="14" ry="16" fill="#fff6e8" />
      <path d="M92 58L88 46M100 56V42M108 58L112 46" stroke="#ef8b1f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="76" r="20" fill="#128f86" />
      <circle cx="92" cy="73" r="4.5" fill="#ffffff" />
      <circle cx="108" cy="73" r="4.5" fill="#ffffff" />
      <circle cx="92" cy="74" r="2.4" fill="#1e2a4a" />
      <circle cx="108" cy="74" r="2.4" fill="#1e2a4a" />
      <path d="M95 81H105L100 90Z" fill="#f2c14e" />
    </svg>
  );
}

/** Home card: three small goals for today, each one a tap away. */
export function DailyQuestsCard({ progress, onGo }: { progress: KidProgress; onGo: (kind: QuestKind) => void }) {
  const today = getQuestDay(progress);
  const earned = isFeatherEarnedToday(progress);
  const { filled, fansDone, fan } = getFeatherFan(progress);
  return (
    <div
      data-testid="daily-quests-card"
      className="rounded-3xl border-2 border-[#9ef2dc] bg-gradient-to-br from-[#ebfdf7] to-white p-4 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <FeatherFan colors={fan.colors} filled={filled} className="h-[84px] w-[112px] shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#00795c]">Morli&apos;s daily quests</div>
          <div className="text-base font-extrabold leading-tight text-ink" data-testid="daily-quests-status">
            {earned ? "You won today's feather!" : "Do all 3 to win a feather"}
          </div>
          <div className="mt-1 text-xs font-bold text-soft" data-testid="feather-count">
            {fan.name}: {filled} of {FAN_SIZE} feathers
            {fansDone > 0 ? ` · ${fansDone} full fan${fansDone === 1 ? "" : "s"}` : ""}
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {DAILY_QUESTS.map((q) => {
          const n = Math.min(today[q.id], q.goal);
          const done = n >= q.goal;
          return (
            <button
              key={q.id}
              type="button"
              data-testid={`quest-${q.id}`}
              data-done={done ? "true" : "false"}
              onClick={() => onGo(q.id)}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 border-b-4 px-1.5 py-2 text-center active:translate-y-0.5 active:border-b-2 touch-manipulation ${
                done ? "border-[#7ed957] bg-[#f1fce8]" : "border-[#d5e9e3] bg-white"
              }`}
            >
              <span className="flex h-8 items-center text-2xl" aria-hidden>
                {done ? (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#58cc02] text-white">
                    <Check className="h-5 w-5 stroke-[3]" />
                  </span>
                ) : (
                  q.emoji
                )}
              </span>
              <span className="text-[11px] font-extrabold leading-tight text-ink">{q.label}</span>
              <span className="mt-auto text-xs font-extrabold text-[#00795c]">
                {n}/{q.goal}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** One line for finish screens: how many of today's quests are done. */
export function QuestStrip({ progress }: { progress: KidProgress }) {
  const today = getQuestDay(progress);
  const next = DAILY_QUESTS.find((q) => today[q.id] < q.goal);
  return (
    <div
      data-testid="quest-strip"
      className="flex w-full items-center gap-2 rounded-2xl border-2 border-[#9ef2dc] bg-[#ebfdf7] px-3 py-2 text-left text-xs font-bold text-ink"
    >
      <span className="text-xl" aria-hidden>
        🪶
      </span>
      <span>
        <strong>{questsDoneCount(today)} of 3 quests done today.</strong>{" "}
        {isFeatherEarnedToday(progress) || !next ? "You won a feather!" : `Next: ${next.label.toLowerCase()}.`}
      </span>
    </div>
  );
}

/** Shown once when all three quests are done: the new feather pops into Morli's tail. */
export function FeatherCelebration({ progress, onClose }: { progress: KidProgress; onClose: () => void }) {
  const { filled, fan } = getFeatherFan(progress);
  const full = filled === FAN_SIZE;
  useEffect(() => {
    playVictoryFanfare();
    void say(full ? QUEST_LINES.fanDone : QUEST_LINES.newFeather).then(() => say(STICKER_LINES.comeBack));
  }, [full]);
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1e2a4a]/55 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="New feather"
      data-testid="feather-celebration"
    >
      <div className="sticker-pop w-full max-w-sm rounded-3xl border-4 border-[#6ee7c8] bg-white px-5 pb-5 pt-4 text-center shadow-2xl">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#00795c]">All 3 quests done!</div>
        <div className={full ? "sticker-dance" : undefined}>
          <FeatherFan colors={fan.colors} filled={filled} popLast className="mx-auto mt-2 h-48 w-64" />
        </div>
        <div className="gu mt-2 text-2xl font-extrabold leading-snug text-ink">{full ? QUEST_LINES.fanDone : QUEST_LINES.newFeather}</div>
        <div className="mt-1 text-sm font-bold text-soft">
          {full ? `You filled the whole ${fan.name}!` : "You won a new feather for Morli!"}
        </div>
        <div className="mt-1 text-sm font-extrabold text-[#1488c4]" data-testid="feather-celebration-count">
          {filled} of {FAN_SIZE} feathers · +{QUEST_REWARD_GEMS} gems
        </div>
        <div className="mt-3 rounded-2xl bg-[#ebfdf7] px-3 py-2 text-sm font-bold text-[#00664e]">
          {full ? "A brand new fan starts tomorrow! 🌙" : "Three new quests tomorrow! 🌙"}
        </div>
        <Button onClick={onClose} className="mt-4 w-full uppercase tracking-wider" data-testid="feather-continue-btn">
          Continue
        </Button>
      </div>
    </div>
  );
}
