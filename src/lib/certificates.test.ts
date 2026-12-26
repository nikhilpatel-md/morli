import { describe, expect, it } from "vitest";
import { LEVELS } from "@/content/morli";
import { STICKERS } from "@/content/stickers";
import type { KidProgress } from "@/content/types";
import {
  CERTIFICATES,
  awardCertificates,
  eligibleCertificateIds,
  getEarnedCertificates,
  getUnseenCertificates,
  markCertificatesSeen,
  toGujaratiDigits,
} from "@/lib/certificates";
import { emptyKidProgress, hydrateChildProfile, mergeKidProgress } from "@/lib/progress";
import { SHARE_TEXT, SHARE_URL } from "@/components/ShareMorli";

function unitDone(levelIndex: number): Record<string, number> {
  return Object.fromEntries(LEVELS[levelIndex].lessons.map((l) => [l.id, 1]));
}

describe("v6.6 certificates", () => {
  it("has unit, sticker and streak certificates", () => {
    expect(CERTIFICATES.filter((c) => c.kind === "unit")).toHaveLength(LEVELS.length);
    expect(CERTIFICATES.filter((c) => c.kind === "stickers").map((c) => c.id)).toEqual(["stickers-7", "stickers-14", "stickers-24"]);
    expect(CERTIFICATES.filter((c) => c.kind === "streak").map((c) => c.id)).toEqual(["streak-3", "streak-7", "streak-14", "streak-30"]);
  });

  it("awards a unit certificate only when every lesson in the unit is done", () => {
    const partial = { ...emptyKidProgress(), completedLessons: { [LEVELS[0].lessons[0].id]: 1 } };
    expect(eligibleCertificateIds(partial)).toEqual([]);
    const done = { ...emptyKidProgress(), completedLessons: unitDone(0) };
    expect(eligibleCertificateIds(done)).toEqual(["unit-1"]);
    expect(CERTIFICATES.find((c) => c.id === "unit-1")?.label).toBe("Unit 1: " + LEVELS[0].title);
  });

  it("awards sticker milestones at 7, 14 and 24", () => {
    const ids = STICKERS.map((s) => s.id);
    expect(eligibleCertificateIds({ ...emptyKidProgress(), stickers: ids.slice(0, 6) })).toEqual([]);
    expect(eligibleCertificateIds({ ...emptyKidProgress(), stickers: ids.slice(0, 7) })).toEqual(["stickers-7"]);
    expect(eligibleCertificateIds({ ...emptyKidProgress(), stickers: ids.slice(0, 14) })).toEqual(["stickers-7", "stickers-14"]);
    expect(eligibleCertificateIds({ ...emptyKidProgress(), stickers: ids })).toEqual(["stickers-7", "stickers-14", "stickers-24"]);
  });

  it("keeps streak certificates after the streak restarts", () => {
    const seven = awardCertificates({ ...emptyKidProgress(), streakDays: 7 }, { seen: false });
    expect(Object.keys(seven.certificates ?? {}).sort()).toEqual(["streak-3", "streak-7"]);
    const restarted = awardCertificates({ ...seven, streakDays: 1 }, { seen: false });
    expect(Object.keys(restarted.certificates ?? {}).sort()).toEqual(["streak-3", "streak-7"]);
  });

  it("new certificates are unseen until celebrated, and retroactive ones are already seen", () => {
    const fresh = awardCertificates({ ...emptyKidProgress(), completedLessons: unitDone(1) }, { seen: false, now: Date.UTC(2026, 11, 25, 17) });
    expect(getUnseenCertificates(fresh).map((c) => c.id)).toEqual(["unit-2"]);
    const seen = markCertificatesSeen(fresh, ["unit-2"]);
    expect(getUnseenCertificates(seen)).toEqual([]);
    expect(getEarnedCertificates(seen)).toHaveLength(1);
    const retro = awardCertificates({ ...emptyKidProgress(), completedLessons: unitDone(1) }, { seen: true });
    expect(getUnseenCertificates(retro)).toEqual([]);
  });

  it("old profiles saved before v6.6 get certificates for finished units and streaks, silently", () => {
    const old = {
      id: "kid-old",
      name: "Test",
      age: 6,
      progress: { completedLessons: { ...unitDone(0), ...unitDone(2) }, stars: 40, xp: 500, streakDays: 8 } as unknown as KidProgress,
    };
    const child = hydrateChildProfile(old);
    expect(child).not.toBeNull();
    const ids = Object.keys(child!.progress.certificates ?? {}).sort();
    expect(ids).toEqual(["streak-3", "streak-7", "unit-1", "unit-3"]);
    expect(getUnseenCertificates(child!.progress)).toEqual([]);
    expect(child!.progress.stars).toBe(40);
    expect(child!.progress.xp).toBe(500);
  });

  it("saved v6.6 certificates survive reload and sync merge", () => {
    const saved = hydrateChildProfile({
      id: "k",
      name: "Test",
      progress: { ...emptyKidProgress(), certificates: { "unit-1": "2026-12-20", bogus: "2026-12-20" }, certificatesSeen: [] } as unknown as KidProgress,
    });
    expect(saved!.progress.certificates).toEqual({ "unit-1": "2026-12-20" });
    expect(getUnseenCertificates(saved!.progress).map((c) => c.id)).toEqual(["unit-1"]);
    const merged = mergeKidProgress(saved!.progress, { ...emptyKidProgress(), certificates: { "streak-3": "2026-12-22" } });
    expect(merged.certificates).toEqual({ "unit-1": "2026-12-20", "streak-3": "2026-12-22" });
  });

  it("uses Gujarati digits", () => {
    expect(toGujaratiDigits(14)).toBe("૧૪");
  });
});

describe("v6.6 share message", () => {
  it("is warm, points to morliapp.com, has Gujarati, and has no referral code", () => {
    expect(SHARE_URL).toBe("https://morliapp.com");
    expect(SHARE_TEXT).toContain("We're learning Gujarati with Morli, a free fun app for kids: https://morliapp.com");
    expect(SHARE_TEXT).toMatch(/[\u0A80-\u0AFF]/);
    expect(SHARE_TEXT).not.toMatch(/ref=|referral|code=/i);
  });
});
