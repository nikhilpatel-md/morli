"use client";

import { Lock, X } from "lucide-react";
import { useState } from "react";
import {
  generateParentChallenge,
  verifyParentAnswer,
  type ParentMathChallenge,
} from "@/lib/parent-gate";
import { Button } from "./ui/button";

/** Grown-up math gate reused from the Parent Guide, for native-only account and outbound actions. */
export function NativeParentGate({
  title = "Grown-Up Check",
  detail = "Ask a grown-up to solve this so kids don't open parent account settings by accident.",
  confirmLabel = "Continue",
  onPassed,
  onCancel,
}: {
  title?: string;
  detail?: string;
  confirmLabel?: string;
  onPassed: () => void;
  onCancel: () => void;
}) {
  const [challenge] = useState<ParentMathChallenge>(() => generateParentChallenge());
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-4 sm:items-center"
      onClick={onCancel}
      data-testid="native-parent-gate-modal"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (verifyParentAnswer(challenge, input)) {
            onPassed();
          } else {
            setError(true);
          }
        }}
        className="card story-in flex w-full max-w-sm flex-col gap-4 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef9ff] text-[#1488c4]">
              <Lock className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-extrabold text-ink">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close grown-up check"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs font-medium text-soft">{detail}</p>
        <div
          data-testid="native-parent-gate-question"
          className="rounded-2xl border-2 border-[#d8f1ff] bg-[#f5fbff] py-3 text-center text-2xl font-extrabold text-ink"
        >
          {challenge.prompt}
        </div>
        <input
          type="number"
          inputMode="numeric"
          data-testid="native-parent-gate-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(false);
          }}
          placeholder="Enter answer"
          autoFocus
          className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-center text-lg font-extrabold text-ink outline-none focus:border-[#1cb0f6]"
        />
        {error && (
          <div className="rounded-xl border-2 border-[#ffc1c1] bg-[#ffdfe0] px-3 py-2 text-center text-xs font-bold text-[#c92a2a]">
            Not quite. Try again!
          </div>
        )}
        <Button type="submit" size="lg" data-testid="native-parent-gate-submit" className="w-full">
          {confirmLabel}
        </Button>
      </form>
    </div>
  );
}
