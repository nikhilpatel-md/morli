"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

/**
 * Morli v6.6: "Share with a friend" for grown-ups.
 * Only runs from a tap. Uses the phone's share sheet when available, otherwise copies the message.
 * No tracking, no referral codes, no rewards for sharing, and nothing is sent by the app itself.
 */

export const SHARE_URL = "https://morliapp.com";
export const SHARE_GU = "અમે મોરલી સાથે ગુજરાતી શીખીએ છીએ! બાળકો માટે મફત અને મજેદાર એપ.";
export const SHARE_EN = "We're learning Gujarati with Morli, a free fun app for kids:";
export const SHARE_TEXT = `${SHARE_GU}\n${SHARE_EN} ${SHARE_URL}`;

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the older copy method
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** Opens the share sheet or copies the link. Must be called from a user tap. */
export async function shareMorli(): Promise<ShareOutcome> {
  const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
  if (typeof nav.share === "function") {
    try {
      await nav.share({ title: "Morli: Learn Gujarati", text: `${SHARE_GU}\n${SHARE_EN}`, url: SHARE_URL });
      return "shared";
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return "cancelled";
      // share failed (for example not allowed here): fall back to copying
    }
  }
  return (await copyText(SHARE_TEXT)) ? "copied" : "failed";
}

/** Full share card for the parent area and the profile sheet. */
export function ShareMorliCard({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<ShareOutcome | null>(null);
  const onShare = async () => {
    const result = await shareMorli();
    setStatus(result);
    if (result === "copied") window.setTimeout(() => setStatus(null), 4000);
  };
  return (
    <div
      data-testid="share-morli-card"
      className={`rounded-2xl border-2 border-[#cfe9fb] bg-[#f3fbff] ${compact ? "p-3" : "p-3.5"} text-left`}
    >
      <div className="flex items-center gap-2 text-sm font-extrabold text-[#14608a]">
        <Share2 className="h-4 w-4" /> Share Morli with a friend
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[#14608a]">
        Know a family who would enjoy learning Gujarati? Share Morli with them.
      </p>
      <p className="gu mt-1 text-sm font-bold text-ink">{SHARE_GU}</p>
      <p className="text-xs text-soft">
        {SHARE_EN} {SHARE_URL}
      </p>
      <button
        type="button"
        data-testid="share-morli-btn"
        onClick={() => void onShare()}
        className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1cb0f6] px-4 py-2.5 text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_3px_0_#1488c4] active:translate-y-0.5 active:shadow-none touch-manipulation"
      >
        {status === "copied" ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
        {status === "copied" ? "Message copied!" : "Share with a friend"}
      </button>
      <div className="mt-1.5 min-h-[16px] text-center text-[11px] font-bold text-[#14608a]" data-testid="share-morli-status" aria-live="polite">
        {status === "copied" && "Copied! Paste it in a message to a friend."}
        {status === "shared" && "Thank you for sharing Morli!"}
        {status === "failed" && (
          <span className="inline-flex items-center gap-1">
            <Copy className="h-3 w-3" /> Copy this link: {SHARE_URL}
          </span>
        )}
      </div>
    </div>
  );
}

/** Small, quiet grown-up link for finish screens. */
export function ParentShareLink() {
  const [status, setStatus] = useState<ShareOutcome | null>(null);
  return (
    <div className="flex w-full flex-col items-center gap-0.5 pt-1" data-testid="parent-share-link">
      <button
        type="button"
        data-testid="parent-share-btn"
        onClick={() => void shareMorli().then(setStatus)}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-soft underline-offset-2 hover:underline touch-manipulation"
      >
        <Share2 className="h-3.5 w-3.5" />
        {status === "copied" ? "Link copied for parents" : "Parents: share Morli with a friend"}
      </button>
    </div>
  );
}
