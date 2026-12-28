/**
 * Barakhadi (Consonant + Matra) transformation ladders for Unit 5 drills & Matra Magnet game.
 * Every syllable here is pre-rendered with Google Cloud Chirp 3 HD natural Gujarati audio.
 */

export type MatraMark = {
  id: string;
  sign: string;
  vowel: string;
  latinSuffix: string;
  nameEn: string;
  positionEn: string;
  levelId: number;
};

export const MATRA_MARKS: MatraMark[] = [
  { id: "base", sign: "", vowel: "અ", latinSuffix: "a", nameEn: "Plain letter", positionEn: "No mark (built-in 'a')", levelId: 4 },
  { id: "aa", sign: "ા", vowel: "આ", latinSuffix: "aa", nameEn: "aa matra (ા)", positionEn: "Sits AFTER the letter", levelId: 4 },
  { id: "i", sign: "િ", vowel: "ઇ", latinSuffix: "i", nameEn: "short i matra (િ)", positionEn: "Sits BEFORE the letter", levelId: 4 },
  { id: "ee", sign: "ી", vowel: "ઈ", latinSuffix: "ee", nameEn: "long ee matra (ી)", positionEn: "Sits AFTER the letter", levelId: 4 },
  { id: "u", sign: "ુ", vowel: "ઉ", latinSuffix: "u", nameEn: "short u matra (ુ)", positionEn: "Sits BELOW, curls left", levelId: 4 },
  { id: "oo", sign: "ૂ", vowel: "ઊ", latinSuffix: "oo", nameEn: "long oo matra (ૂ)", positionEn: "Sits BELOW, curls right", levelId: 4 },
  { id: "e", sign: "ે", vowel: "એ", latinSuffix: "e", nameEn: "e matra (ે)", positionEn: "Sits ABOVE (1 horn)", levelId: 4 },
  { id: "ai", sign: "ૈ", vowel: "ઐ", latinSuffix: "ai", nameEn: "ai matra (ૈ)", positionEn: "Sits ABOVE (2 horns)", levelId: 4 },
  { id: "o", sign: "ો", vowel: "ઓ", latinSuffix: "o", nameEn: "o matra (ો)", positionEn: "Sits AFTER + 1 horn above", levelId: 4 },
  { id: "au", sign: "ૌ", vowel: "ઔ", latinSuffix: "au", nameEn: "au matra (ૌ)", positionEn: "Sits AFTER + 2 horns above", levelId: 4 },
  { id: "am", sign: "ં", vowel: "અં", latinSuffix: "am", nameEn: "anusvar dot (ં)", positionEn: "Small dot ABOVE the letter", levelId: 4 },
];

export type MatraLadderConsonant = {
  base: string;
  stem: string;
  label: string;
};

export const MATRA_LADDER_CONSONANTS: MatraLadderConsonant[] = [
  { base: "ક", stem: "k", label: "ક (ka)" },
  { base: "મ", stem: "m", label: "મ (ma)" },
  { base: "ગ", stem: "g", label: "ગ (ga)" },
  { base: "પ", stem: "p", label: "પ (pa)" },
  { base: "ર", stem: "r", label: "ર (ra)" },
];

export type BarakhadiStep = {
  base: string;
  sign: string;
  gu: string;
  latin: string;
  markName: string;
  positionEn: string;
};

export function buildBarakhadiLadder(base: string): BarakhadiStep[] {
  const entry = MATRA_LADDER_CONSONANTS.find((c) => c.base === base) ?? MATRA_LADDER_CONSONANTS[0];
  return MATRA_MARKS.map((m) => ({
    base: entry.base,
    sign: m.sign,
    gu: entry.base + m.sign,
    latin: entry.stem + m.latinSuffix,
    markName: m.nameEn,
    positionEn: m.positionEn,
  }));
}

/** Extra common Gujarati name akshars so Name Jigsaw speaks common child names smoothly. */
export const EXTRA_NAME_AKSHARS: string[] = [
  "રિ", "યા", "મા", "ની", "દિ", "દે", "કા", "વિ", "શા", "તા", "ના", "રા", "લા", "સા", "હા",
  "મી", "તી", "સી", "રી", "લી", "કી", "ગી", "પી", "બી", "જી", "ની",
  "કુ", "ગુ", "રુ", "સુ", "નુ", "ધ્રુ", "શુ", "યુ", "તુ", "દુ",
  "કે", "મે", "ને", "રે", "વે", "જે", "હે", "શે", "સે",
  "કો", "મો", "રો", "સો", "નો", "લો", "પો", "ગો", "જો", "હો",
  "અં", "સં", "નં", "વં", "મં", "કં", "પં", "રં", "ગં",
  "દા", "બા", "જા", "ચા", "ખા", "ઘા", "વા", "ધા", "થા", "ભા", "ફા",
];

export function matraDrillSpokenLines(): string[] {
  const set = new Set<string>();
  for (const c of MATRA_LADDER_CONSONANTS) {
    for (const step of buildBarakhadiLadder(c.base)) {
      if (step.sign) set.add(step.gu);
    }
  }
  for (const ak of EXTRA_NAME_AKSHARS) {
    set.add(ak);
  }
  return [...set];
}
