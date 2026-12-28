import { splitGujaratiGraphemes } from "./arcade";

/**
 * Universal phonetic Latin -> Gujarati name transliterator for the Name Jigsaw.
 * Handles common Indian and international kids' names without hardcoding any family names.
 * Parents can also edit the Gujarati spelling directly in the Name Jigsaw.
 */

const CONS_MAP: [string, string][] = [
  ["ksh", "ક્ષ"],
  ["gya", "જ્ઞ"],
  ["chh", "છ"],
  ["kh", "ખ"],
  ["gh", "ઘ"],
  ["ch", "ચ"],
  ["jh", "ઝ"],
  ["th", "થ"],
  ["dh", "ધ"],
  ["ph", "ફ"],
  ["bh", "ભ"],
  ["sh", "શ"],
  ["ng", "ંગ"],
  ["ny", "ન્ય"],
  ["k", "ક"],
  ["g", "ગ"],
  ["c", "ક"],
  ["j", "જ"],
  ["t", "ત"],
  ["d", "દ"],
  ["n", "ન"],
  ["p", "પ"],
  ["f", "ફ"],
  ["b", "બ"],
  ["m", "મ"],
  ["y", "ય"],
  ["r", "ર"],
  ["l", "લ"],
  ["v", "વ"],
  ["w", "વ"],
  ["s", "સ"],
  ["h", "હ"],
  ["z", "ઝ"],
  ["q", "ક"],
  ["x", "ક્ષ"],
];

const IND_VOWEL_MAP: [string, string][] = [
  ["aa", "આ"],
  ["ee", "ઈ"],
  ["oo", "ઊ"],
  ["ai", "ઐ"],
  ["au", "ઔ"],
  ["ou", "ઔ"],
  ["ei", "એ"],
  ["a", "અ"],
  ["i", "ઇ"],
  ["u", "ઉ"],
  ["e", "એ"],
  ["o", "ઓ"],
];

const MATRA_MAP: [string, string][] = [
  ["aa", "ા"],
  ["ee", "ી"],
  ["oo", "ૂ"],
  ["ai", "ૈ"],
  ["au", "ૌ"],
  ["ou", "ૌ"],
  ["ei", "ે"],
  ["i", "િ"],
  ["u", "ુ"],
  ["e", "ે"],
  ["o", "ો"],
  ["a", ""],
];

function matchPrefix(str: string, idx: number, table: [string, string][]): [string, string] | null {
  for (const [lat, gu] of table) {
    if (str.startsWith(lat, idx)) return [lat, gu];
  }
  return null;
}

/** True if the string already contains Gujarati Unicode characters. */
export function hasGujarati(text: string): boolean {
  return /[\u0A80-\u0AFF]/.test(text);
}

/** Transliterates a single word (name) from Latin letters into Gujarati akshars. */
export function transliterateWordToGujarati(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  if (hasGujarati(clean)) return clean;

  const s = clean.toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return "";

  let out = "";
  let i = 0;

  while (i < s.length) {
    // Check consonant first
    const cons = matchPrefix(s, i, CONS_MAP);
    if (cons) {
      const [cLat, cGu] = cons;
      i += cLat.length;

      // Collapse doubled identical consonant like "tt", "nn", "ll", "rr"
      if (cLat.length === 1 && s[i] === cLat) {
        i += 1;
      }

      // Check following vowel
      const vow = matchPrefix(s, i, MATRA_MAP);
      if (vow) {
        const [vLat, vMatra] = vow;
        i += vLat.length;
        // Final 'a' or open first-syllable 'a' before y/r/j/v+a (e.g., Maya -> માયા, Tara -> તારા, Raja -> રાજા) uses long 'ા'
        const openLongA = vLat === "a" && (i === s.length || (i === 2 && /^[yrjv]a$/.test(s.slice(i))));
        if (openLongA) {
          out += cGu + "ા";
        } else if (vLat === "i" && i === s.length) {
          // Final 'i' (e.g., Rani, Kavi, Nidhi) is usually long 'ી'
          out += cGu + "ી";
        } else {
          out += cGu + vMatra;
        }
      } else {
        // Consonant followed by another consonant or end of word: keep clean akshar without cluttering halant for young kids
        // Special case: 'n' or 'm' before a consonant -> anusvar ં when preceded by a syllable
        if ((cLat === "n" || cLat === "m") && i < s.length && out.length > 0 && !s.startsWith("h", i)) {
          out += "ં";
        } else {
          out += cGu;
        }
      }
      continue;
    }

    // Independent vowel (at start or after another vowel)
    const indV = matchPrefix(s, i, IND_VOWEL_MAP);
    if (indV) {
      const [vLat, vGu] = indV;
      i += vLat.length;
      // Handle "iya" -> "ઇયા" / "ya" naturally
      out += vGu;
      continue;
    }

    i += 1;
  }

  return out;
}

/** Transliterates a full child name (one or more words) into Gujarati. */
export function transliterateNameToGujarati(name: string): string {
  const clean = name.trim();
  if (!clean) return "";
  if (hasGujarati(clean)) return clean;
  return clean
    .split(/\s+/)
    .map(transliterateWordToGujarati)
    .filter(Boolean)
    .join(" ");
}

/** Splits a Gujarati name into jigsaw akshar pieces (ignoring spaces). */
export function splitNameIntoPieces(guName: string): string[] {
  return splitGujaratiGraphemes(guName.replace(/\s+/g, ""));
}

/**
 * Returns the best pre-generated Gujarati clip text to speak for an akshar piece.
 * Never uses browser speechSynthesis. Prefers exact akshar clip if available,
 * falling back to its base letter if an unusual matra combo isn't pre-rendered.
 */
export function aksharFallbackBase(piece: string): string {
  const clean = piece.trim();
  if (!clean) return "";
  // Strip combining marks (matras/anusvar/halant) to get base letter
  const base = clean.replace(/[\u0A81-\u0A83\u0ABC\u0ABE-\u0ACD]/g, "");
  return base.slice(0, 1) || clean;
}
