"use client";

import { ShieldCheck, X } from "lucide-react";
import { Button } from "./ui/button";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function PrivacyNoticeModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
      onClick={onClose}
      data-testid="privacy-notice-modal"
    >
      <div
        className="card story-in flex max-h-[85dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1fce8] text-[#46a302]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold text-ink">Morli Privacy Notice</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy notice"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-ink">
          <div className="rounded-2xl border-2 border-[#e5e7eb] bg-[#f9fafb] p-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1488c4]">
              What Morli stores
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-soft">
              <li>Only your child&apos;s nickname or first name, optional age and learning track, avatar, and Gujarati learning progress (completed lessons, traced letters, stars, and XP).</li>
              <li>If you choose &ldquo;Try it now, no account,&rdquo; everything stays right on your device and is never sent to any server.</li>
              <li>If a parent creates a free cloud account, we also store the parent&apos;s email and a secure hashed password so progress syncs across your family&apos;s devices.</li>
            </ul>
          </div>

          <div className="rounded-2xl border-2 border-[#d9f7be] bg-[#f6ffed] p-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#46a302]">
              Our family promise
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#2f6f02]">
              <li>Zero ads, zero ad trackers, and zero data brokers.</li>
              <li>We never sell, rent, or share your family&apos;s data with advertisers or third parties.</li>
              <li>No photos, location, or social feeds. Voice practice recordings (&ldquo;Say It!&rdquo;) stay 100% on your device in temporary memory, are never saved to storage or uploaded, and vanish as soon as you leave the card.</li>
            </ul>
          </div>

          <div className="rounded-2xl border-2 border-[#ffe2c2] bg-[#fff8eb] p-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#c86d00]">
              Parents stay in full control
            </h3>
            <p className="mt-1 text-xs text-[#8a4f00]">
              Parents can reset a child&apos;s progress or permanently delete their account and all stored child data anytime from the grown-up Parent Guide inside the app.
            </p>
          </div>
        </div>

        {/* v6.7: full policy pages */}
        <nav aria-label="Morli policies" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-extrabold text-[#1488c4]">
          <a href={`${BASE}/parents/`} data-testid="privacy-modal-parents" className="hover:underline">For parents</a>
          <span aria-hidden="true" className="text-soft">·</span>
          <a href={`${BASE}/privacy/`} data-testid="privacy-modal-policy" className="hover:underline">Full privacy policy</a>
          <span aria-hidden="true" className="text-soft">·</span>
          <a href={`${BASE}/terms/`} data-testid="privacy-modal-terms" className="hover:underline">Terms</a>
        </nav>

        <Button type="button" size="lg" onClick={onClose} className="w-full">
          Got it
        </Button>
      </div>
    </div>
  );
}
