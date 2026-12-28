"use client";

import React from "react";

type SceneTheme = {
  skyTop: string;
  skyBottom: string;
  ground: string;
  accent: string;
  props: string[];
};

const STORY_SCENES: Record<string, SceneTheme[]> = {
  "story-u1": [
    { skyTop: "#fff4d6", skyBottom: "#ffe4b5", ground: "#86efac", accent: "#f97316", props: ["🦚", "🧺", "🍎", "🏡"] },
    { skyTop: "#fef3c7", skyBottom: "#fde68a", ground: "#a7f3d0", accent: "#ef4444", props: ["👧", "🔴", "🧺", "✨"] },
    { skyTop: "#e0f2fe", skyBottom: "#bae6fd", ground: "#86efac", accent: "#3b82f6", props: ["🦚", "🔍", "🌳", "🍎"] },
    { skyTop: "#dcfce7", skyBottom: "#bbf7d0", ground: "#4ade80", accent: "#16a34a", props: ["🦚", "👧", "🍎", "🎉"] },
  ],
  "story-u2": [
    { skyTop: "#dbeafe", skyBottom: "#bfdbfe", ground: "#86efac", accent: "#2563eb", props: ["🦚", "🎵", "☁️", "🌳"] },
    { skyTop: "#fef9c3", skyBottom: "#fef08a", ground: "#86efac", accent: "#ca8a04", props: ["🐄", "🏡", "🌻", "☀️"] },
    { skyTop: "#e0e7ff", skyBottom: "#c7d2fe", ground: "#a7f3d0", accent: "#4f46e5", props: ["🦚", "🫗", "🎶", "🌸"] },
    { skyTop: "#dcfce7", skyBottom: "#bbf7d0", ground: "#4ade80", accent: "#16a34a", props: ["🦚", "🐄", "🎶", "🌟"] },
  ],
  "story-u3": [
    { skyTop: "#ffedd5", skyBottom: "#fed7aa", ground: "#fcd34d", accent: "#ea580c", props: ["👨", "🟠", "🏡", "✨"] },
    { skyTop: "#fef3c7", skyBottom: "#fde68a", ground: "#fca5a5", accent: "#d97706", props: ["🦚", "⚽", "🟠", "😄"] },
    { skyTop: "#fae8ff", skyBottom: "#f5d0fe", ground: "#fde68a", accent: "#a855f7", props: ["👧", "💰", "✨", "🟠"] },
    { skyTop: "#dcfce7", skyBottom: "#bbf7d0", ground: "#86efac", accent: "#16a34a", props: ["👨", "🦚", "🟠", "💛"] },
  ],
  "story-u4": [
    { skyTop: "#bae6fd", skyBottom: "#7dd3fc", ground: "#86efac", accent: "#0284c7", props: ["🪁", "☁️", "🌬️", "☀️"] },
    { skyTop: "#e0f2fe", skyBottom: "#bae6fd", ground: "#a7f3d0", accent: "#0ea5e9", props: ["🦚", "🪁", "🪷", "🌳"] },
    { skyTop: "#fef3c7", skyBottom: "#fde68a", ground: "#86efac", accent: "#f59e0b", props: ["👧", "🍎", "🪁", "🌈"] },
    { skyTop: "#dcfce7", skyBottom: "#bbf7d0", ground: "#4ade80", accent: "#16a34a", props: ["🦚", "👧", "🪁", "🎉"] },
  ],
  "story-u5": [
    { skyTop: "#fef3c7", skyBottom: "#fde68a", ground: "#86efac", accent: "#f59e0b", props: ["🥭", "🌳", "🦚", "☀️"] },
    { skyTop: "#e0f2fe", skyBottom: "#bae6fd", ground: "#86efac", accent: "#0284c7", props: ["💧", "🌸", "👧", "🔍"] },
    { skyTop: "#ffedd5", skyBottom: "#fed7aa", ground: "#a7f3d0", accent: "#ea580c", props: ["👵", "🧺", "🥭", "✨"] },
    { skyTop: "#dcfce7", skyBottom: "#bbf7d0", ground: "#4ade80", accent: "#16a34a", props: ["👵", "🦚", "🥭", "💛"] },
  ],
  "story-u6": [
    { skyTop: "#ffedd5", skyBottom: "#fed7aa", ground: "#fde68a", accent: "#ea580c", props: ["👵", "🫓", "🥘", "🏡"] },
    { skyTop: "#fef3c7", skyBottom: "#fde68a", ground: "#fed7aa", accent: "#d97706", props: ["🥛", "🍽️", "🦚", "😋"] },
    { skyTop: "#fce7f3", skyBottom: "#fbcfe8", ground: "#fde68a", accent: "#db2777", props: ["👧", "🫓", "🥭", "✨"] },
    { skyTop: "#dcfce7", skyBottom: "#bbf7d0", ground: "#86efac", accent: "#16a34a", props: ["👵", "👧", "🦚", "🙏"] },
  ],
};

export function StoryBookScene({
  storyId,
  pageIdx,
  speakerEmoji,
  icon,
  compact = false,
}: {
  storyId: string;
  pageIdx: number;
  speakerEmoji?: string;
  icon: string;
  compact?: boolean;
}) {
  const list = STORY_SCENES[storyId] ?? STORY_SCENES["story-u1"];
  const theme = list[pageIdx % list.length];
  const gradId = `sb-grad-${storyId}-${pageIdx}`;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border-2 border-[#f3e5c8] shadow-inner ${
        compact ? "h-40" : "h-44 sm:h-52"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 360 190" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="100%" stopColor={theme.skyBottom} />
          </linearGradient>
        </defs>
        {/* Sky */}
        <rect width="360" height="190" fill={`url(#${gradId})`} />
        {/* Warm sun */}
        <circle cx="305" cy="40" r="22" fill="#fde047" opacity="0.9" />
        <circle cx="305" cy="40" r="30" fill="#fef08a" opacity="0.35" />
        {/* Soft clouds */}
        <g fill="#ffffff" opacity="0.8">
          <ellipse cx="75" cy="42" rx="28" ry="12" />
          <ellipse cx="95" cy="38" rx="18" ry="10" />
          <ellipse cx="215" cy="52" rx="24" ry="10" />
        </g>
        {/* Rolling hills */}
        <path d="M0 142 Q90 112 185 138 T360 132 L360 190 L0 190 Z" fill={theme.ground} />
        <path d="M0 158 Q130 136 250 158 T360 150 L360 190 L0 190 Z" fill="#22c55e" opacity="0.28" />
        {/* Decorative sparkles */}
        <circle cx="48" cy="86" r="3.5" fill={theme.accent} opacity="0.45" />
        <circle cx="268" cy="96" r="4" fill={theme.accent} opacity="0.4" />
      </svg>

      {/* Friendly layered storybook props */}
      <div className="pointer-events-none absolute inset-0 flex items-end justify-around px-5 pb-4">
        <span className="text-4xl drop-shadow-sm transition-transform duration-300">{theme.props[3] ?? icon}</span>
        <span className="text-6xl drop-shadow-md -translate-y-1">{speakerEmoji || theme.props[0]}</span>
        <span className="text-5xl drop-shadow-sm">{theme.props[1]}</span>
        <span className="text-4xl drop-shadow-sm">{theme.props[2]}</span>
      </div>
    </div>
  );
}
