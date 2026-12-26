import { LEVELS } from "@/content/morli";
import { localDateKey } from "@/content/missions";
import type { KidProgress } from "@/content/types";
import { STICKER_BY_ID } from "@/content/stickers";

/**
 * Morli v6.6: printable certificates.
 * Earned by learning only: finishing every lesson in a unit, sticker album milestones (7, 14, 24),
 * and streak milestones (3, 7, 14, 30 days). Nothing is bought, random, or tied to sharing.
 * Earned certificates are stored in progress.certificates (id -> local YYYY-MM-DD earned) and never taken away.
 */

export type CertificateKind = "unit" | "stickers" | "streak";

export type CertificateDef = {
  id: string;
  kind: CertificateKind;
  /** Short label for the list */
  label: string;
  /** "for ..." line on the certificate, English */
  titleEn: string;
  /** "for ..." line on the certificate, Gujarati */
  titleGu: string;
  icon: string;
  color: string;
};

const UNIT_GU = [
  "પહેલા સ્વરો શીખવા બદલ",
  "પહેલા વ્યંજનો શીખવા બદલ",
  "રોજિંદા વ્યંજનો શીખવા બદલ",
  "વધુ વ્યંજનો અને શબ્દો શીખવા બદલ",
  "સ્વરચિહ્નો અને માત્રા શીખવા બદલ",
  "રોજિંદા વાક્યો અને કુટુંબના શબ્દો શીખવા બદલ",
];

const UNIT_COLORS = ["#ff9600", "#58cc02", "#1cb0f6", "#ce82ff", "#ff4b8b", "#00a6a6"];

export const STICKER_MILESTONES = [7, 14, 24] as const;
export const STREAK_MILESTONES = [3, 7, 14, 30] as const;

const GU_DIGITS = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"];
export function toGujaratiDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => GU_DIGITS[Number(d)]);
}

export const CERTIFICATES: CertificateDef[] = [
  ...LEVELS.map((level, i) => ({
    id: `unit-${i + 1}`,
    kind: "unit" as const,
    label: `Unit ${i + 1}: ${level.title}`,
    titleEn: `for finishing Unit ${i + 1}: ${level.title}`,
    titleGu: UNIT_GU[i] ?? `એકમ ${toGujaratiDigits(i + 1)} પૂરું કરવા બદલ`,
    icon: "🏅",
    color: UNIT_COLORS[i % UNIT_COLORS.length],
  })),
  ...STICKER_MILESTONES.map((n) => ({
    id: `stickers-${n}`,
    kind: "stickers" as const,
    label: n === 24 ? "Sticker Album Complete: 24 stickers" : `Sticker Collector: ${n} stickers`,
    titleEn: n === 24 ? "for filling the whole sticker album with 24 stickers" : `for collecting ${n} stickers by learning`,
    titleGu: n === 24 ? "આખું સ્ટીકર આલ્બમ ભરવા બદલ" : `${toGujaratiDigits(n)} સ્ટીકર ભેગાં કરવા બદલ`,
    icon: n === 24 ? "🏆" : "📒",
    color: "#d9a400",
  })),
  ...STREAK_MILESTONES.map((n) => ({
    id: `streak-${n}`,
    kind: "streak" as const,
    label: `${n}-Day Learning Streak`,
    titleEn: `for learning Gujarati ${n} days in a row`,
    titleGu: `સતત ${toGujaratiDigits(n)} દિવસ ગુજરાતી શીખવા બદલ`,
    icon: "🔥",
    color: "#ff6b35",
  })),
];

export const CERTIFICATE_BY_ID: Record<string, CertificateDef> = Object.fromEntries(CERTIFICATES.map((c) => [c.id, c]));

/** Spoken when a new certificate is celebrated (Chirp 3 HD clip). */
export const CERTIFICATE_LINE = "અભિનંદન! તમને નવું પ્રમાણપત્ર મળ્યું!";

export function certificateSpokenLines(): string[] {
  return [CERTIFICATE_LINE];
}

export function isUnitFinished(progress: KidProgress, levelId: number): boolean {
  const level = LEVELS.find((l) => l.id === levelId);
  if (!level || level.lessons.length === 0) return false;
  return level.lessons.every((l) => (progress.completedLessons?.[l.id] ?? 0) > 0);
}

/** Certificate ids the child qualifies for right now, from their learning progress. */
export function eligibleCertificateIds(progress: KidProgress): string[] {
  const out: string[] = [];
  LEVELS.forEach((level, i) => {
    if (isUnitFinished(progress, level.id)) out.push(`unit-${i + 1}`);
  });
  const stickers = (progress.stickers ?? []).filter((id) => Boolean(STICKER_BY_ID[id])).length;
  for (const n of STICKER_MILESTONES) if (stickers >= n) out.push(`stickers-${n}`);
  const best = Math.max(progress.streakDays ?? 0, progress.bestStreakDays ?? 0);
  for (const n of STREAK_MILESTONES) if (best >= n) out.push(`streak-${n}`);
  return out;
}

export type EarnedCertificate = { def: CertificateDef; earnedOn: string };

/** Earned certificates in catalog order. */
export function getEarnedCertificates(progress: KidProgress): EarnedCertificate[] {
  const earned = progress.certificates ?? {};
  return CERTIFICATES.filter((c) => typeof earned[c.id] === "string").map((c) => ({ def: c, earnedOn: earned[c.id] }));
}

/**
 * Records newly earned certificates and keeps the best streak.
 * seen = true marks them as already celebrated (used for retroactive awards on old profiles).
 * Returns the same object when nothing changed.
 */
export function awardCertificates(progress: KidProgress, opts: { seen: boolean; now?: number }): KidProgress {
  const now = opts.now ?? Date.now();
  const today = localDateKey(now);
  const existing = progress.certificates ?? {};
  const fresh = eligibleCertificateIds(progress).filter((id) => !(id in existing));
  const best = Math.max(progress.streakDays ?? 0, progress.bestStreakDays ?? 0);
  const seenList = progress.certificatesSeen ?? [];
  const bestChanged = progress.bestStreakDays !== best;
  if (fresh.length === 0 && !bestChanged && progress.certificates && progress.certificatesSeen) return progress;
  const certificates = { ...existing };
  for (const id of fresh) certificates[id] = today;
  const certificatesSeen = opts.seen ? Array.from(new Set([...seenList, ...fresh])) : seenList;
  return { ...progress, certificates, certificatesSeen, bestStreakDays: best };
}

/** Certificates earned but not yet celebrated, in catalog order. */
export function getUnseenCertificates(progress: KidProgress): CertificateDef[] {
  const earned = progress.certificates ?? {};
  const seen = new Set(progress.certificatesSeen ?? []);
  return CERTIFICATES.filter((c) => typeof earned[c.id] === "string" && !seen.has(c.id));
}

export function markCertificatesSeen(progress: KidProgress, ids: string[]): KidProgress {
  return { ...progress, certificatesSeen: Array.from(new Set([...(progress.certificatesSeen ?? []), ...ids])) };
}

/** Cleans saved certificate data from storage or cloud sync. */
export function cleanCertificates(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  for (const [id, day] of Object.entries(raw as Record<string, unknown>)) {
    if (CERTIFICATE_BY_ID[id] && typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)) out[id] = day;
  }
  return out;
}

export function cleanSeen(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return Array.from(new Set(raw.filter((id): id is string => typeof id === "string" && Boolean(CERTIFICATE_BY_ID[id]))));
}

/** Merges certificate records from two devices: keeps every earned certificate, earliest date wins. */
export function mergeCertificates(
  a: Record<string, string> | undefined,
  b: Record<string, string> | undefined
): Record<string, string> | undefined {
  if (!a && !b) return undefined;
  const out: Record<string, string> = { ...(a ?? {}) };
  for (const [id, day] of Object.entries(b ?? {})) {
    if (!out[id] || day < out[id]) out[id] = day;
  }
  return out;
}

export function formatCertificateDate(day: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return day;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}
