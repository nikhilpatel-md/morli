"use client";

import { Sparkles, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { MATRA_LADDER_CONSONANTS, MATRA_MARKS } from "@/content/matra-drills";
import { cn } from "@/lib/cn";
import { playPop, playWhoosh } from "@/lib/sfx";
import { say } from "@/lib/speech";

type MagnetRound = {
  base: string;
  targetSign: string;
  targetGu: string;
  targetLatin: string;
  markName: string;
  distractorSigns: string[];
};

const CORE_SIGNS = ["ા", "િ", "ી", "ુ", "ૂ", "ે", "ો", "ં"];

function buildMagnetRounds(count = 6): MagnetRound[] {
  const marksBySign = new Map(MATRA_MARKS.map((m) => [m.sign, m]));
  const rounds: MagnetRound[] = [];
  for (let i = 0; i < count; i++) {
    const cons = MATRA_LADDER_CONSONANTS[i % MATRA_LADDER_CONSONANTS.length];
    const targetSign = CORE_SIGNS[(i * 3 + 1) % CORE_SIGNS.length];
    const mark = marksBySign.get(targetSign)!;
    const others = CORE_SIGNS.filter((s) => s !== targetSign)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    rounds.push({
      base: cons.base,
      targetSign,
      targetGu: cons.base + targetSign,
      targetLatin: cons.stem + mark.latinSuffix,
      markName: mark.nameEn,
      distractorSigns: [targetSign, ...others].sort(() => Math.random() - 0.5),
    });
  }
  return rounds;
}

export function MatraMagnetGame({
  onProgress,
  onFinish,
}: {
  onProgress: (done: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const rounds = useMemo(() => buildMagnetRounds(6), []);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [snapped, setSnapped] = useState<string | null>(null);
  const [wrongSign, setWrongSign] = useState<string | null>(null);
  const [draggingSign, setDraggingSign] = useState<string | null>(null);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);

  const current = rounds[idx];

  useEffect(() => {
    if (current) void say(current.targetGu);
  }, [current]);

  function applySign(sign: string) {
    if (!current || snapped) return;
    const combined = current.base + sign;
    void say(combined);
    if (sign === current.targetSign) {
      playPop();
      setSnapped(combined);
      const nextCombo = combo + 1;
      const nextScore = score + 20 + nextCombo * 5;
      setCombo(nextCombo);
      setScore(nextScore);
      onProgress(idx + 1, nextScore, nextCombo);
      setTimeout(() => {
        if (idx + 1 < rounds.length) {
          setIdx((n) => n + 1);
          setSnapped(null);
          setWrongSign(null);
        } else {
          onFinish(nextScore, mistakes);
        }
      }, 750);
    } else {
      playWhoosh();
      setCombo(0);
      setMistakes((m) => m + 1);
      setWrongSign(sign);
      setTimeout(() => setWrongSign(null), 450);
    }
  }

  function handlePointerUp(sign: string, clientX: number, clientY: number) {
    if (draggingSign !== sign) return;
    setDraggingSign(null);
    const zone = dropZoneRef.current;
    if (zone) {
      const r = zone.getBoundingClientRect();
      if (clientX >= r.left - 20 && clientX <= r.right + 20 && clientY >= r.top - 20 && clientY <= r.bottom + 20) {
        applySign(sign);
      }
    }
  }

  if (!current) return null;

  return (
    <div data-testid="game-matra-magnet" className="flex flex-col items-center gap-4 px-2 py-2">
      <div className="text-center">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#d97d00]">
          Drag or tap a matra onto the consonant!
        </div>
        <button
          type="button"
          onClick={() => void say(current.targetGu)}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#1cb0f6] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#1488c4] active:translate-y-0.5 touch-manipulation"
        >
          <Volume2 className="h-5 w-5" /> Hear target sound
        </button>
      </div>

      {/* Consonant Magnet Drop Zone */}
      <div
        ref={dropZoneRef}
        data-testid="matra-drop-zone"
        className={cn(
          "relative flex h-36 w-52 flex-col items-center justify-center rounded-3xl border-4 border-dashed transition-all",
          snapped
            ? "scale-105 border-[#58cc02] bg-[#f1fce8] shadow-[0_6px_0_#58cc02]"
            : draggingSign
            ? "border-[#ff9600] bg-[#fff5e4]"
            : "border-[#84d8ff] bg-[#f5fbff]"
        )}
      >
        <span className="gu text-7xl font-bold text-ink">{snapped ?? current.base}</span>
        {snapped ? (
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#58cc02] px-3 py-0.5 text-xs font-extrabold text-white">
            <Sparkles className="h-3.5 w-3.5" /> {current.targetLatin}!
          </span>
        ) : (
          <span className="mt-1 text-xs font-bold text-soft">Drop matra here</span>
        )}
      </div>

      {/* Draggable / Tappable Matra Magnets */}
      <div className="grid w-full max-w-sm grid-cols-4 gap-3 pt-1">
        {current.distractorSigns.map((sign) => {
          const isWrong = wrongSign === sign;
          return (
            <button
              key={sign}
              type="button"
              data-testid={`matra-magnet-${sign}`}
              data-correct={sign === current.targetSign ? "true" : "false"}
              onPointerDown={() => setDraggingSign(sign)}
              onPointerUp={(e) => handlePointerUp(sign, e.clientX, e.clientY)}
              onClick={() => applySign(sign)}
              className={cn(
                "flex h-20 flex-col items-center justify-center rounded-2xl border-2 transition active:scale-95 touch-manipulation",
                isWrong
                  ? "border-[#ff4b4b] bg-[#fff0f0] shadow-[0_4px_0_#ff4b4b]"
                  : "border-[#ff9600] bg-gradient-to-b from-[#fff5e4] to-white shadow-[0_4px_0_#d97d00]"
              )}
            >
              <span className="gu text-4xl font-bold text-[#c86d00]">◌{sign}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
