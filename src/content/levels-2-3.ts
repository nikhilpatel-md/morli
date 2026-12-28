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
      title: "દ & ધ",
      subtitle: "Soft teeth d & dh: દડો & ધજા",
      icon: "⚽",
      traceChar: "દ",
      reviewItemIds: ["c-ta", "c-tha", "c-da-ret", "c-dha-ret"],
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
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "દ અને ધ બોલો!", latin: "da ane dha bolo!", en: "Say 'da' and 'dha'!" },
        { speaker: "Dev", emoji: "🥭", gu: "દડો અને ધજા!", latin: "Dado ane dhajaa!", en: "Ball and flag!" },
        { speaker: "Maya", emoji: "🪁", gu: "દ — દડો!", latin: "da — dado!", en: "da — ball!" },
      ],
      sentences: [
        { promptEn: "Build: ball and flag", tiles: ["દડો", "અને", "ધજા"], gu: "દડો અને ધજા", latin: "dado ane dhajaa" },
      ],
    },
    {
      id: "u3-4b",
      levelId: 2,
      code: "3.5",
      title: "ન & First Blends",
      subtitle: "Gentle 'na' + read નટ & જન",
      icon: "🚰",
      traceChar: "ન",
      reviewItemIds: ["c-da", "c-dha", "c-ta-ret", "c-ja"],
      items: [
        LT_ITEM(
          "c-na",
          "ન",
          "na",
          "soft teeth n",
          "Gentle 'na' with your tongue resting behind your top teeth.",
          { gu: "નળ", latin: "nal", en: "faucet", emoji: "🚰" }
        ),
        WORD_ITEM("w-nat", "નટ", "nat", "acrobat", "🤸", "Blend ન (na) + ટ (t) = nat!", "ન"),
        WORD_ITEM("w-jan", "જન", "jan", "people", "👥", "Blend જ (ja) + ન (n) = jan!", "જ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ન — નળ!", latin: "na — nal!", en: "na — faucet!" },
        { speaker: "Dev", emoji: "🥭", gu: "ન અને ટ — નટ!", latin: "na ane ta — nat!", en: "na and ta — acrobat!" },
        { speaker: "Maya", emoji: "🪁", gu: "જ અને ન — જન!", latin: "ja ane na — jan!", en: "ja and na — people!" },
      ],
      sentences: [
        { promptEn: "Build: acrobat and people", tiles: ["નટ", "અને", "જન"], gu: "નટ અને જન", latin: "nat ane jan" },
      ],
    },
    {
      id: "u3-5",
      levelId: 2,
      code: "3.6",
      title: "Home & Treasure Words",
      subtitle: "Read real words built from learned letters!",
      icon: "💰",
      traceChar: "ધ",
      reviewItemIds: ["c-da", "c-dha", "c-na", "w-nat", "w-gaj"],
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
      code: "3.7",
      title: "Unit 3 Mastery Check",
      subtitle: "Review ટ through ન + home words to unlock Unit 4",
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
  subtitle: "2 letters at a time from પ to જ્ઞ + real words",
  badge: "Unit 4",
  color: "#ce82ff",
  bgTint: "#f9f1ff",
  lessons: [
    {
      id: "u4-1",
      levelId: 3,
      code: "4.1",
      title: "પ & ફ",
      subtitle: "Lip sounds: pa & fa",
      icon: "🪁",
      traceChar: "પ",
      reviewItemIds: ["c-na", "c-da", "c-ta", "w-dhan"],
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
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "પ અને ફ બોલો!", latin: "pa ane fa bolo!", en: "Say pa and fa!" },
        { speaker: "Dev", emoji: "🥭", gu: "પ — પતંગ!", latin: "pa — patang!", en: "pa — kite!" },
        { speaker: "Maya", emoji: "🪁", gu: "ફ — ફળ!", latin: "fa — fal!", en: "fa — fruit!" },
      ],
      sentences: [
        { promptEn: "Build: kite and fruit", tiles: ["પતંગ", "અને", "ફળ"], gu: "પતંગ અને ફળ", latin: "patang ane fal" },
      ],
    },
    {
      id: "u4-1b",
      levelId: 3,
      code: "4.2",
      title: "બ & ભ",
      subtitle: "Lip sounds: ba & bha",
      icon: "🚌",
      traceChar: "બ",
      reviewItemIds: ["c-pa", "c-pha", "c-ga", "c-ja"],
      items: [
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
        { speaker: "Morli", emoji: "🦚", gu: "બ અને ભ બોલો!", latin: "ba ane bha bolo!", en: "Say ba and bha!" },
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
      code: "4.3",
      title: "મ & ય",
      subtitle: "Warm sounds: ma & ya",
      icon: "🐊",
      traceChar: "મ",
      reviewItemIds: ["c-pa", "c-ba", "c-bha", "c-na"],
      items: [
        LT_ITEM(
          "c-ma",
          "મ",
          "ma",
          "m sound",
          "Hum gently with closed lips: 'ma'.",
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
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "મ અને ય બોલો!", latin: "ma ane ya bolo!", en: "Say ma and ya!" },
        { speaker: "Dev", emoji: "🥭", gu: "મ — મગર!", latin: "ma — magar!", en: "ma — crocodile!" },
        { speaker: "Maya", emoji: "🪁", gu: "ય — યાદ!", latin: "ya — yaad!", en: "ya — memory!" },
      ],
      sentences: [
        { promptEn: "Build: bus and crocodile", tiles: ["બસ", "અને", "મગર"], gu: "બસ અને મગર", latin: "bas ane magar" },
      ],
    },
    {
      id: "u4-2b",
      levelId: 3,
      code: "4.4",
      title: "ર & લ",
      subtitle: "Flowing sounds: ra & la",
      icon: "🟠",
      traceChar: "ર",
      reviewItemIds: ["c-ma", "c-ya", "c-ba", "c-da"],
      items: [
        LT_ITEM(
          "c-ra",
          "ર",
          "ra",
          "light tapped r",
          "Give one light tap of your tongue behind your teeth: 'ra'.",
          { gu: "રથ", latin: "rath", en: "chariot", emoji: "🛞" }
        ),
        LT_ITEM(
          "c-la",
          "લ",
          "la (front)",
          "light front l sound",
          "Light front 'la' with tongue tip touching the ridge behind top teeth.",
          { gu: "લાડુ", latin: "laadu", en: "ladoo", emoji: "🟠" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ર અને લ બોલો!", latin: "ra ane la bolo!", en: "Say ra and la!" },
        { speaker: "Dev", emoji: "🥭", gu: "મગર અને રથ!", latin: "Magar ane rath!", en: "Crocodile and chariot!" },
        { speaker: "Maya", emoji: "🪁", gu: "લાડુ!", latin: "Laadu!", en: "Ladoo!" },
      ],
      sentences: [
        { promptEn: "Build: chariot and ladoo", tiles: ["રથ", "અને", "લાડુ"], gu: "રથ અને લાડુ", latin: "rath ane laadu" },
      ],
    },
    {
      id: "u4-3",
      levelId: 3,
      code: "4.5",
      title: "વ & શ",
      subtitle: "Nature sounds: va & sha",
      icon: "🌳",
      traceChar: "વ",
      reviewItemIds: ["c-ma", "c-ra", "c-la", "c-pa"],
      items: [
        LT_ITEM(
          "c-va",
          "વ",
          "va",
          "soft v/w sound",
          "Gentle 'va' with top teeth lightly touching bottom lip.",
          { gu: "વડ", latin: "vad", en: "banyan tree", emoji: "🌳" }
        ),
        LT_ITEM(
          "c-sha",
          "શ",
          "sha",
          "soft sh sound",
          "Soft 'sha' like saying 'shh' gently.",
          { gu: "શંખ", latin: "shankh", en: "conch shell", emoji: "🐚" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "વ અને શ બોલો!", latin: "va ane sha bolo!", en: "Say va and sha!" },
        { speaker: "Dev", emoji: "🥭", gu: "વ — વડ!", latin: "va — vad!", en: "va — banyan tree!" },
        { speaker: "Maya", emoji: "🪁", gu: "શ — શંખ!", latin: "sha — shankh!", en: "sha — conch shell!" },
      ],
      sentences: [
        { promptEn: "Build: banyan tree and conch shell", tiles: ["વડ", "અને", "શંખ"], gu: "વડ અને શંખ", latin: "vad ane shankh" },
      ],
    },
    {
      id: "u4-3b",
      levelId: 3,
      code: "4.6",
      title: "સ & હ",
      subtitle: "Sunny sounds: sa & ha",
      icon: "☀️",
      traceChar: "સ",
      reviewItemIds: ["c-va", "c-sha", "c-ra", "c-ba"],
      items: [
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
          "Warm, happy breath 'ha' like a laugh!",
          { gu: "હસ", latin: "has", en: "smile", emoji: "😊" }
        ),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "સ અને હ બોલો!", latin: "sa ane ha bolo!", en: "Say sa and ha!" },
        { speaker: "Dev", emoji: "🥭", gu: "સૂરજ!", latin: "Sooraj!", en: "Sun!" },
        { speaker: "Maya", emoji: "🪁", gu: "હસ!", latin: "Has!", en: "Smile!" },
      ],
      sentences: [
        { promptEn: "Build: sun and banyan tree", tiles: ["સૂરજ", "અને", "વડ"], gu: "સૂરજ અને વડ", latin: "sooraj ane vad" },
      ],
    },
    {
      id: "u4-3c",
      levelId: 3,
      code: "4.7",
      title: "ળ & Word Blends",
      subtitle: "Curled-back La + read જળ & નળ",
      icon: "💧",
      traceChar: "ળ",
      reviewItemIds: ["c-sa", "c-ha", "c-la", "c-na"],
      items: [
        LT_ITEM(
          "c-lla",
          "ળ",
          "La (curl)",
          "curled-back L (special)",
          "Curl your tongue tip back and flick forward: Gujarat's special 'La'!",
          { gu: "ફળ", latin: "fal", en: "fruit", emoji: "🍎" }
        ),
        WORD_ITEM("w-jal", "જળ", "jal", "water", "💧", "Blend જ (ja) + ળ (La) = jal!", "ળ"),
        WORD_ITEM("w-nal", "નળ", "nal", "faucet", "🚰", "Blend ન (na) + ળ (La) = nal!", "ન"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ળ — ફળ!", latin: "La — fal!", en: "La — fruit!" },
        { speaker: "Dev", emoji: "🥭", gu: "જ અને ળ — જળ!", latin: "ja ane La — jal!", en: "ja and La — water!" },
        { speaker: "Maya", emoji: "🪁", gu: "ન અને ળ — નળ!", latin: "na ane La — nal!", en: "na and La — faucet!" },
      ],
      sentences: [
        { promptEn: "Build: water and fruit", tiles: ["જળ", "અને", "ફળ"], gu: "જળ અને ફળ", latin: "jal ane fal" },
      ],
    },
    {
      id: "u4-4",
      levelId: 3,
      code: "4.8",
      title: "2-Letter Nature Words",
      subtitle: "Read ઘર, ફળ, બસ, દસ & વડ!",
      icon: "🏠",
      traceChar: "ઘ",
      reviewItemIds: ["c-gha", "c-ra", "c-sa", "w-jal", "w-nal"],
      items: [
        WORD_ITEM("w-ghar", "ઘર", "ghar", "house", "🏠", "Blend ઘ (gha) + ર (r) = ghar!", "ઘ"),
        WORD_ITEM("w-fal", "ફળ", "fal", "fruit", "🍎", "Blend ફ (fa) + ળ (l) = fal!", "ફ"),
        WORD_ITEM("w-bas", "બસ", "bas", "bus", "🚌", "Blend બ (ba) + સ (s) = bas!", "બ"),
        WORD_ITEM("w-das", "દસ", "das", "ten", "🔟", "Blend દ (da) + સ (s) = das!", "દ"),
        WORD_ITEM("w-vad", "વડ", "vad", "banyan tree", "🌳", "Blend વ (va) + ડ (d) = vad!", "વ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ઘ અને ર — ઘર!", latin: "gha ane ra — ghar!", en: "'gha' and 'ra' — house!" },
        { speaker: "Dev", emoji: "🥭", gu: "ફ અને ળ — ફળ!", latin: "fa ane La — fal!", en: "'fa' and 'La' — fruit!" },
        { speaker: "Maya", emoji: "🪁", gu: "બ અને સ — બસ!", latin: "ba ane sa — bas!", en: "'ba' and 'sa' — bus!" },
      ],
      sentences: [
        { promptEn: "Build: house and banyan tree", tiles: ["ઘર", "અને", "વડ"], gu: "ઘર અને વડ", latin: "ghar ane vad" },
        { promptEn: "Build: ten fruits", tiles: ["દસ", "ફળ"], gu: "દસ ફળ", latin: "das fal" },
      ],
    },
    {
      id: "u4-5",
      levelId: 3,
      code: "4.9",
      title: "3-Letter Gujarati Words",
      subtitle: "Read કમળ, મગર, નમન & પવન!",
      icon: "🪷",
      traceChar: "ક",
      reviewItemIds: ["w-ghar", "w-fal", "w-bas", "w-dhan"],
      items: [
        WORD_ITEM("w-kamal", "કમળ", "kamal", "lotus", "🪷", "Sound it out: ક + મ + ળ = kamal!", "ક"),
        WORD_ITEM("w-magar", "મગર", "magar", "crocodile", "🐊", "Sound it out: મ + ગ + ર = magar!", "મ"),
        WORD_ITEM("w-naman", "નમન", "naman", "respectful bow", "🙏", "Sound it out: ન + મ + ન = naman!", "ન"),
        WORD_ITEM("w-pavan", "પવન", "pavan", "breeze", "💨", "Sound it out: પ + વ + ન = pavan!", "પ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ક, મ, ળ — કમળ!", latin: "ka, ma, La — kamal!", en: "ka, ma, La — lotus!" },
        { speaker: "Dev", emoji: "🥭", gu: "મ, ગ, ર — મગર!", latin: "ma, ga, ra — magar!", en: "ma, ga, ra — crocodile!" },
        { speaker: "Maya", emoji: "🪁", gu: "પ, વ, ન — પવન!", latin: "pa, va, na — pavan!", en: "pa, va, na — breeze!" },
      ],
      sentences: [
        { promptEn: "Build: lotus and breeze", tiles: ["કમળ", "અને", "પવન"], gu: "કમળ અને પવન", latin: "kamal ane pavan" },
        { promptEn: "Build: house and lotus", tiles: ["ઘર", "અને", "કમળ"], gu: "ઘર અને કમળ", latin: "ghar ane kamal" },
      ],
    },
    {
      id: "u4-7",
      levelId: 3,
      code: "4.10",
      title: "ક્ષ & જ્ઞ",
      subtitle: "Halant ્ & two letters joined into one: ksha & gya",
      icon: "💡",
      traceChar: "ક્ષ",
      reviewItemIds: ["c-lla", "c-ha", "w-kamal", "w-naman"],
      explanations: [
        {
          id: "exp-halant-conjunct",
          badge: "How It Works",
          title: "Halant (્) & Joined Letters",
          body: "A tiny slant mark (્) called a halant silences the 'a' sound so two consonants can snap together into one team letter!",
          tip: "ક્ + ષ = ક્ષ (ksha)  ·  જ્ + ઞ = જ્ઞ (gya)",
          examples: [
            { gu: "ક્ષ", latin: "ksha", en: "k + sh team", emoji: "🔤" },
            { gu: "જ્ઞ", latin: "gya", en: "g + ya team", emoji: "💡" },
            { gu: "અક્ષર", latin: "akshar", en: "letter", emoji: "✨" },
          ],
        },
      ],
      spellingGrammar: [
        {
          id: "sg-u4-conjunct",
          kind: "spelling-pick",
          promptEn: "Pick the right spelling for 'letter' (akshar):",
          sayGu: "અક્ષર",
          options: [
            { gu: "અક્ષર", latin: "akshar", en: "correct" },
            { gu: "અકસર", latin: "akasar", en: "missing ક્ષ" },
          ],
          correctIndex: 0,
          explanation: "અક્ષર uses the joined letter ક્ષ (ksha) in the middle!",
        },
      ],
      items: [
        LT_ITEM(
          "c-ksha",
          "ક્ષ",
          "ksha",
          "k + sh blend",
          "Say 'k' and 'sh' together in one quick beat: 'ksha'.",
          { gu: "અક્ષર", latin: "akshar", en: "letter", emoji: "🔤" }
        ),
        LT_ITEM(
          "c-gya",
          "જ્ઞ",
          "gya",
          "g + ya blend",
          "Smooth 'gya' like in 'gyaan' (knowledge).",
          { gu: "જ્ઞાન", latin: "gyaan", en: "knowledge", emoji: "💡" }
        ),
        WORD_ITEM("w-shikshak", "શિક્ષક", "shikshak", "teacher", "🧑‍🏫", "Find ક્ષ in the middle: shik-shak!", "ક્ષ"),
        WORD_ITEM("w-draaksh", "દ્રાક્ષ", "draaksh", "grapes", "🍇", "Hear ક્ષ at the very end: draaksh!", "ક્ષ"),
        WORD_ITEM("w-gyaan", "જ્ઞાન", "gyaan", "knowledge", "💡", "Starts with જ્ઞ, then a long 'aa': gyaan!", "જ્ઞ"),
      ],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "ક્ષ અને જ્ઞ બોલો!", latin: "ksha ane gya bolo!", en: "Say ksha and gya!" },
        { speaker: "Dev", emoji: "🥭", gu: "શિક્ષક જ્ઞાન આપે!", latin: "Shikshak gyaan aape!", en: "The teacher shares knowledge!" },
        { speaker: "Maya", emoji: "🪁", gu: "દ્રાક્ષ!", latin: "Draaksh!", en: "Grapes!" },
      ],
      sentences: [
        { promptEn: "Build: teacher and knowledge", tiles: ["શિક્ષક", "અને", "જ્ઞાન"], gu: "શિક્ષક અને જ્ઞાન", latin: "shikshak ane gyaan" },
        { promptEn: "Build: fruit and grapes", tiles: ["ફળ", "અને", "દ્રાક્ષ"], gu: "ફળ અને દ્રાક્ષ", latin: "fal ane draaksh" },
      ],
    },
    {
      id: "u4-6",
      levelId: 3,
      code: "4.11",
      title: "Unit 4 Mastery Check",
      subtitle: "Review પ through જ્ઞ + words to unlock Unit 5",
      icon: "🏆",
      isCheck: true,
      traceChar: "પ",
      items: [],
      reviewItemIds: ["c-pa", "c-pha", "c-ba", "c-bha", "c-ma", "c-ra", "c-la", "c-va", "c-sa", "c-ha", "c-ksha", "c-gya", "w-ghar", "w-kamal"],
      dialogue: [
        { speaker: "Morli", emoji: "🦚", gu: "વાહ! હવે તમને બધા વ્યંજન આવડી ગયા!", latin: "Vaah! Have tamne badhaa vyanjan aavdee gayaa!", en: "Wow! Now you know all the consonants!" },
        { speaker: "Dev", emoji: "🥭", gu: "ઘર, કમળ અને પવન!", latin: "Ghar, kamal ane pavan!", en: "House, lotus, and breeze!" },
        { speaker: "Maya", emoji: "🪁", gu: "હવે માત્રા શીખીએ!", latin: "Have maatraa sheekhee-e!", en: "Now let's learn vowel signs!" },
      ],
      sentences: [
        { promptEn: "Build: bus and house", tiles: ["બસ", "અને", "ઘર"], gu: "બસ અને ઘર", latin: "bas ane ghar" },
      ],
    },
  ],
};
