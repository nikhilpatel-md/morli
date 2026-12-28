"use client";

import { ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { itemSpoken } from "@/content/morli";
import type { TeachItem } from "@/content/types";
import { playPop, playWhoosh } from "@/lib/sfx";
import { say } from "@/lib/speech";

type FallingDrop = {
  uid: number;
  item: TeachItem;
  x: number; // 12..88 (%)
  y: number; // 0..100 (%)
  speed: number;
};

export function LetterCatchGame({
  pool,
  onProgress,
  onFinish,
}: {
  pool: TeachItem[];
  onProgress: (done: number, score: number, combo: number) => void;
  onFinish: (score: number, mistakes: number) => void;
}) {
  const GOAL = 6;
  const usable = useMemo(() => pool.slice(0, 12), [pool]);
  const [target, setTarget] = useState<TeachItem>(() => usable[0]);
  const [basketX, setBasketX] = useState(50);
  const [drops, setDrops] = useState<FallingDrop[]>([]);
  const [caught, setCaught] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState<"good" | "bad" | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const basketRef = useRef(50);
  const targetRef = useRef(target);
  const caughtRef = useRef(0);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const mistakesRef = useRef(0);
  const finishedRef = useRef(false);
  const uidRef = useRef(1);

  useEffect(() => {
    basketRef.current = basketX;
  }, [basketX]);

  useEffect(() => {
    targetRef.current = target;
    if (target) void say(itemSpoken(target));
  }, [target]);

  // Spawn & animate falling drops
  useEffect(() => {
    if (usable.length === 0) return;
    const spawn = () => {
      if (finishedRef.current) return;
      const isTargetDrop = Math.random() < 0.48;
      const item = isTargetDrop
        ? targetRef.current
        : usable[Math.floor(Math.random() * usable.length)];
      setDrops((prev) => [
        ...prev.slice(-6),
        {
          uid: uidRef.current++,
          item,
          x: 14 + Math.random() * 72,
          y: 0,
          speed: 1.5 + Math.random() * 0.9,
        },
      ]);
    };

    spawn();
    const spawnId = window.setInterval(spawn, 1300);
    const tickId = window.setInterval(() => {
      if (finishedRef.current) return;
      setDrops((prev) => {
        const remaining: FallingDrop[] = [];
        for (const d of prev) {
          const ny = d.y + d.speed;
          // Check basket catch zone (y: 78..92, x within 16% of basketX)
          if (ny >= 76 && ny <= 93 && Math.abs(d.x - basketRef.current) <= 17) {
            void say(itemSpoken(d.item));
            if (d.item.id === targetRef.current.id) {
              playPop();
              caughtRef.current += 1;
              comboRef.current += 1;
              scoreRef.current += 20 + comboRef.current * 5;
              setCaught(caughtRef.current);
              setCombo(comboRef.current);
              setScore(scoreRef.current);
              setFlash("good");
              setTimeout(() => setFlash(null), 300);
              onProgress(caughtRef.current, scoreRef.current, comboRef.current);
              if (caughtRef.current >= GOAL && !finishedRef.current) {
                finishedRef.current = true;
                setTimeout(() => onFinish(scoreRef.current, mistakesRef.current), 450);
              } else {
                const nextT = usable[Math.floor(Math.random() * usable.length)];
                setTarget(nextT);
              }
            } else {
              playWhoosh();
              comboRef.current = 0;
              mistakesRef.current += 1;
              setCombo(0);
              setMistakes(mistakesRef.current);
              setFlash("bad");
              setTimeout(() => setFlash(null), 300);
            }
            continue;
          }
          if (ny < 100) remaining.push({ ...d, y: ny });
        }
        return remaining;
      });
    }, 50);

    return () => {
      window.clearInterval(spawnId);
      window.clearInterval(tickId);
    };
  }, [usable, onFinish, onProgress]);

  function handlePointerMove(clientX: number) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(12, Math.min(88, pct)));
  }

  return (
    <div data-testid="game-letter-catch" className="flex flex-col items-center gap-3 px-1">
      <div className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-[#c2e7ff] bg-[#eef9ff] px-3.5 py-2">
        <button
          type="button"
          onClick={() => void say(itemSpoken(target))}
          className="inline-flex items-center gap-2 rounded-full bg-[#1cb0f6] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_3px_0_#1488c4] touch-manipulation"
        >
          <Volume2 className="h-4 w-4" /> Catch: <span className="gu text-lg">{target?.gu}</span>
        </button>
        <span className="text-xs font-extrabold text-[#1488c4]">
          Caught {caught}/{GOAL}
        </span>
      </div>

      {/* Falling Sky Stage */}
      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === "touch") handlePointerMove(e.clientX);
        }}
        onPointerDown={(e) => handlePointerMove(e.clientX)}
        className="relative h-72 w-full overflow-hidden rounded-3xl border-2 border-[#84d8ff] bg-gradient-to-b from-[#d8f3ff] via-[#eef9ff] to-[#f1fce8] touch-none select-none"
      >
        {drops.map((d) => (
          <button
            key={d.uid}
            type="button"
            onClick={() => {
              // Tapping a falling drop moves Morli's basket under it and speaks it!
              setBasketX(d.x);
              void say(itemSpoken(d.item));
            }}
            style={{ left: `${d.x}%`, top: `${d.y}%` }}
            className="gu absolute -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#ffd699] bg-white text-2xl font-bold text-ink shadow-md"
          >
            {d.item.gu}
          </button>
        ))}

        {/* Morli's Catch Basket */}
        <div
          style={{ left: `${basketX}%` }}
          className={`absolute bottom-2 -translate-x-1/2 flex h-14 w-24 items-center justify-center rounded-2xl border-2 text-2xl shadow-md transition-colors ${
            flash === "good"
              ? "border-[#58cc02] bg-[#d9f99d]"
              : flash === "bad"
              ? "border-[#ff4b4b] bg-[#fecaca]"
              : "border-[#ff9600] bg-[#fff5e4]"
          }`}
        >
          🦚🧺
        </div>
      </div>

      {/* Big Phone Left / Right Controls */}
      <div className="flex w-full justify-center gap-4">
        <button
          type="button"
          aria-label="Move basket left"
          onClick={() => setBasketX((x) => Math.max(12, x - 14))}
          className="flex h-12 flex-1 items-center justify-center gap-1 rounded-2xl border-2 border-[#e5e7eb] bg-white font-extrabold text-ink shadow-[0_3px_0_#d1d5db] active:translate-y-0.5 touch-manipulation"
        >
          <ChevronLeft className="h-5 w-5" /> Left
        </button>
        <button
          type="button"
          aria-label="Move basket right"
          onClick={() => setBasketX((x) => Math.min(88, x + 14))}
          className="flex h-12 flex-1 items-center justify-center gap-1 rounded-2xl border-2 border-[#e5e7eb] bg-white font-extrabold text-ink shadow-[0_3px_0_#d1d5db] active:translate-y-0.5 touch-manipulation"
        >
          Right <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
