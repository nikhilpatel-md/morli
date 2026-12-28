import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  ALL_TRACING_ITEMS,
  TRACE_CONSONANTS,
  TRACE_MATRAS,
  TRACE_MATRAS_BY_CONSONANT,
  TRACE_NUMBERS,
  TRACE_VOWELS,
  TRACE_WORDS,
  hasMultiStepMatraTracing,
  tracingStepSpeakGu,
} from "./tracing-practice";
import { getLetterStrokes, hasLetterStrokes } from "@/lib/gujarati-strokes";
import { clipPlan } from "@/lib/clip-plan";

const manifestPath = path.resolve(process.cwd(), "public/voice/gu/manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { clips: string[] };
const knownClips = new Set(manifest.clips);

describe("v7.2 Tracing Practice coverage", () => {
  it("has complete category counts", () => {
    expect(TRACE_VOWELS.length).toBe(13);
    expect(TRACE_CONSONANTS.length).toBe(34);
    expect(Object.keys(TRACE_MATRAS_BY_CONSONANT).length).toBe(34);
    for (const [base, list] of Object.entries(TRACE_MATRAS_BY_CONSONANT)) {
      expect(list.length, "13 marks for " + base).toBe(13);
    }
    expect(TRACE_MATRAS.length).toBe(442);
    expect(TRACE_NUMBERS.length).toBe(21); // ૦-૯ + ૧૦-૨૦
    expect(TRACE_WORDS.length).toBeGreaterThanOrEqual(50);
  });

  it("every item in every category has authentic stroke data for every tracing step", () => {
    const missing: string[] = [];
    for (const item of ALL_TRACING_ITEMS) {
      expect(item.steps.length, item.id).toBeGreaterThan(0);
      for (const step of item.steps) {
        if (!hasLetterStrokes(step)) {
          missing.push(item.id + ":" + step);
        } else {
          const spec = getLetterStrokes(step);
          expect(spec.strokes.length, item.id + ":" + step).toBeGreaterThan(0);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("every vowel-mark form uses multi-step matra tracing (no skipped marks like કા)", () => {
    const broken = TRACE_MATRAS.filter((m) => !hasMultiStepMatraTracing(m.display)).map((m) => m.display);
    expect(broken).toEqual([]);
  });

  it("every item and every step in every category has a Chirp 3 HD audio clip", () => {
    const missingAudio: string[] = [];
    for (const item of ALL_TRACING_ITEMS) {
      if (!clipPlan(item.speakGu, knownClips)) {
        missingAudio.push(item.id + " (" + item.speakGu + ")");
      }
      for (const step of item.steps) {
        const s = tracingStepSpeakGu(step);
        if (!clipPlan(s, knownClips)) {
          missingAudio.push(item.id + " step " + step + " (" + s + ")");
        }
      }
    }
    expect(missingAudio).toEqual([]);
  });
});
