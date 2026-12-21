"use client";

import React from "react";
import { cn } from "@/lib/cn";

type ArtKind = "pomegranate" | "khaman" | "ladoo" | "cow";

function detectArtKind(gu?: string, emoji?: string): ArtKind | null {
  const g = (gu ?? "").trim();
  if (g === "અનાર" || g === "દાડમ" || emoji === "🔴") return "pomegranate";
  if (g === "ખમણ" || emoji === "🟨") return "khaman";
  if (g === "લાડુ" || emoji === "🟠") return "ladoo";
  if (g === "ગાય" || emoji === "🐄") return "cow";
  return null;
}

function PomegranateSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Pomegranate">
      <path d="M25 14 L23 7 L29 11 L32 6 L35 11 L41 7 L39 14 Z" fill="#b81d38" stroke="#7f1226" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="32" cy="36" r="22" fill="#e0314b" stroke="#9b172d" strokeWidth="2" />
      <ellipse cx="22" cy="27" rx="5.5" ry="9" fill="#ff758a" opacity="0.45" transform="rotate(-18 22 27)" />
      <path d="M29 24 C39 22 49 28 49 38 C49 48 41 54 31 53 C24 52 21 44 24 35 C25 30 26 25 29 24 Z" fill="#fff3d6" stroke="#c92a42" strokeWidth="1.5" />
      <g fill="#c9183b">
        <circle cx="32" cy="31" r="3.1" />
        <circle cx="39" cy="31" r="3.2" />
        <circle cx="44" cy="36" r="2.9" />
        <circle cx="30" cy="38" r="3.2" />
        <circle cx="36" cy="38" r="3.3" />
        <circle cx="42" cy="43" r="3.1" />
        <circle cx="34" cy="45" r="3.2" />
        <circle cx="28" cy="45" r="2.7" />
        <circle cx="38" cy="49" r="2.5" />
      </g>
      <g fill="#ffccd5">
        <circle cx="31" cy="30" r="0.9" />
        <circle cx="38" cy="30" r="0.9" />
        <circle cx="35" cy="37" r="1" />
        <circle cx="41" cy="42" r="0.9" />
        <circle cx="33" cy="44" r="0.9" />
      </g>
    </svg>
  );
}

function KhamanSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Khaman snack">
      <ellipse cx="32" cy="49" rx="28" ry="10" fill="#e6f4ea" stroke="#95c9a8" strokeWidth="2" />
      <ellipse cx="32" cy="48.5" rx="21" ry="6.5" fill="#ffffff" opacity="0.7" />
      <polygon points="22,22 36,16 50,22 36,28" fill="#ffe047" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="22,22 36,28 36,41 22,35" fill="#f5c400" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="36,28 50,22 50,35 36,41" fill="#e6b000" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="10,33 24,27 38,33 24,39" fill="#ffe45e" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="10,33 24,39 24,50 10,44" fill="#f5c400" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="24,39 38,33 38,44 24,50" fill="#e6b000" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="32,36 45,31 56,36 43,41" fill="#ffe45e" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="32,36 43,41 43,51 32,46" fill="#f5c400" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="43,41 56,36 56,46 43,51" fill="#e6b000" stroke="#d49b00" strokeWidth="1.6" strokeLinejoin="round" />
      <g fill="#c98f00" opacity="0.55">
        <circle cx="17" cy="40" r="1" />
        <circle cx="21" cy="44" r="0.9" />
        <circle cx="30" cy="42" r="1" />
        <circle cx="38" cy="45" r="0.9" />
        <circle cx="48" cy="43" r="1" />
      </g>
      <g fill="#2d1e12">
        <circle cx="33" cy="21" r="1.3" />
        <circle cx="39" cy="23" r="1.2" />
        <circle cx="22" cy="32" r="1.3" />
        <circle cx="27" cy="35" r="1.2" />
        <circle cx="44" cy="36" r="1.3" />
      </g>
      <g fill="#2f9e44">
        <ellipse cx="36" cy="22" rx="3.2" ry="1.6" transform="rotate(-25 36 22)" />
        <ellipse cx="25" cy="33" rx="3" ry="1.5" transform="rotate(20 25 33)" />
        <ellipse cx="46" cy="35" rx="2.8" ry="1.4" transform="rotate(-15 46 35)" />
      </g>
      <g fill="#ffffff">
        <rect x="30" y="23" width="3" height="1.2" rx="0.6" transform="rotate(15 30 23)" />
        <rect x="19" y="34" width="3" height="1.2" rx="0.6" transform="rotate(-20 19 34)" />
        <rect x="40" y="36" width="3" height="1.2" rx="0.6" transform="rotate(10 40 36)" />
      </g>
    </svg>
  );
}

function LadooSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Ladoo sweet">
      <ellipse cx="32" cy="51" rx="27" ry="9" fill="#ffe8a3" stroke="#d99b00" strokeWidth="2" />
      <ellipse cx="32" cy="50.5" rx="20" ry="5.5" fill="#fff6d6" />
      <circle cx="22" cy="40" r="12" fill="#ff9f1c" stroke="#cc6b00" strokeWidth="1.8" />
      <circle cx="42" cy="40" r="12" fill="#ff9505" stroke="#cc6b00" strokeWidth="1.8" />
      <circle cx="32" cy="28" r="13.5" fill="#ffb020" stroke="#cc6b00" strokeWidth="1.8" />
      <g fill="#ffd166">
        <circle cx="27" cy="24" r="2.1" />
        <circle cx="33" cy="22" r="2" />
        <circle cx="38" cy="26" r="1.9" />
        <circle cx="29" cy="31" r="2.1" />
        <circle cx="36" cy="33" r="1.9" />
        <circle cx="18" cy="38" r="1.8" />
        <circle cx="24" cy="43" r="1.7" />
        <circle cx="41" cy="37" r="1.8" />
        <circle cx="46" cy="42" r="1.7" />
      </g>
      <ellipse cx="32" cy="20" rx="3.4" ry="1.7" fill="#52b788" stroke="#2d6a4f" strokeWidth="0.9" transform="rotate(-12 32 20)" />
      <ellipse cx="35.5" cy="23" rx="2.6" ry="1.3" fill="#fff3d6" stroke="#c9934b" strokeWidth="0.8" transform="rotate(28 35.5 23)" />
      <ellipse cx="20" cy="33" rx="2.5" ry="1.2" fill="#52b788" transform="rotate(-18 20 33)" />
      <ellipse cx="43" cy="33" rx="2.5" ry="1.2" fill="#52b788" transform="rotate(18 43 33)" />
    </svg>
  );
}

function CowSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Friendly cow">
      <path d="M20 18 C14 12 15 6 20 9" fill="none" stroke="#d4a373" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M44 18 C50 12 49 6 44 9" fill="none" stroke="#d4a373" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="14" cy="24" rx="7" ry="4" fill="#fff9f0" stroke="#9c8a7a" strokeWidth="1.8" transform="rotate(-20 14 24)" />
      <ellipse cx="50" cy="24" rx="7" ry="4" fill="#fff9f0" stroke="#9c8a7a" strokeWidth="1.8" transform="rotate(20 50 24)" />
      <ellipse cx="14" cy="24.5" rx="4" ry="2" fill="#ffb8c6" transform="rotate(-20 14 24.5)" />
      <ellipse cx="50" cy="24.5" rx="4" ry="2" fill="#ffb8c6" transform="rotate(20 50 24.5)" />
      <rect x="17" y="14" width="30" height="32" rx="14" fill="#fffdf9" stroke="#8d7b6d" strokeWidth="2" />
      <path d="M19 20 C22 15 29 14 31 19 C32 23 26 26 20 24 Z" fill="#c68b59" opacity="0.85" />
      <ellipse cx="32" cy="21" rx="1.6" ry="3.2" fill="#ff922b" />
      <circle cx="24.5" cy="29" r="2.7" fill="#2b2623" />
      <circle cx="39.5" cy="29" r="2.7" fill="#2b2623" />
      <circle cx="23.7" cy="28" r="0.9" fill="#ffffff" />
      <circle cx="38.7" cy="28" r="0.9" fill="#ffffff" />
      <ellipse cx="32" cy="40" rx="13" ry="8.5" fill="#ffc9d2" stroke="#d98c9c" strokeWidth="1.8" />
      <ellipse cx="27" cy="39" rx="2" ry="1.3" fill="#a85566" transform="rotate(-15 27 39)" />
      <ellipse cx="37" cy="39" rx="2" ry="1.3" fill="#a85566" transform="rotate(15 37 39)" />
      <path d="M28 44 Q32 47 36 44" fill="none" stroke="#a85566" strokeWidth="1.8" strokeLinecap="round" />
      <g>
        <circle cx="21" cy="51" r="3.2" fill="#ff922b" stroke="#d96b00" strokeWidth="1" />
        <circle cx="26.5" cy="53.5" r="3.2" fill="#ffd43b" stroke="#d99b00" strokeWidth="1" />
        <circle cx="32" cy="54.5" r="3.5" fill="#ff922b" stroke="#d96b00" strokeWidth="1" />
        <circle cx="37.5" cy="53.5" r="3.2" fill="#ffd43b" stroke="#d99b00" strokeWidth="1" />
        <circle cx="43" cy="51" r="3.2" fill="#ff922b" stroke="#d96b00" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function WordArt({
  emoji,
  gu,
  size = "md",
  className,
}: {
  emoji: string;
  gu?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const kind = detectArtKind(gu, emoji);

  const svgSizes: Record<typeof size, string> = {
    xs: "h-5 w-5",
    sm: "h-7 w-7",
    md: "h-10 w-10",
    lg: "h-14 w-14",
    xl: "h-20 w-20",
  };

  const textSizes: Record<typeof size, string> = {
    xs: "text-base leading-none",
    sm: "text-xl leading-none",
    md: "text-3xl leading-none",
    lg: "text-5xl leading-none",
    xl: "text-6xl leading-none",
  };

  if (kind === "pomegranate") return <PomegranateSvg className={cn("inline-block shrink-0", svgSizes[size], className)} />;
  if (kind === "khaman") return <KhamanSvg className={cn("inline-block shrink-0", svgSizes[size], className)} />;
  if (kind === "ladoo") return <LadooSvg className={cn("inline-block shrink-0", svgSizes[size], className)} />;
  if (kind === "cow") return <CowSvg className={cn("inline-block shrink-0", svgSizes[size], className)} />;

  return (
    <span className={cn("inline-flex items-center justify-center leading-none", textSizes[size], className)}>
      {emoji}
    </span>
  );
}
