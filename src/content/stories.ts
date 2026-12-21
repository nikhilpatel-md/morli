import { LEVEL_0, LEVEL_1 } from "./levels-0-1";
import { LEVEL_2, LEVEL_3 } from "./levels-2-3";
import { LEVEL_4, LEVEL_5 } from "./levels-4-5";
import { isYoungTrack, type KidId, type Level, type SentenceTask, type Story, type StoryWordToken, type TeachItem, type UnitGameMeta } from "./types";

const tok = (
  gu: string,
  latin: string,
  en: string,
  emoji?: string,
  punct?: string
): StoryWordToken => ({
  gu,
  latin,
  en,
  ...(emoji ? { emoji } : {}),
  ...(punct ? { punct } : {}),
});

const LEVELS_REF: Level[] = [LEVEL_0, LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5];

/**
 * 6 interactive tap-the-word Gujarati stories aligned with Morli v5's 6 Letters-First units.
 * Every Gujarati word token is strictly taught in its unit or an earlier unit.
 * 100% vegetarian BAPS family themes, zero copyrighted characters.
 */
export const STORIES: Story[] = [
  {
    id: "story-u1",
    levelId: 0,
    title: "Anaar and Oont",
    titleGu: "અનાર અને ઊંટ",
    subtitle: "Tap the Unit 1 vowel words as Morli meets a friendly camel",
    icon: "🐫",
    badge: "Unit 1 Story",
    lines: [
      {
        id: "u1-l1",
        speaker: "Morli",
        emoji: "🦚",
        gu: "એક ઊંટ અને એક ઉંદર!",
        latin: "Ek oont ane ek undar!",
        en: "One camel and one mouse!",
        tokens: [
          tok("એક", "ek", "one", "1️⃣"),
          tok("ઊંટ", "oont", "camel", "🐫"),
          tok("અને", "ane", "and"),
          tok("એક", "ek", "one", "1️⃣"),
          tok("ઉંદર", "undar", "mouse", "🐭", "!"),
        ],
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the word that starts with long ઊ (camel)!",
          targetWordGu: "ઊંટ",
          explanation: "ઊંટ (oont) starts with long ઊ and means camel!",
        },
      },
      {
        id: "u1-l2",
        speaker: "Dev",
        emoji: "🥭",
        gu: "એક અનાર અને એક ઓશીકું!",
        latin: "Ek anaar ane ek oshiku!",
        en: "One pomegranate and one pillow!",
        tokens: [
          tok("એક", "ek", "one", "1️⃣"),
          tok("અનાર", "anaar", "pomegranate", "🔴"),
          tok("અને", "ane", "and"),
          tok("એક", "ek", "one", "1️⃣"),
          tok("ઓશીકું", "oshiku", "pillow", "🛏️", "!"),
        ],
      },
      {
        id: "u1-l3",
        speaker: "Maya",
        emoji: "🪁",
        gu: "ઇમારત અને ઈંટ બોલો!",
        latin: "Imaarat ane eent bolo!",
        en: "Say building and brick!",
        tokens: [
          tok("ઇમારત", "imaarat", "building", "🏢"),
          tok("અને", "ane", "and"),
          tok("ઈંટ", "eent", "brick", "🧱"),
          tok("બોલો", "bolo", "say it", "🗣️", "!"),
        ],
        checkAfter: {
          kind: "pick",
          promptEn: "Which word starts with short ઇ (building)?",
          options: [
            { label: "Building", gu: "ઇમારત", emoji: "🏢" },
            { label: "Pillow", gu: "ઓશીકું", emoji: "🛏️" },
            { label: "Camel", gu: "ઊંટ", emoji: "🐫" },
          ],
          correctIndex: 0,
          explanation: "ઇમારત (imaarat) starts with short ઇ and means building!",
        },
      },
      {
        id: "u1-l4",
        speaker: "Morli",
        emoji: "🦚",
        gu: "શાબાશ! આભાર ઊંટ અને ઉંદર!",
        latin: "Shabaash! Aabhaar oont ane undar!",
        en: "Well done! Thank you camel and mouse!",
        tokens: [
          tok("શાબાશ", "shabaash", "well done", "🌟", "!"),
          tok("આભાર", "aabhaar", "thank you", "🙏"),
          tok("ઊંટ", "oont", "camel", "🐫"),
          tok("અને", "ane", "and"),
          tok("ઉંદર", "undar", "mouse", "🐭", "!"),
        ],
      },
    ],
    matchPairs: [
      { gu: "અનાર", latin: "anaar", en: "pomegranate", emoji: "🔴" },
      { gu: "આભાર", latin: "aabhaar", en: "thank you", emoji: "🙏" },
      { gu: "ઉંદર", latin: "undar", en: "mouse", emoji: "🐭" },
      { gu: "ઊંટ", latin: "oont", en: "camel", emoji: "🐫" },
    ],
  },
  {
    id: "story-u2",
    levelId: 1,
    title: "Gaj and the Lotus",
    titleGu: "ગજ અને કમળ",
    subtitle: "Practice Unit 2 consonants and 2-letter words",
    icon: "🪷",
    badge: "Unit 2 Story",
    lines: [
      {
        id: "u2-l1",
        speaker: "Morli",
        emoji: "🦚",
        gu: "એક ગજ અને એક ઝાડ!",
        latin: "Ek gaj ane ek jhaad!",
        en: "One elephant and one tree!",
        tokens: [
          tok("એક", "ek", "one", "1️⃣"),
          tok("ગજ", "gaj", "elephant", "🐘"),
          tok("અને", "ane", "and"),
          tok("એક", "ek", "one", "1️⃣"),
          tok("ઝાડ", "jhaad", "tree", "🌳", "!"),
        ],
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the 2-letter word for elephant!",
          targetWordGu: "ગજ",
          explanation: "ગ + જ = ગજ (gaj) means elephant!",
        },
      },
      {
        id: "u2-l2",
        speaker: "Dev",
        emoji: "🥭",
        gu: "કમળ અને જગ બોલો!",
        latin: "Kamal ane jag bolo!",
        en: "Say lotus and jug!",
        tokens: [
          tok("કમળ", "kamal", "lotus", "🪷"),
          tok("અને", "ane", "and"),
          tok("જગ", "jag", "jug", "🫗"),
          tok("બોલો", "bolo", "say it", "🗣️", "!"),
        ],
      },
      {
        id: "u2-l3",
        speaker: "Maya",
        emoji: "🪁",
        gu: "ઘર, છત્રી અને ખમણ!",
        latin: "Ghar, chhatri ane khaman!",
        en: "House, umbrella, and khaman!",
        tokens: [
          tok("ઘર", "ghar", "house", "🏠", ","),
          tok("છત્રી", "chhatri", "umbrella", "☂️"),
          tok("અને", "ane", "and"),
          tok("ખમણ", "khaman", "khaman snack", "🟨", "!"),
        ],
        checkAfter: {
          kind: "pick",
          promptEn: "Which yummy Gujarati snack starts with ખ?",
          options: [
            { label: "Khaman", gu: "ખમણ", emoji: "🟨" },
            { label: "Jug", gu: "જગ", emoji: "🫗" },
            { label: "Tree", gu: "ઝાડ", emoji: "🌳" },
          ],
          correctIndex: 0,
          explanation: "ખમણ (khaman) starts with ખ and is a favorite Gujarati snack!",
        },
      },
      {
        id: "u2-l4",
        speaker: "Morli",
        emoji: "🦚",
        gu: "વાહ! ખગ અને ગજ, શાબાશ!",
        latin: "Vaah! Khag ane gaj, shabaash!",
        en: "Wow! Bird and elephant, well done!",
        tokens: [
          tok("વાહ", "vaah", "wow", "✨", "!"),
          tok("ખગ", "khag", "bird", "🐦"),
          tok("અને", "ane", "and"),
          tok("ગજ", "gaj", "elephant", "🐘", ","),
          tok("શાબાશ", "shabaash", "well done", "🌟", "!"),
        ],
      },
    ],
    matchPairs: [
      { gu: "કમળ", latin: "kamal", en: "lotus", emoji: "🪷" },
      { gu: "ગજ", latin: "gaj", en: "elephant", emoji: "🐘" },
      { gu: "જગ", latin: "jag", en: "jug", emoji: "🫗" },
      { gu: "છત્રી", latin: "chhatri", en: "umbrella", emoji: "☂️" },
    ],
  },
  {
    id: "story-u3",
    levelId: 2,
    title: "Drum and Ball",
    titleGu: "ઢોલ અને દડો",
    subtitle: "Practice Unit 3 consonants ટ through ન",
    icon: "🥁",
    badge: "Unit 3 Story",
    lines: [
      {
        id: "u3-l1",
        speaker: "Maya",
        emoji: "🪁",
        gu: "ડબ્બો, દડો અને ઢોલ!",
        latin: "Dabbo, dado ane dhol!",
        en: "Box, ball, and drum!",
        tokens: [
          tok("ડબ્બો", "dabbo", "box", "📦", ","),
          tok("દડો", "dado", "ball", "⚽"),
          tok("અને", "ane", "and"),
          tok("ઢોલ", "dhol", "drum", "🥁", "!"),
        ],
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the word for drum (starts with ઢ)!",
          targetWordGu: "ઢોલ",
          explanation: "ઢોલ (dhol) starts with ઢ and means drum!",
        },
      },
      {
        id: "u3-l2",
        speaker: "Dev",
        emoji: "🥭",
        gu: "થાળી અને ઠંડું ટમેટું!",
        latin: "Thaali ane thandu tametu!",
        en: "Plate and cool tomato!",
        tokens: [
          tok("થાળી", "thaali", "plate", "🍽️"),
          tok("અને", "ane", "and"),
          tok("ઠંડું", "thandu", "cool", "🧊"),
          tok("ટમેટું", "tametu", "tomato", "🍅", "!"),
        ],
      },
      {
        id: "u3-l3",
        speaker: "Morli",
        emoji: "🦚",
        gu: "તારો અને ધજા બોલો!",
        latin: "Taaro ane dhajaa bolo!",
        en: "Say star and flag!",
        tokens: [
          tok("તારો", "taaro", "star", "⭐"),
          tok("અને", "ane", "and"),
          tok("ધજા", "dhajaa", "flag", "🚩"),
          tok("બોલો", "bolo", "say it", "🗣️", "!"),
        ],
        checkAfter: {
          kind: "pick",
          promptEn: "What two words did Morli ask you to say?",
          options: [
            { label: "Star and flag", gu: "તારો અને ધજા", emoji: "⭐" },
            { label: "Box and faucet", gu: "ડબ્બો અને નળ", emoji: "📦" },
            { label: "Tomato and plate", gu: "ટમેટું અને થાળી", emoji: "🍅" },
          ],
          correctIndex: 0,
          explanation: "તારો (star) અને ધજા (flag)!",
        },
      },
      {
        id: "u3-l4",
        speaker: "Maya",
        emoji: "🪁",
        gu: "ધન, કનક અને નળ — ખૂબ સરસ!",
        latin: "Dhan, kanak ane nal — khoob saras!",
        en: "Treasure, gold, and faucet — very good!",
        tokens: [
          tok("ધન", "dhan", "treasure", "💰", ","),
          tok("કનક", "kanak", "gold", "✨"),
          tok("અને", "ane", "and"),
          tok("નળ", "nal", "faucet", "🚰"),
          tok("ખૂબ", "khoob", "very"),
          tok("સરસ", "saras", "good", "🌟", "!"),
        ],
      },
    ],
    matchPairs: [
      { gu: "ટમેટું", latin: "tametu", en: "tomato", emoji: "🍅" },
      { gu: "ઢોલ", latin: "dhol", en: "drum", emoji: "🥁" },
      { gu: "તારો", latin: "taaro", en: "star", emoji: "⭐" },
      { gu: "દડો", latin: "dado", en: "ball", emoji: "⚽" },
    ],
  },
  {
    id: "story-u4",
    levelId: 3,
    title: "Sunny Banyan Park",
    titleGu: "વડ અને સૂરજ",
    subtitle: "Read real 2 & 3-letter words in a sunny park!",
    icon: "☀️",
    badge: "Unit 4 Story",
    lines: [
      {
        id: "u4-l1",
        speaker: "Morli",
        emoji: "🦚",
        gu: "ઘર અને બસ બોલો!",
        latin: "Ghar ane bas bolo!",
        en: "Say house and bus!",
        tokens: [
          tok("ઘર", "ghar", "house", "🏠"),
          tok("અને", "ane", "and"),
          tok("બસ", "bas", "bus", "🚌"),
          tok("બોલો", "bolo", "say it", "🗣️", "!"),
        ],
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the 2-letter word for house!",
          targetWordGu: "ઘર",
          explanation: "ઘ + ર = ઘર (ghar) means house!",
        },
      },
      {
        id: "u4-l2",
        speaker: "Dev",
        emoji: "🥭",
        gu: "વડ અને દસ ફળ!",
        latin: "Vad ane das fal!",
        en: "Banyan tree and ten fruits!",
        tokens: [
          tok("વડ", "vad", "banyan tree", "🌳"),
          tok("અને", "ane", "and"),
          tok("દસ", "das", "ten", "🔟"),
          tok("ફળ", "fal", "fruit", "🍎", "!"),
        ],
      },
      {
        id: "u4-l3",
        speaker: "Maya",
        emoji: "🪁",
        gu: "કમળ, મગર અને પવન!",
        latin: "Kamal, magar ane pavan!",
        en: "Lotus, crocodile, and breeze!",
        tokens: [
          tok("કમળ", "kamal", "lotus", "🪷", ","),
          tok("મગર", "magar", "crocodile", "🐊"),
          tok("અને", "ane", "and"),
          tok("પવન", "pavan", "breeze", "💨", "!"),
        ],
        checkAfter: {
          kind: "pick",
          promptEn: "Which 3-letter animal did Maya read?",
          options: [
            { label: "Crocodile", gu: "મગર", emoji: "🐊" },
            { label: "Kite", gu: "પતંગ", emoji: "🪁" },
            { label: "Chariot", gu: "રથ", emoji: "🛞" },
          ],
          correctIndex: 0,
          explanation: "મ + ગ + ર = મગર (magar) means crocodile!",
        },
      },
      {
        id: "u4-l4",
        speaker: "Morli",
        emoji: "🦚",
        gu: "સૂરજ, પતંગ અને ભજન — શાબાશ!",
        latin: "Sooraj, patang ane bhajan — shabaash!",
        en: "Sun, kite, and bhajan — well done!",
        tokens: [
          tok("સૂરજ", "sooraj", "sun", "☀️", ","),
          tok("પતંગ", "patang", "kite", "🪁"),
          tok("અને", "ane", "and"),
          tok("ભજન", "bhajan", "bhajan", "🎵"),
          tok("શાબાશ", "shabaash", "well done", "🌟", "!"),
        ],
      },
    ],
    matchPairs: [
      { gu: "ઘર", latin: "ghar", en: "house", emoji: "🏠" },
      { gu: "ફળ", latin: "fal", en: "fruit", emoji: "🍎" },
      { gu: "કમળ", latin: "kamal", en: "lotus", emoji: "🪷" },
      { gu: "મગર", latin: "magar", en: "crocodile", emoji: "🐊" },
    ],
  },
  {
    id: "story-u5",
    levelId: 4,
    title: "Dada's Mango Garden",
    titleGu: "દાદા અને કેરી",
    subtitle: "Read blended matra words with Dada, Baa & Morli!",
    icon: "🥭",
    badge: "Unit 5 Story",
    lines: [
      {
        id: "u5-l1",
        speaker: "Maya",
        emoji: "🪁",
        gu: "દાદા ઘરે છે અને મામા ગાડી લાવ્યા!",
        latin: "Daadaa ghare chhe ane maamaa gaadi laavyaa!",
        en: "Grandpa is home and uncle brought the car!",
        tokens: [
          tok("દાદા", "daadaa", "grandpa", "👴"),
          tok("ઘરે", "ghare", "at home", "🏠"),
          tok("છે", "chhe", "is"),
          tok("અને", "ane", "and"),
          tok("મામા", "maamaa", "mom's brother", "👨"),
          tok("ગાડી", "gaadi", "car", "🚗"),
          tok("લાવ્યા", "laavyaa", "brought", undefined, "!"),
        ],
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the matra word for grandpa!",
          targetWordGu: "દાદા",
          explanation: "દ + ા + દ + ા = દાદા (daadaa) means grandpa!",
        },
      },
      {
        id: "u5-l2",
        speaker: "Dev",
        emoji: "🥭",
        gu: "એક મોર અને ફૂલ સરસ છે!",
        latin: "Ek mor ane phool saras chhe!",
        en: "One peacock and the flower is nice!",
        tokens: [
          tok("એક", "ek", "one", "1️⃣"),
          tok("મોર", "mor", "peacock", "🦚"),
          tok("અને", "ane", "and"),
          tok("ફૂલ", "phool", "flower", "🌸"),
          tok("સરસ", "saras", "nice", "✨"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
      },
      {
        id: "u5-l3",
        speaker: "Baa",
        emoji: "👵",
        gu: "બા રોટલી અને શાક બનાવે છે!",
        latin: "Baa rotli ane shaak banaave chhe!",
        en: "Baa makes rotli and veggie curry!",
        tokens: [
          tok("બા", "baa", "grandma", "👵"),
          tok("રોટલી", "rotli", "rotli", "🫓"),
          tok("અને", "ane", "and"),
          tok("શાક", "shaak", "veggie curry", "🥘"),
          tok("બનાવે", "banaave", "makes"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        checkAfter: {
          kind: "pick",
          promptEn: "What is Baa making?",
          options: [
            { label: "Rotli and veggie curry", gu: "રોટલી અને શાક", emoji: "🫓" },
            { label: "Bus and car", gu: "બસ અને ગાડી", emoji: "🚌" },
            { label: "Drum and ball", gu: "ઢોલ અને દડો", emoji: "🥁" },
          ],
          correctIndex: 0,
          explanation: "બા રોટલી અને શાક બનાવે છે — Baa makes rotli and veggie curry!",
        },
      },
      {
        id: "u5-l4",
        speaker: "Dev",
        emoji: "🥭",
        gu: "પાણી, દૂધ, લાડુ અને કેરી!",
        latin: "Paani, doodh, laadu ane keri!",
        en: "Water, milk, ladoo, and mango!",
        tokens: [
          tok("પાણી", "paani", "water", "💧", ","),
          tok("દૂધ", "doodh", "milk", "🥛", ","),
          tok("લાડુ", "laadu", "ladoo", "🟠"),
          tok("અને", "ane", "and"),
          tok("કેરી", "keri", "mango", "🥭", "!"),
        ],
      },
    ],
    matchPairs: [
      { gu: "દાદા", latin: "daadaa", en: "grandpa", emoji: "👴" },
      { gu: "પાણી", latin: "paani", en: "water", emoji: "💧" },
      { gu: "કેરી", latin: "keri", en: "mango", emoji: "🥭" },
      { gu: "મોર", latin: "mor", en: "peacock", emoji: "🦚" },
    ],
  },
  {
    id: "story-u6",
    levelId: 5,
    title: "Sunday at Dada's House",
    titleGu: "દાદા ઘરે છે",
    subtitle: "Put all your Gujarati together in a warm family story!",
    icon: "🏡",
    badge: "Unit 6 Story",
    lines: [
      {
        id: "u6-l1",
        speaker: "Maya",
        emoji: "🪁",
        gu: "જય સ્વામિનારાયણ દાદા! કેમ છો?",
        latin: "Jai Swaminarayan Daadaa! Kem chho?",
        en: "Jai Swaminarayan Grandpa! How are you?",
        tokens: [
          tok("જય", "Jai", "Hail / victory", "🙏"),
          tok("સ્વામિનારાયણ", "Swaminarayan", "Swaminarayan", "🙏"),
          tok("દાદા", "Daadaa", "Grandpa", "👴", "!"),
          tok("કેમ", "kem", "how"),
          tok("છો", "chho", "are you", undefined, "?"),
        ],
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the word 'કેમ' (how) in Maya's greeting!",
          targetWordGu: "કેમ",
          explanation: "કેમ છો? (Kem chho?) means 'How are you?'",
        },
      },
      {
        id: "u6-l2",
        speaker: "Dada",
        emoji: "👴",
        gu: "આવો! હું મજામાં છું.",
        latin: "Aavo! Hu majaamaa chhu.",
        en: "Come in! I am doing great.",
        tokens: [
          tok("આવો", "aavo", "please come in", "🚪", "!"),
          tok("હું", "hu", "I"),
          tok("મજામાં", "majaamaa", "doing great", "🌟"),
          tok("છું", "chhu", "am", undefined, "."),
        ],
      },
      {
        id: "u6-l3",
        speaker: "Dev",
        emoji: "🥭",
        gu: "બા, મને કેરી અને લાડુ ભાવે છે!",
        latin: "Baa, mane keri ane laadu bhaave chhe!",
        en: "Baa, I like mango and ladoo!",
        tokens: [
          tok("બા", "Baa", "Grandma", "👵", ","),
          tok("મને", "mane", "to me / I"),
          tok("કેરી", "keri", "mango", "🥭"),
          tok("અને", "ane", "and"),
          tok("લાડુ", "laadu", "ladoo", "🟠"),
          tok("ભાવે", "bhaave", "like", "💛"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        checkAfter: {
          kind: "pick",
          promptEn: "What two treats does Dev love?",
          options: [
            { label: "Mango and ladoo", gu: "કેરી અને લાડુ", emoji: "🥭" },
            { label: "Water and milk", gu: "પાણી અને દૂધ", emoji: "🥛" },
            { label: "Bus and car", gu: "બસ અને ગાડી", emoji: "🚌" },
          ],
          correctIndex: 0,
          explanation: "મને કેરી અને લાડુ ભાવે છે — Dev loves mango and ladoo!",
        },
      },
      {
        id: "u6-l4",
        speaker: "Morli",
        emoji: "🦚",
        gu: "ચાલો રમીએ! આભાર, ફરી મળીશું!",
        latin: "Chaalo ramee-e! Aabhaar, fari malishu!",
        en: "Let's play! Thank you, see you again!",
        tokens: [
          tok("ચાલો", "chaalo", "let's go", "🚶"),
          tok("રમીએ", "ramee-e", "play", "⚽", "!"),
          tok("આભાર", "aabhaar", "thank you", "🙏", ","),
          tok("ફરી", "fari", "again"),
          tok("મળીશું", "malishu", "we will meet", "👋", "!"),
        ],
      },
    ],
    matchPairs: [
      { gu: "કેમ છો?", latin: "kem chho?", en: "How are you?", emoji: "😊" },
      { gu: "મજામાં", latin: "majaamaa", en: "I am great", emoji: "🌟" },
      { gu: "ચાલો રમીએ", latin: "chaalo ramee-e", en: "Let's play!", emoji: "⚽" },
      { gu: "ફરી મળીશું", latin: "fari malishu", en: "See you again!", emoji: "👋" },
    ],
  },
];

export const STORY_BY_ID: Record<string, Story> = Object.fromEntries(
  STORIES.map((s) => [s.id, s])
);

export const STORY_BY_LEVEL: Record<number, Story> = Object.fromEntries(
  STORIES.map((s) => [s.levelId, s])
);

/**
 * 6 End-of-Unit Games rotating across 3 Duolingo-ABC-style game types:
 *  - Unit 1 & 4: Match Pairs (tap Gujarati <-> sound/picture)
 *  - Unit 2 & 5: Sound Pop (hear Chirp 3 HD -> pop the matching bubble)
 *  - Unit 3 & 6: Word & Phrase Builder (build Gujarati words & phrases from tiles)
 */
export const UNIT_GAMES: UnitGameMeta[] = [
  {
    id: "game-u1",
    levelId: 0,
    kind: "match-pairs",
    title: "Vowel Match Pairs",
    subtitle: "Match Unit 1 vowels to their sounds & pictures",
    icon: "🎯",
  },
  {
    id: "game-u2",
    levelId: 1,
    kind: "sound-pop",
    title: "Consonant Sound Pop",
    subtitle: "Hear the sound and pop the matching Gujarati bubble",
    icon: "🫧",
  },
  {
    id: "game-u3",
    levelId: 2,
    kind: "word-builder",
    title: "Word Builder",
    subtitle: "Tap Gujarati tiles in order to build Unit 3 phrases",
    icon: "🧩",
  },
  {
    id: "game-u4",
    levelId: 3,
    kind: "match-pairs",
    title: "Nature Match Pairs",
    subtitle: "Pair Unit 4 consonants & nature words fast",
    icon: "🌿",
  },
  {
    id: "game-u5",
    levelId: 4,
    kind: "sound-pop",
    title: "Matra Sound Pop",
    subtitle: "Hear the blended matra word and pop the match",
    icon: "🫧",
  },
  {
    id: "game-u6",
    levelId: 5,
    kind: "word-builder",
    title: "Family Phrase Builder",
    subtitle: "Build real Gujarati greetings & sentences!",
    icon: "🏆",
  },
];

export const UNIT_GAME_BY_LEVEL: Record<number, UnitGameMeta> = Object.fromEntries(
  UNIT_GAMES.map((g) => [g.levelId, g])
);

function deterministicPick<T>(arr: T[], count: number, seed: number): T[] {
  const copy = [...arr];
  let s = seed + 17;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function getUnitGamePool(levelId: number): TeachItem[] {
  const level = LEVELS_REF.find((l) => l.id === levelId);
  if (!level) return [];
  const items = level.lessons.flatMap((lesson) => lesson.items);
  const seen = new Set<string>();
  return items.filter((it) => {
    if (seen.has(it.gu)) return false;
    seen.add(it.gu);
    return true;
  });
}

export function buildMatchPairsRounds(levelId: number, kidId: KidId): TeachItem[][] {
  const pool = getUnitGamePool(levelId);
  const seed = levelId * 31 + (!isYoungTrack(kidId) ? 7 : 13);
  const picked = deterministicPick(pool, 8, seed);
  return [picked.slice(0, 4), picked.slice(4, 8)].filter((r) => r.length >= 3);
}

export function buildSoundPopRounds(
  levelId: number,
  kidId: KidId
): { target: TeachItem; options: TeachItem[] }[] {
  const pool = getUnitGamePool(levelId);
  const seed = levelId * 43 + (!isYoungTrack(kidId) ? 11 : 23);
  const targets = deterministicPick(pool, 6, seed);
  return targets.map((target, idx) => {
    const distractors = deterministicPick(
      pool.filter((it) => it.id !== target.id),
      3,
      seed + idx * 19
    );
    const options = deterministicPick([target, ...distractors], 4, seed + idx * 37);
    return { target, options };
  });
}

export function getUnitBuilderTasks(levelId: number, kidId: KidId): SentenceTask[] {
  const level = LEVELS_REF.find((l) => l.id === levelId);
  if (!level) return [];
  const tasks = level.lessons.flatMap((l) => l.sentences);
  const limit = isYoungTrack(kidId) ? 4 : 5;
  const seen = new Set<string>();
  const unique = tasks.filter((t) => {
    if (seen.has(t.gu)) return false;
    seen.add(t.gu);
    return true;
  });
  return unique.slice(0, Math.min(limit, unique.length));
}
