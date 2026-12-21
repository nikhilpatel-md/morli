import type { Level, StartWord, TeachItem } from "./types";

export const LETTER_CARRIER = "અક્ષર";

export const letterSay = (ch: string) => `${ch} ${LETTER_CARRIER}`;

const LT_ITEM = (
  id: string,
  gu: string,
  latin: string,
  soundEn: string,
  mouthTip: string,
  startWord: StartWord
): TeachItem => ({
  id,
  gu,
  say: letterSay(gu),
  latin,
  en: `${soundEn} · ${startWord.en}`,
  emoji: startWord.emoji,
  mouthTip,
  traceChar: gu,
  kind: "letter",
  startWord,
});

const WORD_ITEM = (
  id: string,
  gu: string,
  latin: string,
  en: string,
  emoji: string,
  mouthTip: string,
  traceChar?: string,
  isBonus?: boolean
): TeachItem => ({
  id,
  gu,
  latin,
  en,
  emoji,
  mouthTip,
  traceChar,
  kind: "word",
  ...(isBonus ? { isBonus: true } : {}),
});

export const LEVEL_0: Level = {
  id: 0,
  title: "First Vowels",
  subtitle: "Meet અ through ઔ — hear, match & trace",
  badge: "Unit 1",
  color: "#58cc02",
  bgTint: "#f1fce8",
  lessons: [
    {
      id: "u1-1",
      levelId: 0,
      code: "1.1",
      title: "અ & આ",
      subtitle: "Your first two Gujarati vowels",
      icon: "🔴",
      traceChar: "અ",
      items: [
        LT_ITEM(
          "v-a",
          "અ",
          "a",
          "short 'uh' as in cup",
          "Relax your mouth and say a quick 'uh' like in 'cup'.",
          { gu: "અનાર", latin: "anaar", en: "pomegranate", emoji: "🔴" }
        ),
        LT_ITEM(
          "v-aa",
          "આ",
          "aa",
          "long 'aa' as in father",
          "Open your mouth wide like at the doctor: 'aaaa'.",
          { gu: "આભાર", latin: "aabhaar", en: "thank you", emoji: "🙏" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "અ અને આ બોલો!", latin: "a ane aa bolo!", en: "Say 'a' and 'aa'!" },
        { speaker: "Dev", emoji: "🥭", gu: "અનાર!", latin: "Anaar!", en: "Pomegranate!" },
        { speaker: "Maya", emoji: "🪁", gu: "આભાર!", latin: "Aabhaar!", en: "Thank you!" },
      ],
      sentences: [],
    },
    {
      id: "u1-2",
      levelId: 0,
      code: "1.2",
      title: "ઇ & ઈ",
      subtitle: "Short 'i' and long 'ee' + review અ, આ",
      icon: "🏢",
      traceChar: "ઇ",
      reviewItemIds: ["v-a", "v-aa"],
      items: [
        LT_ITEM(
          "v-i",
          "ઇ",
          "i",
          "short 'i' as in sit",
          "Quick smile sound, short 'ih' like in 'sit'.",
          { gu: "ઇમારત", latin: "imaarat", en: "building", emoji: "🏢" }
        ),
        LT_ITEM(
          "v-ee",
          "ઈ",
          "ee",
          "long 'ee' as in see",
          "Wide smile and hold it longer: 'eeee' like in 'see'.",
          { gu: "ઈંટ", latin: "eent", en: "brick", emoji: "🧱" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ઇ અને ઈ બોલો!", latin: "i ane ee bolo!", en: "Say 'i' and 'ee'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ઇમારત!", latin: "Imaarat!", en: "Building!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઈંટ!", latin: "Eent!", en: "Brick!" },
      ],
      sentences: [],
    },
    {
      id: "u1-3",
      levelId: 0,
      code: "1.3",
      title: "ઉ & ઊ",
      subtitle: "Short 'u' and long 'oo' + review",
      icon: "🐫",
      traceChar: "ઉ",
      reviewItemIds: ["v-a", "v-aa", "v-i", "v-ee"],
      items: [
        LT_ITEM(
          "v-u",
          "ઉ",
          "u",
          "short 'u' as in put",
          "Round your lips slightly for a quick 'u' like in 'put'.",
          { gu: "ઉંદર", latin: "undar", en: "mouse", emoji: "🐭" }
        ),
        LT_ITEM(
          "v-oo",
          "ઊ",
          "oo",
          "long 'oo' as in moon",
          "Make a tight O with your lips and hold 'oooo' like in 'moon'.",
          { gu: "ઊંટ", latin: "oont", en: "camel", emoji: "🐫" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ઉ અને ઊ બોલો!", latin: "u ane oo bolo!", en: "Say 'u' and 'oo'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ઉંદર!", latin: "Undar!", en: "Mouse!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઊંટ!", latin: "Oont!", en: "Camel!" },
      ],
      sentences: [],
    },
    {
      id: "u1-4",
      levelId: 0,
      code: "1.4",
      title: "એ & ઐ",
      subtitle: "'ay' and 'ai' + review",
      icon: "1️⃣",
      traceChar: "એ",
      reviewItemIds: ["v-i", "v-ee", "v-u", "v-oo"],
      items: [
        LT_ITEM(
          "v-e",
          "એ",
          "e",
          "'ay' as in hey",
          "Smile slightly and say a clean 'ay' like in 'hey'.",
          { gu: "એક", latin: "ek", en: "one", emoji: "1️⃣" }
        ),
        LT_ITEM(
          "v-ai",
          "ઐ",
          "ai",
          "'ai' as in aisle",
          "Glide smoothly from 'a' up to 'i': 'ai'.",
          { gu: "ઐરાવત", latin: "airaavat", en: "white elephant", emoji: "🐘", isBonus: true }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "એ અને ઐ બોલો!", latin: "e ane ai bolo!", en: "Say 'e' and 'ai'!" },
        { speaker: "Dev", emoji: "🥭", gu: "એક!", latin: "Ek!", en: "One!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઐરાવત!", latin: "Airaavat!", en: "White elephant!" },
      ],
      sentences: [],
    },
    {
      id: "u1-5",
      levelId: 0,
      code: "1.5",
      title: "ઓ & ઔ",
      subtitle: "'o' and 'au' + review",
      icon: "🛏️",
      traceChar: "ઓ",
      reviewItemIds: ["v-a", "v-aa", "v-e", "v-ai"],
      items: [
        LT_ITEM(
          "v-o",
          "ઓ",
          "o",
          "'o' as in go",
          "Round your lips smoothly for 'o' like in 'go'.",
          { gu: "ઓશીકું", latin: "oshiku", en: "pillow", emoji: "🛏️" }
        ),
        LT_ITEM(
          "v-au",
          "ઔ",
          "au",
          "'au' as in house",
          "Open for 'a' and round into 'u': 'au'.",
          { gu: "ઔષધ", latin: "aushadh", en: "herbal medicine", emoji: "🌿", isBonus: true }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ઓ અને ઔ બોલો!", latin: "o ane au bolo!", en: "Say 'o' and 'au'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ઓશીકું!", latin: "Oshiku!", en: "Pillow!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઔષધ!", latin: "Aushadh!", en: "Herbal medicine!" },
      ],
      sentences: [],
    },
    {
      id: "u1-6",
      levelId: 0,
      code: "1.6",
      title: "Unit 1 Vowel Mix",
      subtitle: "Review all 10 vowels: અ through ઔ",
      icon: "🏆",
      isCheck: true,
      traceChar: "આ",
      items: [],
      reviewItemIds: ["v-a", "v-aa", "v-i", "v-ee", "v-u", "v-oo", "v-e", "v-ai", "v-o", "v-au"],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "શાબાશ! બધા સ્વર આવડી ગયા!", latin: "Shabaash! Badhaa svar aavdi gayaa!", en: "Well done! You learned all the vowels!" },
        { speaker: "Dev", emoji: "🥭", gu: "અનાર અને ઊંટ!", latin: "Anaar ane oont!", en: "Pomegranate and camel!" },
        { speaker: "Maya", emoji: "🪁", gu: "એક અને આભાર!", latin: "Ek ane aabhaar!", en: "One and thank you!" },
      ],
      sentences: [
        { promptEn: "Build: Pomegranate and camel", tiles: ["અનાર", "અને", "ઊંટ"], gu: "અનાર અને ઊંટ", latin: "anaar ane oont" },
      ],
    },
  ],
};

export const LEVEL_1: Level = {
  id: 1,
  title: "First Consonants",
  subtitle: "ક through ઝ + your first 2-letter words",
  badge: "Unit 2",
  color: "#1cb0f6",
  bgTint: "#eef9ff",
  lessons: [
    {
      id: "u2-1",
      levelId: 1,
      code: "2.1",
      title: "ક & ખ",
      subtitle: "Plain 'ka' vs puffy 'kha'",
      icon: "🪷",
      traceChar: "ક",
      reviewItemIds: ["v-a", "v-aa"],
      items: [
        LT_ITEM(
          "c-ka",
          "ક",
          "ka",
          "plain k (no puff)",
          "Keep your hand near your mouth — say 'ka' with no big puff of air.",
          { gu: "કમળ", latin: "kamal", en: "lotus", emoji: "🪷" }
        ),
        LT_ITEM(
          "c-kha",
          "ખ",
          "kha",
          "k + puff of air",
          "Feel a warm puff of air on your hand: 'kha'!",
          { gu: "ખમણ", latin: "khaman", en: "khaman snack", emoji: "🟨" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ક અને ખ બોલો!", latin: "ka ane kha bolo!", en: "Say 'ka' and 'kha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "કમળ!", latin: "Kamal!", en: "Lotus!" },
        { speaker: "Maya", emoji: "🪁", gu: "ખમણ!", latin: "Khaman!", en: "Khaman snack!" },
      ],
      sentences: [],
    },
    {
      id: "u2-2",
      levelId: 1,
      code: "2.2",
      title: "ગ & ઘ",
      subtitle: "Plain 'ga' vs puffy 'gha'",
      icon: "🏠",
      traceChar: "ગ",
      reviewItemIds: ["c-ka", "c-kha"],
      items: [
        LT_ITEM(
          "c-ga",
          "ગ",
          "ga",
          "plain g (no puff)",
          "Clean voiced 'ga' from the back of your throat.",
          { gu: "ગાય", latin: "gaay", en: "cow", emoji: "🐄" }
        ),
        LT_ITEM(
          "c-gha",
          "ઘ",
          "gha",
          "g + puff of air",
          "Say 'ga' with a big gentle puff of breath: 'gha'.",
          { gu: "ઘર", latin: "ghar", en: "house", emoji: "🏠" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ગ અને ઘ બોલો!", latin: "ga ane gha bolo!", en: "Say 'ga' and 'gha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ગાય!", latin: "Gaay!", en: "Cow!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઘર!", latin: "Ghar!", en: "House!" },
      ],
      sentences: [],
    },
    {
      id: "u2-3",
      levelId: 1,
      code: "2.3",
      title: "ચ & છ",
      subtitle: "Plain 'cha' vs puffy 'chha'",
      icon: "☂️",
      traceChar: "ચ",
      reviewItemIds: ["c-ga", "c-gha"],
      items: [
        LT_ITEM(
          "c-cha",
          "ચ",
          "cha",
          "plain ch (no puff)",
          "Crisp 'cha' without a big puff of air.",
          { gu: "ચમચી", latin: "chamchi", en: "spoon", emoji: "🥄" }
        ),
        LT_ITEM(
          "c-chha",
          "છ",
          "chha",
          "ch + puff of air",
          "Say 'cha' with a strong puff of air: 'chha'!",
          { gu: "છત્રી", latin: "chhatri", en: "umbrella", emoji: "☂️" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ચ અને છ બોલો!", latin: "cha ane chha bolo!", en: "Say 'cha' and 'chha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ચમચી!", latin: "Chamchi!", en: "Spoon!" },
        { speaker: "Maya", emoji: "🪁", gu: "છત્રી!", latin: "Chhatri!", en: "Umbrella!" },
      ],
      sentences: [],
    },
    {
      id: "u2-4",
      levelId: 1,
      code: "2.4",
      title: "જ & ઝ",
      subtitle: "Plain 'ja' vs puffy 'jha'",
      icon: "🌳",
      traceChar: "જ",
      reviewItemIds: ["c-cha", "c-chha"],
      items: [
        LT_ITEM(
          "c-ja",
          "જ",
          "ja",
          "plain j (no puff)",
          "Clean 'ja' sound like in 'jump'.",
          { gu: "જગ", latin: "jag", en: "jug", emoji: "🫗" }
        ),
        LT_ITEM(
          "c-jha",
          "ઝ",
          "jha",
          "j + puff of air",
          "Say 'ja' with an extra breathy puff: 'jha'.",
          { gu: "ઝાડ", latin: "jhaad", en: "tree", emoji: "🌳" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "જ અને ઝ બોલો!", latin: "ja ane jha bolo!", en: "Say 'ja' and 'jha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "જગ!", latin: "Jag!", en: "Jug!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઝાડ!", latin: "Jhaad!", en: "Tree!" },
      ],
      sentences: [],
    },
    {
      id: "u2-5",
      levelId: 1,
      code: "2.5",
      title: "First 2-Letter Words",
      subtitle: "Blend your new letters into real words!",
      icon: "✨",
      traceChar: "જ",
      reviewItemIds: ["c-ka", "c-ga", "c-ja"],
      items: [
        WORD_ITEM("w-gaj", "ગજ", "gaj", "elephant", "🐘", "Bonus sounding-out word: blend ગ (ga) + જ (j) = gaj!", "ગ", true),
        WORD_ITEM("w-jag", "જગ", "jag", "jug", "🫗", "Blend જ (ja) + ગ (g) = jag!", "જ"),
        WORD_ITEM("w-khag", "ખગ", "khag", "bird", "🐦", "Bonus sounding-out word: blend ખ (kha) + ગ (g) = khag!", "ખ", true),
        WORD_ITEM("w-chakh", "ચખ", "chakh", "taste it", "😋", "Blend ચ (cha) + ખ (kh) = chakh!", "ચ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ગ અને જ — ગજ!", latin: "ga ane ja — gaj!", en: "'ga' and 'ja' — elephant!" },
        { speaker: "Dev", emoji: "🥭", gu: "જ અને ગ — જગ!", latin: "ja ane ga — jag!", en: "'ja' and 'ga' — jug!" },
        { speaker: "Maya", emoji: "🪁", gu: "ખ અને ગ — ખગ!", latin: "kha ane ga — khag!", en: "'kha' and 'ga' — bird!" },
      ],
      sentences: [
        { promptEn: "Build: elephant (gaj)", tiles: ["ગ", "જ"], gu: "ગ જ", latin: "gaj" },
        { promptEn: "Build: jug (jag)", tiles: ["જ", "ગ"], gu: "જ ગ", latin: "jag" },
        { promptEn: "Build: bird (khag)", tiles: ["ખ", "ગ"], gu: "ખ ગ", latin: "khag" },
      ],
    },
    {
      id: "u2-6",
      levelId: 1,
      code: "2.6",
      title: "Unit 2 Check",
      subtitle: "Review ક through ઝ + 2-letter words",
      icon: "🏆",
      isCheck: true,
      traceChar: "ક",
      items: [],
      reviewItemIds: ["c-ka", "c-kha", "c-ga", "c-gha", "c-cha", "c-chha", "c-ja", "c-jha", "w-gaj", "w-jag"],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "વાહ! તમે શબ્દો વાંચી શકો છો!", latin: "Vaah! Tame shabdo vaanchi shako chho!", en: "Wow! You can read words!" },
        { speaker: "Dev", emoji: "🥭", gu: "ગજ અને જગ!", latin: "Gaj ane jag!", en: "Elephant and jug!" },
        { speaker: "Maya", emoji: "🪁", gu: "કમળ અને ઝાડ!", latin: "Kamal ane jhaad!", en: "Lotus and tree!" },
      ],
      sentences: [
        { promptEn: "Build: elephant and jug", tiles: ["ગજ", "અને", "જગ"], gu: "ગજ અને જગ", latin: "gaj ane jag" },
        { promptEn: "Build: lotus and tree", tiles: ["કમળ", "અને", "ઝાડ"], gu: "કમળ અને ઝાડ", latin: "kamal ane jhaad" },
      ],
    },
  ],
};
