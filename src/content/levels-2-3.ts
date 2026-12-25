import type { Level, StartWord, TeachItem } from "./types";
import { letterSay } from "./levels-0-1";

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

export const LEVEL_2: Level = {
  id: 2,
  title: "Everyday Consonants",
  subtitle: "ટ through ન + family & home words",
  badge: "Unit 3",
  color: "#ff9600",
  bgTint: "#fff8eb",
  lessons: [
    {
      id: "u3-1",
      levelId: 2,
      code: "3.1",
      title: "ટ & ઠ",
      subtitle: "Curled-tongue 'ta' and puffy 'tha'",
      icon: "🍅",
      traceChar: "ટ",
      reviewItemIds: ["c-ka", "c-ga"],
      items: [
        LT_ITEM(
          "c-ta-ret",
          "ટ",
          "Ta (curl)",
          "curled-tongue t",
          "Curl the tip of your tongue slightly back on the roof of your mouth.",
          { gu: "ટમેટું", latin: "tametu", en: "tomato", emoji: "🍅" }
        ),
        LT_ITEM(
          "c-tha-ret",
          "ઠ",
          "Tha (curl)",
          "curled t + puff",
          "Curl your tongue back and add a warm puff of air: 'tha'!",
          { gu: "ઠંડું", latin: "thandu", en: "cool", emoji: "🧊" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ટ અને ઠ બોલો!", latin: "ta ane tha bolo!", en: "Say 'ta' and 'tha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ટમેટું!", latin: "Tametu!", en: "Tomato!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઠંડું!", latin: "Thandu!", en: "Cool!" },
      ],
      sentences: [
        { promptEn: "Build: cool tomato", tiles: ["ઠંડું", "ટમેટું"], gu: "ઠંડું ટમેટું", latin: "thandu tametu" },
      ],
    },
    {
      id: "u3-2",
      levelId: 2,
      code: "3.2",
      title: "ડ & ઢ",
      subtitle: "Curled-tongue 'da' and puffy 'dha'",
      icon: "🥁",
      traceChar: "ડ",
      reviewItemIds: ["c-ta-ret", "c-tha-ret"],
      items: [
        LT_ITEM(
          "c-da-ret",
          "ડ",
          "Da (curl)",
          "curled-tongue d",
          "Curl your tongue tip gently back for a crisp 'da'.",
          { gu: "ડબ્બો", latin: "dabbo", en: "box", emoji: "📦" }
        ),
        LT_ITEM(
          "c-dha-ret",
          "ઢ",
          "Dha (curl)",
          "curled d + puff",
          "Curled-back 'da' plus a clear puff of air: 'dha'.",
          { gu: "ઢોલ", latin: "dhol", en: "drum", emoji: "🥁" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ડ અને ઢ બોલો!", latin: "da ane dha bolo!", en: "Say 'da' and 'dha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "ડબ્બો!", latin: "Dabbo!", en: "Box!" },
        { speaker: "Maya", emoji: "🪁", gu: "ઢોલ!", latin: "Dhol!", en: "Drum!" },
      ],
      sentences: [
        { promptEn: "Build: box and drum", tiles: ["ડબ્બો", "અને", "ઢોલ"], gu: "ડબ્બો અને ઢોલ", latin: "dabbo ane dhol" },
      ],
    },
    {
      id: "u3-3",
      levelId: 2,
      code: "3.3",
      title: "ત & થ",
      subtitle: "Soft teeth 'ta' and 'tha'",
      icon: "⭐",
      traceChar: "ત",
      reviewItemIds: ["c-da-ret", "c-dha-ret"],
      items: [
        LT_ITEM(
          "c-ta",
          "ત",
          "ta (teeth)",
          "soft teeth t",
          "Touch your tongue gently behind your top front teeth for soft 'ta'.",
          { gu: "તારો", latin: "taaro", en: "star", emoji: "⭐" }
        ),
        LT_ITEM(
          "c-tha",
          "થ",
          "tha (teeth)",
          "soft teeth t + puff",
          "Tongue on your top teeth plus a soft puff of air: 'tha'.",
          { gu: "થાળી", latin: "thaali", en: "plate", emoji: "🍽️" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ત અને થ બોલો!", latin: "ta ane tha bolo!", en: "Say 'ta' and 'tha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "તારો!", latin: "Taaro!", en: "Star!" },
        { speaker: "Maya", emoji: "🪁", gu: "થાળી!", latin: "Thaali!", en: "Plate!" },
      ],
      sentences: [
        { promptEn: "Build: star and plate", tiles: ["તારો", "અને", "થાળી"], gu: "તારો અને થાળી", latin: "taaro ane thaali" },
      ],
    },
    {
      id: "u3-4",
      levelId: 2,
      code: "3.4",
      title: "દ, ધ & ન",
      subtitle: "Soft teeth 'da', 'dha', and 'na'",
      icon: "⚽",
      traceChar: "ન",
      reviewItemIds: ["c-ta", "c-tha"],
      items: [
        LT_ITEM(
          "c-da",
          "દ",
          "da (teeth)",
          "soft teeth d",
          "Touch your tongue softly to the back of your top teeth: 'da'.",
          { gu: "દડો", latin: "dado", en: "ball", emoji: "⚽" }
        ),
        LT_ITEM(
          "c-dha",
          "ધ",
          "dha (teeth)",
          "soft teeth d + puff",
          "Soft teeth 'da' with a gentle breathy puff: 'dha'.",
          { gu: "ધજા", latin: "dhajaa", en: "flag", emoji: "🚩" }
        ),
        LT_ITEM(
          "c-na",
          "ન",
          "na",
          "soft teeth n",
          "Gentle 'na' with your tongue resting behind your top teeth.",
          { gu: "નળ", latin: "nal", en: "faucet", emoji: "🚰" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "દ, ધ અને ન બોલો!", latin: "da, dha ane na bolo!", en: "Say 'da', 'dha', and 'na'!" },
        { speaker: "Dev", emoji: "🥭", gu: "દડો અને ધજા!", latin: "Dado ane dhajaa!", en: "Ball and flag!" },
        { speaker: "Maya", emoji: "🪁", gu: "નળ!", latin: "Nal!", en: "Faucet!" },
      ],
      sentences: [
        { promptEn: "Build: ball and flag", tiles: ["દડો", "અને", "ધજા"], gu: "દડો અને ધજા", latin: "dado ane dhajaa" },
      ],
    },
    {
      id: "u3-5",
      levelId: 2,
      code: "3.5",
      title: "Home & Treasure Words",
      subtitle: "Read real words built from learned letters!",
      icon: "💰",
      traceChar: "ધ",
      reviewItemIds: ["c-da", "c-dha", "c-na"],
      items: [
        WORD_ITEM("w-dhan", "ધન", "dhan", "treasure", "💰", "Blend ધ (dha) + ન (n) = dhan!", "ધ"),
        WORD_ITEM("w-tan", "તન", "tan", "body", "🧍", "Bonus sounding-out word: blend ત (ta) + ન (n) = tan!", "ત", true),
        WORD_ITEM("w-jatan", "જતન", "jatan", "care", "💛", "Blend જ + ત + ન = jatan!", "જ"),
        WORD_ITEM("w-kanak", "કનક", "kanak", "gold", "✨", "Bonus sounding-out word: blend ક + ન + ક = kanak!", "ક", true),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ધ અને ન — ધન!", latin: "dha ane na — dhan!", en: "'dha' and 'na' — treasure!" },
        { speaker: "Dev", emoji: "🥭", gu: "ત અને ન — તન!", latin: "ta ane na — tan!", en: "'ta' and 'na' — body!" },
        { speaker: "Maya", emoji: "🪁", gu: "ક, ન, ક — કનક!", latin: "ka, na, ka — kanak!", en: "'ka', 'na', 'ka' — gold!" },
      ],
      sentences: [
        { promptEn: "Build: treasure and gold", tiles: ["ધન", "અને", "કનક"], gu: "ધન અને કનક", latin: "dhan ane kanak" },
        { promptEn: "Build: ball and drum", tiles: ["દડો", "અને", "ઢોલ"], gu: "દડો અને ઢોલ", latin: "dado ane dhol" },
      ],
    },
    {
      id: "u3-6",
      levelId: 2,
      code: "3.6",
      title: "Unit 3 Check",
      subtitle: "Review ટ through ન + home words",
      icon: "🏆",
      isCheck: true,
      traceChar: "દ",
      items: [],
      reviewItemIds: ["c-ta-ret", "c-tha-ret", "c-da-ret", "c-dha-ret", "c-ta", "c-tha", "c-da", "c-dha", "c-na", "w-dhan"],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ખૂબ સરસ! હવે તમે વધુ શબ્દો વાંચો છો!", latin: "Khoob saras! Have tame vadhu shabdo vaancho chho!", en: "Very good! Now you read even more words!" },
        { speaker: "Dev", emoji: "🥭", gu: "તારો અને દડો!", latin: "Taaro ane dado!", en: "Star and ball!" },
        { speaker: "Maya", emoji: "🪁", gu: "ધન અને કનક!", latin: "Dhan ane kanak!", en: "Treasure and gold!" },
      ],
      sentences: [
        { promptEn: "Build: star and ball", tiles: ["તારો", "અને", "દડો"], gu: "તારો અને દડો", latin: "taaro ane dado" },
      ],
    },
  ],
};

export const LEVEL_3: Level = {
  id: 3,
  title: "More Consonants & Nature",
  subtitle: "પ through જ્ઞ + real 2 & 3-letter words",
  badge: "Unit 4",
  color: "#ce82ff",
  bgTint: "#f9f1ff",
  lessons: [
    {
      id: "u4-1",
      levelId: 3,
      code: "4.1",
      title: "પ, ફ, બ & ભ",
      subtitle: "Lip sounds: pa, fa, ba, bha",
      icon: "🪁",
      traceChar: "પ",
      reviewItemIds: ["c-na", "c-da"],
      items: [
        LT_ITEM(
          "c-pa",
          "પ",
          "pa",
          "plain p (no puff)",
          "Press both lips together and say a clean 'pa'.",
          { gu: "પતંગ", latin: "patang", en: "kite", emoji: "🪁" }
        ),
        LT_ITEM(
          "c-pha",
          "ફ",
          "fa",
          "p + puff (f/ph)",
          "Press lips lightly and release a crisp 'fa' like in 'fal' (fruit).",
          { gu: "ફળ", latin: "fal", en: "fruit", emoji: "🍎" }
        ),
        LT_ITEM(
          "c-ba",
          "બ",
          "ba",
          "plain b (no puff)",
          "Press both lips together for a clean voiced 'ba'.",
          { gu: "બસ", latin: "bas", en: "bus", emoji: "🚌" }
        ),
        LT_ITEM(
          "c-bha",
          "ભ",
          "bha",
          "b + puff of air",
          "Say 'ba' with a warm puff of breath: 'bha'.",
          { gu: "ભજન", latin: "bhajan", en: "bhajan", emoji: "🎵" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "પ, ફ, બ, ભ બોલો!", latin: "pa, fa, ba, bha bolo!", en: "Say pa, fa, ba, bha!" },
        { speaker: "Dev", emoji: "🥭", gu: "પતંગ અને બસ!", latin: "Patang ane bas!", en: "Kite and bus!" },
        { speaker: "Maya", emoji: "🪁", gu: "ફળ અને ભજન!", latin: "Fal ane bhajan!", en: "Fruit and bhajan!" },
      ],
      sentences: [
        { promptEn: "Build: kite and bus", tiles: ["પતંગ", "અને", "બસ"], gu: "પતંગ અને બસ", latin: "patang ane bas" },
      ],
    },
    {
      id: "u4-2",
      levelId: 3,
      code: "4.2",
      title: "મ, ય, ર & લ",
      subtitle: "Flowing sounds: ma, ya, ra, la",
      icon: "🐊",
      traceChar: "મ",
      reviewItemIds: ["c-pa", "c-ba"],
      items: [
        LT_ITEM(
          "c-ma",
          "મ",
          "ma",
          "m sound",
          "Hum gently with both lips closed: 'ma'.",
          { gu: "મગર", latin: "magar", en: "crocodile", emoji: "🐊" }
        ),
        LT_ITEM(
          "c-ya",
          "ય",
          "ya",
          "y sound",
          "Smooth 'ya' like in 'yes'.",
          { gu: "યાદ", latin: "yaad", en: "memory", emoji: "💭" }
        ),
        LT_ITEM(
          "c-ra",
          "ર",
          "ra",
          "light tapped r",
          "Give one quick light tap of your tongue behind your teeth: 'ra'.",
          { gu: "રથ", latin: "rath", en: "chariot", emoji: "🛞" }
        ),
        LT_ITEM(
          "c-la",
          "લ",
          "la (front)",
          "light l sound",
          "Touch your tongue lightly behind your top teeth: 'la'.",
          { gu: "લાડુ", latin: "laadu", en: "ladoo", emoji: "🟠" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "મ, ય, ર, લ બોલો!", latin: "ma, ya, ra, la bolo!", en: "Say ma, ya, ra, la!" },
        { speaker: "Dev", emoji: "🥭", gu: "મગર અને રથ!", latin: "Magar ane rath!", en: "Crocodile and chariot!" },
        { speaker: "Maya", emoji: "🪁", gu: "લાડુ!", latin: "Laadu!", en: "Ladoo!" },
      ],
      sentences: [
        { promptEn: "Build: crocodile and chariot", tiles: ["મગર", "અને", "રથ"], gu: "મગર અને રથ", latin: "magar ane rath" },
      ],
    },
    {
      id: "u4-3",
      levelId: 3,
      code: "4.3",
      title: "વ, શ, સ, હ & ળ",
      subtitle: "Nature sounds: va, sha, sa, ha, la",
      icon: "☀️",
      traceChar: "સ",
      reviewItemIds: ["c-ma", "c-ra"],
      items: [
        LT_ITEM(
          "c-va",
          "વ",
          "va",
          "soft v/w sound",
          "Relax your bottom lip softly against your top teeth: 'va'.",
          { gu: "વડ", latin: "vad", en: "banyan tree", emoji: "🌳" }
        ),
        LT_ITEM(
          "c-sha",
          "શ",
          "sha",
          "soft sh sound",
          "Smooth 'sha' like saying 'shh' gently.",
          { gu: "શંખ", latin: "shankh", en: "conch shell", emoji: "🐚" }
        ),
        LT_ITEM(
          "c-sa",
          "સ",
          "sa",
          "s sound",
          "Crisp, sunny 'sa' like in 'sun'.",
          { gu: "સૂરજ", latin: "sooraj", en: "sun", emoji: "☀️" }
        ),
        LT_ITEM(
          "c-ha",
          "હ",
          "ha",
          "h sound",
          "Gentle open breath: 'ha' like a happy laugh.",
          { gu: "હસ", latin: "has", en: "smile", emoji: "😊" }
        ),
        LT_ITEM(
          "c-lla",
          "ળ",
          "La (curl)",
          "curled-back L",
          "Curl your tongue tip back and flip it forward for Gujarat's special 'la'!",
          { gu: "ફળ", latin: "fal", en: "fruit", emoji: "🍎" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "વ, શ, સ, હ, ળ બોલો!", latin: "va, sha, sa, ha, la bolo!", en: "Say va, sha, sa, ha, la!" },
        { speaker: "Dev", emoji: "🥭", gu: "વડ અને સૂરજ!", latin: "Vad ane sooraj!", en: "Banyan tree and sun!" },
        { speaker: "Maya", emoji: "🪁", gu: "ફળ અને શંખ!", latin: "Fal ane shankh!", en: "Fruit and conch!" },
      ],
      sentences: [
        { promptEn: "Build: banyan tree and sun", tiles: ["વડ", "અને", "સૂરજ"], gu: "વડ અને સૂરજ", latin: "vad ane sooraj" },
      ],
    },
    {
      id: "u4-4",
      levelId: 3,
      code: "4.4",
      title: "2-Letter Nature Words",
      subtitle: "Read ઘર, ફળ, બસ, રથ, વડ & દસ!",
      icon: "🏠",
      traceChar: "ઘ",
      reviewItemIds: ["c-gha", "c-ra", "c-sa"],
      items: [
        WORD_ITEM("w-ghar", "ઘર", "ghar", "house", "🏠", "Blend ઘ (gha) + ર (r) = ghar!", "ઘ"),
        WORD_ITEM("w-fal", "ફળ", "fal", "fruit", "🍎", "Blend ફ (fa) + ળ (l) = fal!", "ફ"),
        WORD_ITEM("w-bas", "બસ", "bas", "bus", "🚌", "Blend બ (ba) + સ (s) = bas!", "બ"),
        WORD_ITEM("w-das", "દસ", "das", "ten", "🔟", "Blend દ (da) + સ (s) = das!", "દ"),
        WORD_ITEM("w-vad", "વડ", "vad", "banyan tree", "🌳", "Blend વ (va) + ડ (d) = vad!", "વ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ઘ અને ર — ઘર!", latin: "gha ane ra — ghar!", en: "'gha' and 'ra' — house!" },
        { speaker: "Dev", emoji: "🥭", gu: "ફ અને ળ — ફળ!", latin: "fa ane la — fal!", en: "'fa' and 'la' — fruit!" },
        { speaker: "Maya", emoji: "🪁", gu: "દ અને સ — દસ!", latin: "da ane sa — das!", en: "'da' and 'sa' — ten!" },
      ],
      sentences: [
        { promptEn: "Build: house and bus", tiles: ["ઘર", "અને", "બસ"], gu: "ઘર અને બસ", latin: "ghar ane bas" },
        { promptEn: "Build: ten fruits", tiles: ["દસ", "ફળ"], gu: "દસ ફળ", latin: "das fal" },
      ],
    },
    {
      id: "u4-5",
      levelId: 3,
      code: "4.5",
      title: "3-Letter Gujarati Words",
      subtitle: "Read કમળ, મગર, નમન & પવન!",
      icon: "🪷",
      traceChar: "લ",
      reviewItemIds: ["w-ghar", "w-fal"],
      items: [
        WORD_ITEM("w-kamal", "કમળ", "kamal", "lotus", "🪷", "Sound it out: ક + મ + ળ = kamal!", "ક"),
        WORD_ITEM("w-magar", "મગર", "magar", "crocodile", "🐊", "Sound it out: મ + ગ + ર = magar!", "મ"),
        WORD_ITEM("w-naman", "નમન", "naman", "respectful bow", "🙏", "Sound it out: ન + મ + ન = naman!", "ન"),
        WORD_ITEM("w-pavan", "પવન", "pavan", "breeze", "💨", "Sound it out: પ + વ + ન = pavan!", "પ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ક, મ, ળ — કમળ!", latin: "ka, ma, la — kamal!", en: "'ka', 'ma', 'la' — lotus!" },
        { speaker: "Dev", emoji: "🥭", gu: "મ, ગ, ર — મગર!", latin: "ma, ga, ra — magar!", en: "'ma', 'ga', 'ra' — crocodile!" },
        { speaker: "Maya", emoji: "🪁", gu: "ન, મ, ન — નમન!", latin: "na, ma, na — naman!", en: "'na', 'ma', 'na' — bow!" },
      ],
      sentences: [
        { promptEn: "Build: lotus and breeze", tiles: ["કમળ", "અને", "પવન"], gu: "કમળ અને પવન", latin: "kamal ane pavan" },
        { promptEn: "Build: crocodile and lotus", tiles: ["મગર", "અને", "કમળ"], gu: "મગર અને કમળ", latin: "magar ane kamal" },
      ],
    },
    {
      id: "u4-7",
      levelId: 3,
      code: "4.6",
      title: "ક્ષ & જ્ઞ",
      subtitle: "Two letters joined into one: ksha & gya",
      icon: "🍇",
      traceChar: "ક્ષ",
      reviewItemIds: ["c-lla", "c-ha"],
      items: [
        LT_ITEM(
          "c-ksha",
          "ક્ષ",
          "ksha",
          "k + sh joined",
          "Say 'k' and 'sha' together, quickly: 'ksha'.",
          { gu: "દ્રાક્ષ", latin: "draaksh", en: "grapes", emoji: "🍇" }
        ),
        LT_ITEM(
          "c-gya",
          "જ્ઞ",
          "gya",
          "g + ya joined",
          "Two letters joined into one. Just say 'gya'.",
          { gu: "જ્ઞાન", latin: "gyaan", en: "knowledge", emoji: "💡" }
        ),
        WORD_ITEM("w-shikshak", "શિક્ષક", "shikshak", "teacher", "🧑‍🏫", "Find ક્ષ in the middle: shik-shak!", "ક્ષ"),
        WORD_ITEM("w-draaksh", "દ્રાક્ષ", "draaksh", "grapes", "🍇", "Hear ક્ષ at the very end: draaksh!", "ક્ષ"),
        WORD_ITEM("w-gyaan", "જ્ઞાન", "gyaan", "knowledge", "💡", "Starts with જ્ઞ, then a long 'aa': gyaan!", "જ્ઞ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ક્ષ અને જ્ઞ બોલો!", latin: "ksha ane gya bolo!", en: "Say ksha and gya!" },
        { speaker: "Dev", emoji: "🥭", gu: "મને દ્રાક્ષ જોઈએ છે!", latin: "Mane draaksh joie chhe!", en: "I want grapes!" },
        { speaker: "Maya", emoji: "🪁", gu: "આ શિક્ષક છે!", latin: "Aa shikshak chhe!", en: "This is a teacher!" },
      ],
      sentences: [
        { promptEn: "Build: I want grapes", tiles: ["મને", "દ્રાક્ષ", "જોઈએ", "છે"], gu: "મને દ્રાક્ષ જોઈએ છે", latin: "mane draaksh joie chhe" },
        { promptEn: "Build: This is a teacher", tiles: ["આ", "શિક્ષક", "છે"], gu: "આ શિક્ષક છે", latin: "aa shikshak chhe" },
      ],
    },
    {
      id: "u4-6",
      levelId: 3,
      code: "4.7",
      title: "Unit 4 Check",
      subtitle: "Review પ through જ્ઞ + 2 & 3-letter words",
      icon: "🏆",
      isCheck: true,
      traceChar: "પ",
      items: [],
      reviewItemIds: ["c-pa", "c-pha", "c-ba", "c-bha", "c-ma", "c-ra", "c-la", "c-va", "c-sa", "c-ha", "c-ksha", "c-gya", "w-ghar", "w-kamal"],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "શાબાશ! બધા વ્યંજન આવડી ગયા!", latin: "Shabaash! Badhaa vyanjan aavdi gayaa!", en: "Well done! You learned all the consonants!" },
        { speaker: "Dev", emoji: "🥭", gu: "ઘર, બસ અને ફળ!", latin: "Ghar, bas ane fal!", en: "House, bus, and fruit!" },
        { speaker: "Maya", emoji: "🪁", gu: "કમળ અને મગર!", latin: "Kamal ane magar!", en: "Lotus and crocodile!" },
      ],
      sentences: [
        { promptEn: "Build: house and fruit", tiles: ["ઘર", "અને", "ફળ"], gu: "ઘર અને ફળ", latin: "ghar ane fal" },
      ],
    },
  ],
};
