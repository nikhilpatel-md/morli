"use client";

import type { Sticker, StickerArt as ArtId } from "@/content/stickers";

/** Original, simple sticker drawings for the Morli Sticker Album (v6.5). */
export function Art({ art }: { art: ArtId }) {
  switch (art) {
    case "peacock":
      return (
        <g>
          {[-50, -25, 0, 25, 50].map((a, i) => (
            <g key={a} transform={`rotate(${a} 50 62)`}>
              <ellipse cx="50" cy="30" rx="9" ry="20" fill={["#1aa6b8", "#0f8f86", "#147aaf", "#2f8f55", "#ef8b1f"][i]} />
              <circle cx="50" cy="24" r="4.5" fill="#fff6e8" />
              <circle cx="50" cy="24" r="2.2" fill="#1e2a4a" />
            </g>
          ))}
          <ellipse cx="50" cy="66" rx="17" ry="14" fill="#0f8f86" />
          <circle cx="62" cy="52" r="9" fill="#128f86" />
          <path d="M70 51l8 2.5-8 3z" fill="#f2c14e" />
          <circle cx="64" cy="50" r="1.8" fill="#fff" />
          <path d="M60 44c1-6 4-7 4-7M64 43c2-6 6-5 6-5" stroke="#ef8b1f" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "elephant":
      return (
        <g>
          <ellipse cx="34" cy="50" rx="14" ry="17" fill="#9aa7c7" />
          <ellipse cx="66" cy="50" rx="14" ry="17" fill="#9aa7c7" />
          <ellipse cx="34" cy="51" rx="8" ry="11" fill="#f4b6c8" />
          <ellipse cx="66" cy="51" rx="8" ry="11" fill="#f4b6c8" />
          <circle cx="50" cy="50" r="20" fill="#aab6d3" />
          <path d="M50 58c0 10-2 16 4 20 4 2 7-1 6-4" stroke="#aab6d3" strokeWidth="8" strokeLinecap="round" fill="none" />
          <circle cx="43" cy="47" r="2.6" fill="#1e2a4a" />
          <circle cx="57" cy="47" r="2.6" fill="#1e2a4a" />
          <path d="M44 40c-4-6-2-9 2-8" stroke="#e25b84" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case "rabbit":
      return (
        <g>
          <ellipse cx="41" cy="30" rx="6" ry="18" fill="#fbfbfb" stroke="#d8d8e0" strokeWidth="1.5" />
          <ellipse cx="59" cy="30" rx="6" ry="18" fill="#fbfbfb" stroke="#d8d8e0" strokeWidth="1.5" />
          <ellipse cx="41" cy="31" rx="3" ry="12" fill="#f7bfd2" />
          <ellipse cx="59" cy="31" rx="3" ry="12" fill="#f7bfd2" />
          <circle cx="50" cy="58" r="19" fill="#fbfbfb" stroke="#d8d8e0" strokeWidth="1.5" />
          <circle cx="43" cy="55" r="2.6" fill="#1e2a4a" />
          <circle cx="57" cy="55" r="2.6" fill="#1e2a4a" />
          <path d="M48 62h4l-2 2.5z" fill="#e77a9b" />
          <circle cx="38" cy="62" r="3" fill="#f9c6da" />
          <circle cx="62" cy="62" r="3" fill="#f9c6da" />
        </g>
      );
    case "cat":
      return (
        <g>
          <path d="M30 46l4-20 14 12zM70 46l-4-20-14 12z" fill="#f0a23a" />
          <path d="M34 42l2-10 7 6zM66 42l-2-10-7 6z" fill="#f8c9d6" />
          <circle cx="50" cy="55" r="21" fill="#f5ad4a" />
          <path d="M40 40c2 4 2 6 1 8M50 36v8M60 40c-2 4-2 6-1 8" stroke="#d9821f" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="42" cy="54" r="3" fill="#2f8f55" />
          <circle cx="58" cy="54" r="3" fill="#2f8f55" />
          <circle cx="42" cy="54" r="1.4" fill="#1e2a4a" />
          <circle cx="58" cy="54" r="1.4" fill="#1e2a4a" />
          <path d="M48 61h4l-2 2z" fill="#c2527a" />
          <path d="M50 63c-2 3-5 3-6 1M50 63c2 3 5 3 6 1" stroke="#1e2a4a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M30 58h10M30 63h10M70 58H60M70 63H60" stroke="#8a5a1c" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "camel":
      return (
        <g>
          <path d="M24 70V56c0-6 4-8 7-8 2-8 8-12 12-4 3-8 9-6 10 2 4 0 6 3 6 8v16h-5V60H29v10z" fill="#d9a15b" />
          <path d="M56 50c6-4 8-12 8-20" stroke="#d9a15b" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="68" cy="28" rx="9" ry="6" fill="#d9a15b" />
          <circle cx="67" cy="26" r="1.6" fill="#1e2a4a" />
          <path d="M30 48c4-4 12-4 16 0" stroke="#e25b84" strokeWidth="3" fill="none" />
          <path d="M72 30h4" stroke="#8a5a1c" strokeWidth="1.5" />
        </g>
      );
    case "horse":
      return (
        <g>
          <path d="M36 78c0-18 4-30 16-34l4-12 4 8 8-6-2 10c6 4 8 10 6 16l-6-2c0 8-4 12-10 12l2 8h-8l-2-8c-6 0-10 2-12 8z" fill="#a0663a" />
          <path d="M52 44c-6 4-8 14-8 24" stroke="#4a2c17" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="46" r="2" fill="#1e2a4a" />
          <circle cx="69" cy="56" r="1.5" fill="#4a2c17" />
        </g>
      );
    case "diya":
      return (
        <g>
          <ellipse cx="50" cy="66" rx="26" ry="6" fill="#c8742a" opacity="0.35" />
          <path d="M22 56h56c-2 12-14 18-28 18S24 68 22 56z" fill="#d9742b" />
          <path d="M22 56h56c0 3-1 5-2 6H24c-1-1-2-3-2-6z" fill="#f0a04b" />
          <path d="M50 24c8 10 10 16 6 24-2 4-10 4-12 0-4-8-2-14 6-24z" fill="#ffb703" />
          <path d="M50 34c4 5 5 9 3 13-1 2-5 2-6 0-2-4-1-8 3-13z" fill="#fff3b0" />
        </g>
      );
    case "kite":
      return (
        <g>
          <path d="M50 16l26 26-26 30-26-30z" fill="#e25b84" />
          <path d="M50 16l26 26H50z" fill="#ffc800" />
          <path d="M50 42l26 0-26 30z" fill="#1cb0f6" />
          <path d="M50 16v56M24 42h52" stroke="#fff" strokeWidth="1.6" />
          <path d="M50 72c-4 6 4 8 0 14" stroke="#6b7280" strokeWidth="1.6" fill="none" />
          <path d="M46 78l4 3 4-3-4-2z" fill="#58cc02" />
        </g>
      );
    case "drum":
      return (
        <g>
          <ellipse cx="50" cy="36" rx="26" ry="9" fill="#f6e3c0" stroke="#8a4b1f" strokeWidth="2" />
          <path d="M24 36v26c0 5 12 9 26 9s26-4 26-9V36" fill="#c0392b" />
          <path d="M24 36v26c0 5 12 9 26 9s26-4 26-9V36" fill="none" stroke="#8a4b1f" strokeWidth="2" />
          <path d="M28 40l44 26M72 40L28 66M36 38l28 32M64 38L36 70" stroke="#f6c453" strokeWidth="1.6" />
          <circle cx="50" cy="36" r="4" fill="#3b2a1a" />
          <path d="M70 18l12 12M78 14l10 12" stroke="#8a5a1c" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "bell":
      return (
        <g>
          <circle cx="50" cy="20" r="4" fill="none" stroke="#b8860b" strokeWidth="2.5" />
          <path d="M50 24c-12 0-18 10-18 24 0 8-4 12-7 15h50c-3-3-7-7-7-15 0-14-6-24-18-24z" fill="#f2c14e" stroke="#b8860b" strokeWidth="2" />
          <path d="M38 36c-2 4-3 8-3 12" stroke="#fff3b0" strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="68" r="5" fill="#b8860b" />
        </g>
      );
    case "flower":
      return (
        <g>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="50" cy="34" rx="9" ry="15" fill="#f58bb5" transform={`rotate(${a} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="9" fill="#ffc800" />
          <path d="M50 66v18" stroke="#2f8f55" strokeWidth="3" strokeLinecap="round" />
          <path d="M50 76c-8-2-12-6-12-6s6 8 12 6z" fill="#58cc02" />
        </g>
      );
    case "rangoli":
      return (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
            <ellipse key={a} cx="50" cy="30" rx="6" ry="14" fill={["#e25b84", "#ff9600", "#58cc02", "#1cb0f6"][i % 4]} transform={`rotate(${a} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="12" fill="#fff" />
          <circle cx="50" cy="50" r="7" fill="#ce82ff" />
          <circle cx="50" cy="50" r="3" fill="#ffc800" />
        </g>
      );
    case "mango":
      return (
        <g>
          <path d="M58 26c16 2 24 16 20 30-4 16-20 26-34 22C30 74 22 60 28 46c4-12 16-22 30-20z" fill="#f7b500" />
          <path d="M62 30c10 4 14 14 12 24" stroke="#f08a24" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M56 26c0-6 2-10 4-12" stroke="#7a4b1d" strokeWidth="3" strokeLinecap="round" />
          <path d="M58 20c6-6 14-4 16-2-4 6-12 6-16 2z" fill="#3f9b4a" />
          <ellipse cx="40" cy="44" rx="4" ry="7" fill="#ffe28a" transform="rotate(25 40 44)" />
        </g>
      );
    case "banana":
      return (
        <g>
          <path d="M24 34c2 26 20 42 48 38 4 0 6-4 4-6-22 2-38-10-42-32-1-4-4-5-7-3z" fill="#f6d743" stroke="#d4ad1c" strokeWidth="1.5" />
          <path d="M30 40c4 16 16 26 34 28" stroke="#fff3a8" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M22 30l6 4" stroke="#7a4b1d" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "pomegranate":
      return (
        <g>
          <circle cx="50" cy="56" r="24" fill="#d6334c" />
          <path d="M42 22h16l-3 8h-10z" fill="#b3263c" />
          <path d="M42 22l4-6 4 6 4-6 4 6" fill="#b3263c" />
          <circle cx="42" cy="50" r="4" fill="#f26d85" opacity="0.7" />
          <path d="M58 30c4-6 12-6 14-4-4 5-10 6-14 4z" fill="#3f9b4a" />
        </g>
      );
    case "rotli":
      return (
        <g>
          <circle cx="50" cy="52" r="28" fill="#f3d7a4" stroke="#d9b377" strokeWidth="2" />
          <circle cx="50" cy="52" r="22" fill="#f8e3bb" />
          {[[40, 44], [58, 42], [46, 60], [62, 58], [36, 58]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill="#c9954f" opacity="0.7" />
          ))}
        </g>
      );
    case "ladoo":
      return (
        <g>
          <ellipse cx="50" cy="76" rx="26" ry="5" fill="#c9a24a" opacity="0.35" />
          <circle cx="50" cy="52" r="24" fill="#f2b632" />
          {[[40, 44], [52, 38], [60, 48], [44, 56], [56, 60], [38, 62], [64, 58], [50, 50]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#d9911a" />
          ))}
          <path d="M46 34l6-2 2 4-6 2z" fill="#f7f3d0" />
        </g>
      );
    case "mangotree":
      return (
        <g>
          <path d="M46 60h8v24h-8z" fill="#8a5a2b" />
          <circle cx="50" cy="42" r="24" fill="#3f9b4a" />
          <circle cx="34" cy="48" r="14" fill="#4caf50" />
          <circle cx="66" cy="48" r="14" fill="#4caf50" />
          {[[40, 40], [58, 36], [50, 52], [66, 52]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3.5" ry="5" fill="#f7b500" />
          ))}
        </g>
      );
    case "star":
      return (
        <g>
          <path d="M50 16l9.5 21 22.5 2.5-17 15.5 5 22.5L50 66l-20 11.5 5-22.5-17-15.5 22.5-2.5z" fill="#ffc800" stroke="#e0a800" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="44" cy="44" r="2.2" fill="#1e2a4a" />
          <circle cx="56" cy="44" r="2.2" fill="#1e2a4a" />
          <path d="M45 51c3 3 7 3 10 0" stroke="#1e2a4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case "moon":
      return (
        <g>
          <path d="M60 18a32 32 0 1 0 18 56A26 26 0 0 1 60 18z" fill="#f7e08a" stroke="#d9bd55" strokeWidth="2" />
          <circle cx="46" cy="46" r="2.2" fill="#1e2a4a" />
          <path d="M42 56c3 3 7 3 9 0" stroke="#1e2a4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="52" r="3" fill="#f3b6c4" opacity="0.8" />
          <path d="M78 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" />
        </g>
      );
    case "house":
      return (
        <g>
          <path d="M20 50L50 24l30 26z" fill="#d9534f" />
          <rect x="28" y="50" width="44" height="30" fill="#fff1d6" stroke="#d9b377" strokeWidth="2" />
          <rect x="44" y="60" width="12" height="20" rx="2" fill="#8a5a2b" />
          <rect x="32" y="56" width="8" height="8" fill="#9fdcff" stroke="#6b7280" strokeWidth="1" />
          <rect x="60" y="56" width="8" height="8" fill="#9fdcff" stroke="#6b7280" strokeWidth="1" />
        </g>
      );
    case "umbrella":
      return (
        <g>
          <path d="M18 52a32 32 0 0 1 64 0c-5-5-11-5-16 0-5-5-11-5-16 0-5-5-11-5-16 0-5-5-11-5-16 0z" fill="#1cb0f6" />
          <path d="M34 52a32 32 0 0 1 16-30 32 32 0 0 1 16 30c-5-5-11-5-16 0-5-5-11-5-16 0z" fill="#ff6b9d" />
          <path d="M50 52v24c0 6-8 6-8 0" stroke="#6b4a2b" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="19" r="2.5" fill="#6b4a2b" />
        </g>
      );
    case "book":
      return (
        <g>
          <path d="M18 30c10-4 22-4 32 2 10-6 22-6 32-2v44c-10-4-22-4-32 2-10-6-22-6-32-2z" fill="#3aa76d" />
          <path d="M22 34c9-3 19-3 26 2v36c-7-4-17-4-26-2zM78 34c-9-3-19-3-26 2v36c7-4 17-4 26-2z" fill="#fffdf5" />
          <path d="M28 44h14M28 51h14M28 58h10M58 44h14M58 51h14M62 58h10" stroke="#c9d3cc" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "train":
      return (
        <g>
          <rect x="20" y="34" width="40" height="34" rx="6" fill="#e2553d" />
          <rect x="60" y="44" width="20" height="24" rx="3" fill="#2f6fb5" />
          <rect x="27" y="40" width="14" height="12" rx="2" fill="#cdeeff" />
          <rect x="64" y="48" width="12" height="9" rx="2" fill="#cdeeff" />
          <rect x="46" y="24" width="8" height="10" fill="#555" />
          <circle cx="32" cy="72" r="6" fill="#333" />
          <circle cx="52" cy="72" r="6" fill="#333" />
          <circle cx="70" cy="72" r="5" fill="#333" />
          <circle cx="32" cy="72" r="2" fill="#ccc" />
          <circle cx="52" cy="72" r="2" fill="#ccc" />
        </g>
      );
  }
}

export function StickerPicture({
  sticker,
  locked = false,
  className,
}: {
  sticker: Sticker;
  locked?: boolean;
  className?: string;
}) {
  const gid = `stk-${sticker.id}`;
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={locked ? "Mystery sticker" : `${sticker.en} sticker`}>
      <defs>
        <radialGradient id={gid} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={sticker.colors[0]} />
          <stop offset="100%" stopColor={sticker.colors[1]} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="#ffffff" />
      <circle cx="50" cy="50" r="43" fill={locked ? "#e5e7eb" : `url(#${gid})`} stroke={locked ? "#cbd5e1" : "#ffffff"} strokeWidth="2" strokeDasharray={locked ? "5 4" : undefined} />
      {locked ? (
        <g opacity="0.55" style={{ filter: "brightness(0)" }}>
          <Art art={sticker.art} />
        </g>
      ) : (
        <Art art={sticker.art} />
      )}
      {locked ? (
        <g>
          <circle cx="74" cy="76" r="12" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="74" y="81" textAnchor="middle" fontSize="15" fontWeight="800" fill="#94a3b8">
            ?
          </text>
        </g>
      ) : null}
    </svg>
  );
}
