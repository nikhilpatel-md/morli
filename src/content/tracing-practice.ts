import { hasLetterStrokes, getMatraTraceGroups } from "@/lib/gujarati-strokes";
import { WORD_BANK } from "./word-bank";

export type TracingCategoryId = "vowels" | "consonants" | "matras" | "numbers" | "words";

export type TracingItem = {
  id: string;
  category: TracingCategoryId;
  /** Displayed on tile and header (letter, vowel-mark form, number, or word) */
  display: string;
  /** Authentic Gujarati string spoken by Chirp 3 HD when tapped or finished */
  speakGu: string;
  /** Simple phonetic hint / number digit */
  latin: string;
  /** Short English meaning or label (optional, minimal) */
  hintEn?: string;
  /** Individual glyphs to trace in sequence (1 for letters/matras/single digits; 2+ for 10-20 & words) */
  steps: string[];
  /** Unit levelId where this item is taught (0-5); >= 99 means bonus/untaught until later */
  levelId: number;
  /** Optional base consonant (for matra grid) */
  baseConsonant?: string;
  /** Optional vowel-mark sign (for matra grid) */
  matraSign?: string;
};

export type TracingCategoryMeta = {
  id: TracingCategoryId;
  label: string;
  badgeGu: string;
  subtitle: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
};

export const TRACING_CATEGORIES: TracingCategoryMeta[] = [
  {
    id: "vowels",
    label: "Vowels",
    badgeGu: "અ",
    subtitle: "All 13 Gujarati vowels",
    accentBg: "bg-[#e8f8dc]",
    accentBorder: "border-[#a5ed6e]",
    accentText: "text-[#3f8f00]",
  },
  {
    id: "consonants",
    label: "Consonants",
    badgeGu: "ક",
    subtitle: "All 34 letters incl. ક્ષ, જ્ઞ",
    accentBg: "bg-[#e6f6ff]",
    accentBorder: "border-[#84d8ff]",
    accentText: "text-[#1488c4]",
  },
  {
    id: "matras",
    label: "Vowel Marks",
    badgeGu: "કા",
    subtitle: "Pick a letter, trace all 13 marks",
    accentBg: "bg-[#f3e8ff]",
    accentBorder: "border-[#d8b4fe]",
    accentText: "text-[#7c3aed]",
  },
  {
    id: "numbers",
    label: "Numbers",
    badgeGu: "૧૨૩",
    subtitle: "૦ to ૯ plus ૧૦ to ૨૦",
    accentBg: "bg-[#fff4d6]",
    accentBorder: "border-[#ffd266]",
    accentText: "text-[#c46a00]",
  },
  {
    id: "words",
    label: "Words",
    badgeGu: "કેરી",
    subtitle: "Trace short words letter by letter",
    accentBg: "bg-[#ffe8f1]",
    accentBorder: "border-[#f9a8d4]",
    accentText: "text-[#be185d]",
  },
];

// 1. All 13 standard Gujarati vowels
export const TRACE_VOWELS: TracingItem[] = [
  { id: "v-અ", category: "vowels", display: "અ", speakGu: "અ અક્ષર", latin: "a", steps: ["અ"], levelId: 0 },
  { id: "v-આ", category: "vowels", display: "આ", speakGu: "આ અક્ષર", latin: "aa", steps: ["આ"], levelId: 0 },
  { id: "v-ઇ", category: "vowels", display: "ઇ", speakGu: "ઇ અક્ષર", latin: "i", steps: ["ઇ"], levelId: 0 },
  { id: "v-ઈ", category: "vowels", display: "ઈ", speakGu: "ઈ અક્ષર", latin: "ee", steps: ["ઈ"], levelId: 0 },
  { id: "v-ઉ", category: "vowels", display: "ઉ", speakGu: "ઉ અક્ષર", latin: "u", steps: ["ઉ"], levelId: 0 },
  { id: "v-ઊ", category: "vowels", display: "ઊ", speakGu: "ઊ અક્ષર", latin: "oo", steps: ["ઊ"], levelId: 0 },
  { id: "v-ઋ", category: "vowels", display: "ઋ", speakGu: "ઋ", latin: "ru", steps: ["ઋ"], levelId: 5 },
  { id: "v-એ", category: "vowels", display: "એ", speakGu: "એ અક્ષર", latin: "e", steps: ["એ"], levelId: 0 },
  { id: "v-ઐ", category: "vowels", display: "ઐ", speakGu: "ઐ અક્ષર", latin: "ai", steps: ["ઐ"], levelId: 0 },
  { id: "v-ઓ", category: "vowels", display: "ઓ", speakGu: "ઓ અક્ષર", latin: "o", steps: ["ઓ"], levelId: 0 },
  { id: "v-ઔ", category: "vowels", display: "ઔ", speakGu: "ઔ અક્ષર", latin: "au", steps: ["ઔ"], levelId: 0 },
  { id: "v-અં", category: "vowels", display: "અં", speakGu: "અં", latin: "am", steps: ["અં"], levelId: 4 },
  { id: "v-અઃ", category: "vowels", display: "અઃ", speakGu: "અઃ", latin: "aha", steps: ["અઃ"], levelId: 5 },
];

// 2. All 34 Gujarati consonants (including ળ, ક્ષ, જ્ઞ)
const CONSONANT_SPECS: [string, string, number][] = [
  ["ક", "ka", 1], ["ખ", "kha", 1], ["ગ", "ga", 1], ["ઘ", "gha", 1],
  ["ચ", "cha", 1], ["છ", "chha", 1], ["જ", "ja", 1], ["ઝ", "jha", 1],
  ["ટ", "ta", 2], ["ઠ", "tha", 2], ["ડ", "da", 2], ["ઢ", "dha", 2], ["ણ", "na", 5],
  ["ત", "ta", 2], ["થ", "tha", 2], ["દ", "da", 2], ["ધ", "dha", 2], ["ન", "na", 2],
  ["પ", "pa", 3], ["ફ", "pha", 3], ["બ", "ba", 3], ["ભ", "bha", 3], ["મ", "ma", 3],
  ["ય", "ya", 3], ["ર", "ra", 3], ["લ", "la", 3], ["વ", "va", 3],
  ["શ", "sha", 3], ["ષ", "sha", 5], ["સ", "sa", 3], ["હ", "ha", 3],
  ["ળ", "la", 3], ["ક્ષ", "ksha", 5], ["જ્ઞ", "gya", 5],
];

export const TRACE_CONSONANTS: TracingItem[] = CONSONANT_SPECS.map(([gu, latin, levelId]) => ({
  id: "c-" + gu,
  category: "consonants",
  display: gu,
  speakGu: gu + " અક્ષર",
  latin,
  steps: [gu],
  levelId,
}));

// 3. Vowel-Mark Forms Grid (all 34 consonants × all 13 marks = 442 forms)
export const TRACE_MATRA_SIGNS: { sign: string; latinSuffix: string; label: string; isHalant?: boolean }[] = [
  { sign: "ા", latinSuffix: "aa", label: "ા (aa)" },
  { sign: "િ", latinSuffix: "i", label: "િ (i)" },
  { sign: "ી", latinSuffix: "ee", label: "ી (ee)" },
  { sign: "ુ", latinSuffix: "u", label: "ુ (u)" },
  { sign: "ૂ", latinSuffix: "oo", label: "ૂ (oo)" },
  { sign: "ે", latinSuffix: "e", label: "ે (e)" },
  { sign: "ૈ", latinSuffix: "ai", label: "ૈ (ai)" },
  { sign: "ો", latinSuffix: "o", label: "ો (o)" },
  { sign: "ૌ", latinSuffix: "au", label: "ૌ (au)" },
  { sign: "ં", latinSuffix: "am", label: "ં (am)" },
  { sign: "ૃ", latinSuffix: "ru", label: "ૃ (ru)" },
  { sign: "ઃ", latinSuffix: "aha", label: "ઃ (aha)" },
  { sign: "્", latinSuffix: "", label: "્ (half)", isHalant: true },
];

export const TRACE_MATRA_CONSONANTS = CONSONANT_SPECS.map(([gu, latin, levelId]) => ({
  gu,
  latin,
  levelId,
}));

export const TRACE_MATRAS_BY_CONSONANT: Record<string, TracingItem[]> = Object.fromEntries(
  CONSONANT_SPECS.map(([base, baseLatin, baseLevel]) => {
    const stem = baseLatin.endsWith("a") ? baseLatin.slice(0, -1) : baseLatin;
    const list: TracingItem[] = TRACE_MATRA_SIGNS.map((m) => {
      const form = (base + m.sign).normalize("NFC");
      return {
        id: "m-" + form,
        category: "matras",
        display: form,
        // Halant (્) is silent alone in TTS; speak the base consonant clip instead
        speakGu: m.isHalant ? base + " અક્ષર" : form,
        latin: m.isHalant ? stem + " (half)" : stem + m.latinSuffix,
        steps: [form],
        levelId: Math.max(4, baseLevel),
        baseConsonant: base,
        matraSign: m.sign,
      };
    });
    return [base, list];
  })
);

export const TRACE_MATRAS: TracingItem[] = Object.values(TRACE_MATRAS_BY_CONSONANT).flat();

// 4. Gujarati Numbers: ૦ to ૯ (single digits) + ૧૦ to ૨૦ (two digits traced in sequence)
const NUMBER_SPECS: [string, string, string, string, string[]][] = [
  ["૦", "શૂન્ય", "shoonya", "0", ["૦"]],
  ["૧", "એક", "ek", "1", ["૧"]],
  ["૨", "બે", "be", "2", ["૨"]],
  ["૩", "ત્રણ", "tran", "3", ["૩"]],
  ["૪", "ચાર", "chaar", "4", ["૪"]],
  ["૫", "પાંચ", "paanch", "5", ["૫"]],
  ["૬", "છ", "chha", "6", ["૬"]],
  ["૭", "સાત", "saat", "7", ["૭"]],
  ["૮", "આઠ", "aath", "8", ["૮"]],
  ["૯", "નવ", "nav", "9", ["૯"]],
  ["૧૦", "દસ", "das", "10", ["૧", "૦"]],
  ["૧૧", "અગિયાર", "agiyaar", "11", ["૧", "૧"]],
  ["૧૨", "બાર", "baar", "12", ["૧", "૨"]],
  ["૧૩", "તેર", "ter", "13", ["૧", "૩"]],
  ["૧૪", "ચૌદ", "chaud", "14", ["૧", "૪"]],
  ["૧૫", "પંદર", "pandar", "15", ["૧", "૫"]],
  ["૧૬", "સોળ", "sol", "16", ["૧", "૬"]],
  ["૧૭", "સત્તર", "sattar", "17", ["૧", "૭"]],
  ["૧૮", "અઢાર", "adhaar", "18", ["૧", "૮"]],
  ["૧૯", "ઓગણીસ", "oganees", "19", ["૧", "૯"]],
  ["૨૦", "વીસ", "vees", "20", ["૨", "૦"]],
];

export const TRACE_NUMBERS: TracingItem[] = NUMBER_SPECS.map(([display, speakGu, latin, hintEn, steps]) => ({
  id: "n-" + display,
  category: "numbers",
  display,
  speakGu,
  latin,
  hintEn,
  steps,
  // Numbers ૦-૯ are approachable from Unit 1; ૧૦-૨૦ marked new until Unit 3
  levelId: steps.length === 1 ? 0 : 2,
}));

// 5. Words: short (2-3 akshar) taught words from WORD_BANK whose every akshar has authentic stroke data
const MATRA_RE = /^[ઁ-ઃ઼ા-્]/;

/** Splits a Gujarati word into traceable akshar/grapheme clusters (preserving ક્ષ and જ્ઞ). */
export function splitGujaratiAkshars(word: string): string[] {
  const s = word.normalize("NFC");
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    // Check special ligatures ક્ષ (ક + ્ + ષ) and જ્ઞ (જ + ્ + ઞ)
    let cluster = "";
    if (s.startsWith("ક્ષ", i)) {
      cluster = "ક્ષ";
      i += 3;
    } else if (s.startsWith("જ્ઞ", i)) {
      cluster = "જ્ઞ";
      i += 3;
    } else {
      cluster = s[i];
      i += 1;
    }
    // Attach trailing vowel signs / anusvara / visarga / halant (when not forming an unsupported conjunct)
    while (i < s.length && MATRA_RE.test(s[i])) {
      cluster += s[i];
      i += 1;
    }
    out.push(cluster);
  }
  return out;
}

export const TRACE_WORDS: TracingItem[] = (() => {
  const seen = new Set<string>();
  const list: TracingItem[] = [];
  for (const w of WORD_BANK) {
    if (seen.has(w.gu)) continue;
    const steps = splitGujaratiAkshars(w.gu);
    if (steps.length < 2 || steps.length > 3) continue;
    if (!steps.every((g) => hasLetterStrokes(g))) continue;
    seen.add(w.gu);
    list.push({
      id: "w-" + w.id,
      category: "words",
      display: w.gu,
      speakGu: w.gu,
      latin: w.latin,
      hintEn: w.en,
      steps,
      levelId: w.levelId,
    });
  }
  return list;
})();

export function getTracingItemsByCategory(category: TracingCategoryId): TracingItem[] {
  switch (category) {
    case "vowels":
      return TRACE_VOWELS;
    case "consonants":
      return TRACE_CONSONANTS;
    case "matras":
      return TRACE_MATRAS;
    case "numbers":
      return TRACE_NUMBERS;
    case "words":
      return TRACE_WORDS;
  }
}

export const ALL_TRACING_ITEMS: TracingItem[] = [
  ...TRACE_VOWELS,
  ...TRACE_CONSONANTS,
  ...TRACE_MATRAS,
  ...TRACE_NUMBERS,
  ...TRACE_WORDS,
];

/** Helper for speaking an individual tracing step (e.g. a digit in ૧૨ or a syllable in કેરી). */
export function tracingStepSpeakGu(step: string): string {
  const num = TRACE_NUMBERS.find((n) => n.display === step);
  if (num) return num.speakGu;
  const v = TRACE_VOWELS.find((x) => x.display === step);
  if (v) return v.speakGu;
  const c = TRACE_CONSONANTS.find((x) => x.display === step);
  if (c) return c.speakGu;
  const m = TRACE_MATRAS.find((x) => x.display === step);
  if (m) return m.speakGu;
  return step;
}

/** Every spoken Gujarati clip needed by Tracing Practice (used by allSpoken() & Chirp 3 HD voice build). */
export function tracingPracticeSpokenLines(): string[] {
  const seen = new Set<string>();
  for (const item of ALL_TRACING_ITEMS) {
    seen.add(item.speakGu);
    for (const step of item.steps) {
      seen.add(tracingStepSpeakGu(step));
    }
  }
  return [...seen];
}

/** Validates that every matra form uses multi-step matra tracing (preventing skipped vowel signs). */
export function hasMultiStepMatraTracing(form: string): boolean {
  const groups = getMatraTraceGroups(form);
  return Boolean(groups && groups.length >= 2);
}
