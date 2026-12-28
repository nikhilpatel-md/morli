"use client";

import { Check, Edit3, Puzzle, RotateCcw, Sparkles, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChildProfile } from "@/content/types";
import { cn } from "@/lib/cn";
import {
  aksharFallbackBase,
  splitNameIntoPieces,
  transliterateNameToGujarati,
} from "@/lib/name-transliterate";
import { playPop, playVictoryFanfare } from "@/lib/sfx";
import { say } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { Button } from "./ui/button";

const PIECE_COLORS = [
  { bg: "bg-[#ff9600]", border: "border-[#d97d00]", text: "text-white", shadow: "shadow-[0_4px_0_#c26f00]" },
  { bg: "bg-[#1cb0f6]", border: "border-[#1488c4]", text: "text-white", shadow: "shadow-[0_4px_0_#0f6fa0]" },
  { bg: "bg-[#58cc02]", border: "border-[#46a302]", text: "text-white", shadow: "shadow-[0_4px_0_#388300]" },
  { bg: "bg-[#ce82ff]", border: "border-[#9b51e0]", text: "text-white", shadow: "shadow-[0_4px_0_#7f38c2]" },
  { bg: "bg-[#ff4b8b]", border: "border-[#d9306e]", text: "text-white", shadow: "shadow-[0_4px_0_#b82259]" },
  { bg: "bg-[#00b894]", border: "border-[#008f72]", text: "text-white", shadow: "shadow-[0_4px_0_#00735b]" },
];

function scramblePieces(pieces: string[]): { id: number; text: string }[] {
  const indexed = pieces.map((text, id) => ({ id, text }));
  if (indexed.length <= 1) return indexed;
  const out = [...indexed];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.every((item, idx) => item.id === idx)) {
    [out[0], out[1]] = [out[1], out[0]];
  }
  return out;
}

async function speakPiece(piece: string): Promise<void> {
  const res = await say(piece);
  if (res !== "clip") {
    const base = aksharFallbackBase(piece);
    if (base && base !== piece) {
      await say(base + " અક્ષર");
    }
  }
}

export function NameJigsaw({
  child,
  onSaveGujaratiName,
  onClose,
}: {
  child: ChildProfile;
  onSaveGujaratiName: (gujaratiName: string) => void;
  onClose?: () => void;
}) {
  const autoGu = useMemo(() => transliterateNameToGujarati(child.name), [child.name]);
  const activeGu = (child.gujaratiName?.trim() || autoGu || "મોરલી").trim();
  const pieces = useMemo(() => splitNameIntoPieces(activeGu), [activeGu]);

  const [tray, setTray] = useState<{ id: number; text: string }[]>(() => scramblePieces(pieces));
  const [placed, setPlaced] = useState<(string | null)[]>(() => pieces.map(() => null));
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);
  const [justSnappedSlot, setJustSnappedSlot] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftGu, setDraftGu] = useState(activeGu);
  const [readingOut, setReadingOut] = useState(false);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Reset puzzle when Gujarati name changes
  useEffect(() => {
    setTray(scramblePieces(pieces));
    setPlaced(pieces.map(() => null));
    setSelectedPieceId(null);
    setJustSnappedSlot(null);
    setWrongSlot(null);
    setDraftGu(activeGu);
  }, [activeGu, pieces]);

  const isComplete = pieces.length > 0 && placed.every((p, i) => p === pieces[i]);

  async function readWholeName() {
    if (readingOut) return;
    setReadingOut(true);
    try {
      for (const p of pieces) {
        await speakPiece(p);
        await new Promise((r) => setTimeout(r, 140));
      }
    } finally {
      setReadingOut(false);
    }
  }

  function tryPlacePieceInSlot(pieceObj: { id: number; text: string }, slotIdx: number) {
    if (placed[slotIdx] !== null) return;
    if (pieceObj.text === pieces[slotIdx]) {
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = pieceObj.text;
      setPlaced(nextPlaced);
      setTray((prev) => prev.filter((item) => item.id !== pieceObj.id));
      setSelectedPieceId(null);
      setJustSnappedSlot(slotIdx);
      setTimeout(() => setJustSnappedSlot(null), 500);
      playPop();
      void speakPiece(pieceObj.text);

      if (nextPlaced.every((p, i) => p === pieces[i])) {
        setTimeout(() => {
          playVictoryFanfare();
          void readWholeName();
        }, 350);
      }
    } else {
      setWrongSlot(slotIdx);
      setTimeout(() => setWrongSlot(null), 420);
      void speakPiece(pieceObj.text);
    }
  }

  function handlePieceTap(pieceObj: { id: number; text: string }) {
    void speakPiece(pieceObj.text);
    // If tapping a piece and it fits the next open slot, snap it right in on second tap or select it
    const nextOpen = placed.findIndex((p) => p === null);
    if (selectedPieceId === pieceObj.id && nextOpen >= 0) {
      tryPlacePieceInSlot(pieceObj, nextOpen);
      return;
    }
    setSelectedPieceId(pieceObj.id);
  }

  function handleSlotTap(slotIdx: number) {
    if (placed[slotIdx] !== null) {
      void speakPiece(placed[slotIdx]!);
      return;
    }
    if (selectedPieceId === null) {
      // Speak expected akshar as a helpful cue
      void speakPiece(pieces[slotIdx]);
      return;
    }
    const pieceObj = tray.find((p) => p.id === selectedPieceId);
    if (pieceObj) {
      tryPlacePieceInSlot(pieceObj, slotIdx);
    }
  }

  function handlePointerUpOnPiece(pieceObj: { id: number; text: string }, clientX: number, clientY: number) {
    if (draggingId !== pieceObj.id) return;
    setDraggingId(null);
    // Hit-test slots
    for (let i = 0; i < slotRefs.current.length; i++) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientX >= rect.left - 12 && clientX <= rect.right + 12 && clientY >= rect.top - 12 && clientY <= rect.bottom + 12) {
        tryPlacePieceInSlot(pieceObj, i);
        return;
      }
    }
  }

  function resetPuzzle() {
    setTray(scramblePieces(pieces));
    setPlaced(pieces.map(() => null));
    setSelectedPieceId(null);
    setJustSnappedSlot(null);
    setWrongSlot(null);
  }

  function handleSaveEdit() {
    const trimmed = draftGu.trim();
    if (!trimmed) return;
    const converted = transliterateNameToGujarati(trimmed);
    onSaveGujaratiName(converted || trimmed);
    setEditing(false);
  }

  return (
    <div
      data-testid="name-jigsaw"
      className="mx-auto flex max-w-lg flex-col gap-4 px-4 pt-3"
      style={{ paddingBottom: "calc(110px + var(--host-badge-h, 0px))" }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fff0d4] text-[#d97d00]">
            <Puzzle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-ink">My Name Jigsaw</h2>
            <p className="text-xs font-bold text-soft">
              Snap {child.name}&apos;s Gujarati name together!
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Name Jigsaw"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Name Header & Parent Edit */}
      <div className="card flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-soft">
              {child.name} in Gujarati
            </div>
            <button
              type="button"
              onClick={() => void readWholeName()}
              className="mt-0.5 inline-flex items-center gap-2 text-left"
            >
              <span data-testid="jigsaw-target-name" className="gu text-3xl font-bold text-ink">
                {activeGu}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ddf4ff] text-[#1488c4]">
                <Volume2 className="h-4 w-4" />
              </span>
            </button>
          </div>
          <button
            type="button"
            data-testid="jigsaw-edit-btn"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] bg-white px-3 py-2 text-xs font-extrabold text-soft hover:text-ink touch-manipulation"
          >
            <Edit3 className="h-3.5 w-3.5" /> {editing ? "Cancel" : "Edit spelling"}
          </button>
        </div>

        {editing && (
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-[#c2e7ff] bg-[#f5fbff] p-3">
            <label className="text-xs font-bold text-[#1488c4]">
              Parent edit: type Gujarati (e.g. રિયા) or English name to auto-convert
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                data-testid="jigsaw-edit-input"
                value={draftGu}
                onChange={(e) => setDraftGu(e.target.value)}
                placeholder="રિયા or Riya"
                className="gu flex-1 rounded-xl border-2 border-[#84d8ff] bg-white px-3 py-2 text-lg font-bold text-ink focus:outline-none"
              />
              <Button size="md" data-testid="jigsaw-save-btn" onClick={handleSaveEdit}>
                <Check className="h-4 w-4" /> Save
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Jigsaw Board (Target Slots) */}
      <div className="card flex flex-col items-center gap-4 border-2 border-[#ffd699] bg-gradient-to-b from-[#fffbf2] to-white p-5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#c86d00]">
          {isComplete ? "🎉 Name Complete!" : "Drag or tap a piece into its matching slot"}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5" data-testid="jigsaw-slots">
          {pieces.map((expected, idx) => {
            const val = placed[idx];
            const palette = PIECE_COLORS[idx % PIECE_COLORS.length];
            const isSnapped = justSnappedSlot === idx;
            const isWrong = wrongSlot === idx;
            return (
              <button
                key={idx}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                type="button"
                data-testid={`jigsaw-slot-${idx}`}
                onClick={() => handleSlotTap(idx)}
                className={cn(
                  "relative flex h-20 min-w-[74px] items-center justify-center rounded-2xl border-2 px-4 transition-all touch-manipulation",
                  val
                    ? `${palette.bg} ${palette.border} ${palette.text} ${palette.shadow}`
                    : isWrong
                    ? "border-[#ff4b4b] bg-[#fff0f0] animate-pulse"
                    : selectedPieceId !== null
                    ? "border-dashed border-[#1cb0f6] bg-[#eef9ff]"
                    : "border-dashed border-[#d1d5db] bg-[#f9fafb]",
                  isSnapped && "scale-110"
                )}
              >
                {/* Jigsaw interlocking side tab visual */}
                {idx > 0 && (
                  <span
                    className={cn(
                      "pointer-events-none absolute -left-2.5 h-5 w-3 rounded-r-full",
                      val ? "bg-white/30" : "bg-[#fffbf2]"
                    )}
                  />
                )}
                {val ? (
                  <span className="gu text-4xl font-bold">{val}</span>
                ) : (
                  <span className="gu text-3xl font-bold text-[#d1d5db]">{expected}</span>
                )}
              </button>
            );
          })}
        </div>

        {isComplete && (
          <div className="story-in flex flex-col items-center gap-3 pt-2 text-center" data-testid="jigsaw-complete">
            <Mascot mood="cheer" className="h-20 w-20" />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f1fce8] px-4 py-1.5 text-sm font-extrabold text-[#46a302]">
              <Sparkles className="h-4 w-4" /> Amazing! You spelled {activeGu}!
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="md" onClick={() => void readWholeName()} disabled={readingOut}>
                <Volume2 className="h-4 w-4" /> Hear My Name
              </Button>
              <Button size="md" variant="paper" onClick={resetPuzzle}>
                <RotateCcw className="h-4 w-4" /> Play Again
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Scrambled Jigsaw Piece Tray */}
      {!isComplete && (
        <div className="card flex flex-col items-center gap-3 p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-soft">
            Tap a piece to hear it, then tap or drag it into place
          </div>
          <div className="flex flex-wrap justify-center gap-3" data-testid="jigsaw-tray">
            {tray.map((pieceObj) => {
              const palette = PIECE_COLORS[pieceObj.id % PIECE_COLORS.length];
              const isSelected = selectedPieceId === pieceObj.id;
              return (
                <button
                  key={pieceObj.id}
                  type="button"
                  data-testid={`jigsaw-piece-${pieceObj.id}`}
                  data-piece-text={pieceObj.text}
                  onPointerDown={() => setDraggingId(pieceObj.id)}
                  onPointerUp={(e) => handlePointerUpOnPiece(pieceObj, e.clientX, e.clientY)}
                  onClick={() => handlePieceTap(pieceObj)}
                  className={cn(
                    "relative flex h-20 min-w-[78px] items-center justify-center rounded-2xl border-2 px-4 transition active:scale-95 touch-manipulation",
                    palette.bg,
                    palette.border,
                    palette.text,
                    palette.shadow,
                    isSelected && "ring-4 ring-[#1cb0f6] -translate-y-1"
                  )}
                >
                  <span className="gu text-4xl font-bold">{pieceObj.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
