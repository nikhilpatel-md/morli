type HatId = "marigold" | "kite" | "diya" | string;
import { cn } from "@/lib/cn";

const FEATHER_PALETTES: Record<string, [string, string, string, string, string]> = {
  "feather-royal": ["#147aaf", "#0f8f86", "#147aaf", "#2f8f55", "#ef8b1f"],
  "feather-sunrise": ["#f59e0b", "#fbbf24", "#ea580c", "#f59e0b", "#fde047"],
  "feather-lotus": ["#ec4899", "#f472b6", "#db2777", "#a855f7", "#fbcfe8"],
  "feather-festive": ["#7c3aed", "#9333ea", "#6d28d9", "#f59e0b", "#fbbf24"],
};

export function Mascot({
  mood = "idle",
  hat = null,
  featherStyle = "feather-royal",
  className,
}: {
  mood?: "idle" | "cheer" | "think" | "celebrate";
  hat?: HatId | null;
  featherStyle?: string;
  className?: string;
}) {
  const fp = FEATHER_PALETTES[featherStyle] ?? FEATHER_PALETTES["feather-royal"];
  const spread = mood === "celebrate" ? 1.08 : 1;
  const happy = mood === "cheer" || mood === "celebrate";
  const look = mood === "think" ? -3 : 0;
  return (
    <svg viewBox="0 0 200 170" className={cn("bob overflow-visible", className)} aria-hidden>
      <g transform={`translate(100 108) scale(${spread}) translate(-100 -108)`}>
        <ellipse cx="62" cy="78" rx="16" ry="38" fill="#1aa6b8" transform="rotate(-28 62 78)" />
        <ellipse cx="78" cy="62" rx="16" ry="42" fill="#0f8f86" transform="rotate(-12 78 62)" />
        <ellipse cx="98" cy="54" rx="16" ry="46" fill="#147aaf" />
        <ellipse cx="118" cy="62" rx="16" ry="42" fill="#2f8f55" transform="rotate(12 118 62)" />
        <ellipse cx="134" cy="78" rx="16" ry="36" fill="#ef8b1f" transform="rotate(26 134 78)" />
        {[
          [78, 58],
          [98, 48],
          [118, 58],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="6" fill="#fff6e8" />
            <circle cx={x} cy={y} r="3" fill="#1e2a4a" />
          </g>
        ))}
      </g>
      <ellipse cx="108" cy="118" rx="40" ry="32" fill="#0f8f86" />
      <ellipse cx="112" cy="124" rx="22" ry="18" fill="#fff6e8" />
      <path d="M124 96c10-16 18-22 22-18" stroke="#0b6e68" strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="146" cy="72" r="22" fill="#128f86" />
      <circle cx="140" cy="78" r="6" fill="#ffd0dc" opacity="0.8" />
      {happy ? (
        <path d="M138 70c3 5 10 5 13 0" stroke="#1e2a4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <circle cx={144 + look} cy="68" r="4.2" fill="white" />
          <circle cx={145 + look} cy="68" r="2.1" fill="#1e2a4a" />
        </g>
      )}
      <path d="M164 74l14 4-14 6z" fill="#f2c14e" />
      <path d="M140 54c2-12 8-14 8-14M148 52c4-12 12-10 12-10M156 56c6-10 14-6 14-6" stroke="#ef8b1f" strokeWidth="3" strokeLinecap="round" />
      {hat === "marigold" ? <circle cx="150" cy="42" r="10" fill="#f2c14e" stroke="#d86e0a" strokeWidth="3" /> : null}
      {hat === "kite" ? <path d="M168 40l10 12-10 12-10-12z" fill="#e25b84" stroke="#1e2a4a" strokeWidth="2" /> : null}
      {hat === "diya" ? (
        <g>
          <path d="M136 40h22c-2 8-8 12-11 12s-9-4-11-12z" fill="#ef8b1f" />
          <path d="M147 34c2 4 0 8 0 8s-2-4 0-8z" fill="#f2c14e" />
        </g>
      ) : null}
    </svg>
  );
}
