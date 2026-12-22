"use client";

import { Lock } from "lucide-react";
import { Button } from "./ui/button";

export function GentleLockCard({
  title = "This part is locked",
  detail = "Unit 1 is free. A grown-up can unlock the rest of Morli.",
  onAskGrownUp,
  onClose,
}: {
  title?: string;
  detail?: string;
  onAskGrownUp: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center bg-black/45 p-4 sm:items-center"
      onClick={onClose}
      data-testid="gentle-lock-card"
    >
      <div
        className="card story-in flex w-full max-w-sm flex-col gap-4 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff8eb] text-[#d97d00]">
            <Lock className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-extrabold text-ink">{title}</h2>
        </div>
        <p className="text-sm leading-relaxed text-soft">{detail}</p>
        <Button size="lg" data-testid="gentle-lock-ask-btn" onClick={onAskGrownUp} className="w-full">
          Ask a grown-up
        </Button>
        <Button variant="paper" size="lg" onClick={onClose} className="w-full">
          Keep playing Unit 1
        </Button>
      </div>
    </div>
  );
}
