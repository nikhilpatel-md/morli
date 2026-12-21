"use client";

import type { Praise } from "@/lib/praise";
import { cn } from "@/lib/cn";

/** On-screen varied praise: Gujarati word, how to say it, and the English meaning. */
export function PraiseBadge({ praise, big = false, className }: { praise: Praise | null; big?: boolean; className?: string }) {
  if (!praise) return null;
  return (
    <div
      data-testid="praise"
      className={cn("story-in flex flex-col items-center text-center", className)}
      aria-live="polite"
    >
      <div className={cn("gu font-bold text-peacock-deep", big ? "text-4xl" : "text-2xl")}>
        🌟 {praise.gu}
      </div>
      <div className={cn("font-semibold text-leaf", big ? "text-base" : "text-xs")}>
        {praise.latin} {praise.en}
      </div>
    </div>
  );
}
