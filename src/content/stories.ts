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
 * 6 Real Interactive Unit Stories (Wave 2 #13).
 * Every story has a 4-scene narrative arc (problem -> search/choice -> discovery -> happy ending),
 * an interactive tap beat on every scene, every word tappable for Chirp 3 HD Gujarati audio,
 * 2 comprehension checks, and a 4-pair vocabulary match finale.
 */
export const STORIES: Story[] = [
  {
    id: "story-u1",
    targetWords: ["સફરજન","અનાર","આમ","અમર"],
    levelId: 0,
    title: "Morli's Lost Apple",
    titleGu: "મોરલીનું સફરજન",
    subtitle: "Help Morli search the house for a missing snack!",
    icon: "🍎",
    badge: "Unit 1 Story",
    lines: [
      {
        id: "u1-l1",
        speaker: "Morli",
        emoji: "🦚",
        gu: "માયા, મારું સફરજન ક્યાં છે?",
        latin: "Maayaa, maaru safarjan kyaan chhe?",
        en: "Maya, where is my apple?",
        tokens: [
          tok("માયા", "Maayaa", "Maya", "👧", ","),
          tok("મારું", "maaru", "my"),
          tok("સફરજન", "safarjan", "apple", "🍎"),
          tok("ક્યાં", "kyaan", "where", "🔍"),
          tok("છે", "chhe", "is", undefined, "?"),
        ],
        sceneAction: {
          label: "Look in the basket",
          doneLabel: "Peeked inside!",
          emoji: "🧺",
          revealNote: "Morli lifts the cloth on the fruit basket...",
        },
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the Gujarati word for 'apple' (સફરજન)!",
          targetWordGu: "સફરજન",
          explanation: "સફરજન (safarjan) means apple!",
        },
      },
      {
        id: "u1-l2",
        speaker: "Maya",
        emoji: "👧",
        gu: "અહીં તો અનાર છે, સફરજન નથી!",
        latin: "Aheen to anaar chhe, safarjan nathee!",
        en: "Here is a pomegranate, not an apple!",
        tokens: [
          tok("અહીં", "aheen", "here"),
          tok("તો", "to", "well"),
          tok("અનાર", "anaar", "pomegranate", "🔴"),
          tok("છે", "chhe", "is", undefined, ","),
          tok("સફરજન", "safarjan", "apple", "🍎"),
          tok("નથી", "nathee", "is not", "🙅", "!"),
        ],
        sceneAction: {
          label: "Check by the window",
          doneLabel: "Checked the window!",
          emoji: "🪟",
          revealNote: "They hear Baa humming warmly in the kitchen!",
        },
      },
      {
        id: "u1-l3",
        speaker: "Maya",
        emoji: "👧",
        gu: "જુઓ! બા પાસે સફરજન છે!",
        latin: "Juo! Baa paase safarjan chhe!",
        en: "Look! Baa has the apple!",
        tokens: [
          tok("જુઓ", "juo", "look", "👀", "!"),
          tok("બા", "Baa", "Grandma", "👵"),
          tok("પાસે", "paase", "with / has"),
          tok("સફરજન", "safarjan", "apple", "🍎"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Walk over to Baa",
          doneLabel: "Baa sliced it!",
          emoji: "👵",
          revealNote: "Baa washed and sliced the sweet red apple for everyone!",
        },
        checkAfter: {
          kind: "pick",
          promptEn: "Who had Morli's apple?",
          options: [
            { label: "Baa (Grandma)", gu: "બા", emoji: "👵" },
            { label: "A camel", gu: "ઊંટ", emoji: "🐫" },
            { label: "A mouse", gu: "ઉંદર", emoji: "🐭" },
          ],
          correctIndex: 0,
          explanation: "બા પાસે સફરજન છે — Baa had washed the apple!",
        },
      },
      {
        id: "u1-l4",
        speaker: "Morli",
        emoji: "🦚",
        gu: "આભાર બા! ચાલો ફળ ખાઈએ!",
        latin: "Aabhaar Baa! Chaalo fal khaaiye!",
        en: "Thank you Baa! Let's eat fruit!",
        tokens: [
          tok("આભાર", "aabhaar", "thank you", "🙏"),
          tok("બા", "Baa", "Grandma", "👵", "!"),
          tok("ચાલો", "chaalo", "come / let's"),
          tok("ફળ", "fal", "fruit", "🍎"),
          tok("ખાઈએ", "khaaiye", "eat", "😋", "!"),
        ],
        sceneAction: {
          label: "Share fruit slices",
          doneLabel: "Everyone got a slice!",
          emoji: "🍽️",
          revealNote: "Maya, Baa, and Morli enjoy crunchy apple slices together!",
        },
      },
    ],
    matchPairs: [
      { gu: "સફરજન", latin: "safarjan", en: "apple", emoji: "🍎" },
      { gu: "અનાર", latin: "anaar", en: "pomegranate", emoji: "🔴" },
      { gu: "બા", latin: "Baa", en: "Grandma", emoji: "👵" },
      { gu: "આભાર", latin: "aabhaar", en: "thank you", emoji: "🙏" },
    ],
  },
  {
    id: "story-u2",
    targetWords: ["મોર","ગાય","ઘર","જગ"],
    levelId: 1,
    title: "The Singing Peacock",
    titleGu: "ગાતો મોર",
    subtitle: "Follow the music in the sunny garden!",
    icon: "🦚",
    badge: "Unit 2 Story",
    lines: [
      {
        id: "u2-l1",
        speaker: "Maya",
        emoji: "👧",
        gu: "દેવ, બગીચામાં કોણ ગાય છે?",
        latin: "Dev, bageechaamaa kon gaay chhe?",
        en: "Dev, who is singing in the garden?",
        tokens: [
          tok("દેવ", "Dev", "Dev", "👦", ","),
          tok("બગીચામાં", "bageechaamaa", "in the garden", "🌿"),
          tok("કોણ", "kon", "who", "❓"),
          tok("ગાય", "gaay", "sings", "🎵"),
          tok("છે", "chhe", "is", undefined, "?"),
        ],
        sceneAction: {
          label: "Listen by the bushes",
          doneLabel: "Heard a soft sound!",
          emoji: "👂",
          revealNote: "A gentle rustle comes from behind the green hedge...",
        },
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the word 'બગીચામાં' (in the garden)!",
          targetWordGu: "બગીચામાં",
          explanation: "બગીચામાં (bageechaamaa) means in the garden!",
        },
      },
      {
        id: "u2-l2",
        speaker: "Dev",
        emoji: "👦",
        gu: "અહીં તો ગાય છે, મોર નથી!",
        latin: "Aheen to gaay chhe, mor nathee!",
        en: "Here is a cow, not a peacock!",
        tokens: [
          tok("અહીં", "aheen", "here"),
          tok("તો", "to", "well"),
          tok("ગાય", "gaay", "cow", "🐄"),
          tok("છે", "chhe", "is", undefined, ","),
          tok("મોર", "mor", "peacock", "🦚"),
          tok("નથી", "nathee", "is not", "🙅", "!"),
        ],
        sceneAction: {
          label: "Follow the feathers",
          doneLabel: "Spotted blue feathers!",
          emoji: "🪶",
          revealNote: "Shiny teal feathers lead right toward the big mango tree!",
        },
      },
      {
        id: "u2-l3",
        speaker: "Maya",
        emoji: "👧",
        gu: "ઝાડ પાસે મોર નાચે છે!",
        latin: "Jhaad paase mor naache chhe!",
        en: "The peacock is dancing near the tree!",
        tokens: [
          tok("ઝાડ", "jhaad", "tree", "🌳"),
          tok("પાસે", "paase", "near"),
          tok("મોર", "mor", "peacock", "🦚"),
          tok("નાચે", "naache", "dances", "💃"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Clap for Morli",
          doneLabel: "Morli spun around!",
          emoji: "👏",
          revealNote: "Morli fans out bright peacock feathers and twirls happily!",
        },
        checkAfter: {
          kind: "pick",
          promptEn: "What is Morli doing near the tree?",
          options: [
            { label: "Dancing", gu: "નાચે છે", emoji: "💃" },
            { label: "Sleeping", gu: "સૂવે છે", emoji: "😴" },
            { label: "Driving a bus", gu: "બસ", emoji: "🚌" },
          ],
          correctIndex: 0,
          explanation: "ઝાડ પાસે મોર નાચે છે — Morli is dancing near the tree!",
        },
      },
      {
        id: "u2-l4",
        speaker: "Dev",
        emoji: "👦",
        gu: "વાહ મોરલી! તું સરસ ગાય છે!",
        latin: "Vaah Morli! Tu saras gaay chhe!",
        en: "Wow Morli! You sing so well!",
        tokens: [
          tok("વાહ", "vaah", "wow", "🌟"),
          tok("મોરલી", "Morli", "Morli", "🦚", "!"),
          tok("તું", "tu", "you"),
          tok("સરસ", "saras", "wonderful", "✨"),
          tok("ગાય", "gaay", "sing", "🎵"),
          tok("છે", "chhe", "are", undefined, "!"),
        ],
        sceneAction: {
          label: "Toss flower petals",
          doneLabel: "Flower shower!",
          emoji: "🌼",
          revealNote: "Maya and Dev toss marigold petals as Morli takes a bow!",
        },
      },
    ],
    matchPairs: [
      { gu: "ગાય", latin: "gaay", en: "cow", emoji: "🐄" },
      { gu: "મોર", latin: "mor", en: "peacock", emoji: "🦚" },
      { gu: "ઝાડ", latin: "jhaad", en: "tree", emoji: "🌳" },
      { gu: "સરસ", latin: "saras", en: "wonderful", emoji: "✨" },
    ],
  },
  {
    id: "story-u3",
    targetWords: ["મામા","લાડુ","દડો","ધન"],
    levelId: 2,
    title: "Mama's Sweet Surprise",
    titleGu: "મામાની મીઠાઈ",
    subtitle: "Guess what Mama brought inside the golden box!",
    icon: "🎁",
    badge: "Unit 3 Story",
    lines: [
      {
        id: "u3-l1",
        speaker: "Dev",
        emoji: "👦",
        gu: "મામા આવ્યા! ડબ્બામાં શું છે?",
        latin: "Maamaa aavyaa! Dabbaamaa shu chhe?",
        en: "Mama arrived! What is in the box?",
        tokens: [
          tok("મામા", "Maamaa", "mom's brother", "👨"),
          tok("આવ્યા", "aavyaa", "arrived", "🚪", "!"),
          tok("ડબ્બામાં", "dabbaamaa", "in the box", "🎁"),
          tok("શું", "shu", "what", "❓"),
          tok("છે", "chhe", "is", undefined, "?"),
        ],
        sceneAction: {
          label: "Shake the box gently",
          doneLabel: "Smells sweet!",
          emoji: "🎁",
          revealNote: "The box is warm and smells like cardamom and saffron!",
        },
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the word for mom's brother (મામા)!",
          targetWordGu: "મામા",
          explanation: "મામા (Maamaa) means mom's brother!",
        },
      },
      {
        id: "u3-l2",
        speaker: "Maya",
        emoji: "👧",
        gu: "શું એમાં ફૂલ છે? ના, મીઠી સુગંધ છે!",
        latin: "Shu emaa fool chhe? Naa, meethee sugandh chhe!",
        en: "Are there flowers in it? No, there is a sweet smell!",
        tokens: [
          tok("શું", "shu", "is"),
          tok("એમાં", "emaa", "in it"),
          tok("ફૂલ", "fool", "flowers", "🌼"),
          tok("છે", "chhe", "are", undefined, "?"),
          tok("ના", "naa", "no", "🙅", ","),
          tok("મીઠી", "meethee", "sweet", "🍯"),
          tok("સુગંધ", "sugandh", "smell", "✨"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Untie the ribbon",
          doneLabel: "Ribbon untied!",
          emoji: "🎀",
          revealNote: "Maya unties the shiny red ribbon around the box...",
        },
      },
      {
        id: "u3-l3",
        speaker: "Morli",
        emoji: "🦚",
        gu: "વાહ! ડબ્બામાં તાજા લાડુ છે!",
        latin: "Vaah! Dabbaamaa taajaa laadu chhe!",
        en: "Wow! There are fresh ladoos in the box!",
        tokens: [
          tok("વાહ", "vaah", "wow", "🌟", "!"),
          tok("ડબ્બામાં", "dabbaamaa", "in the box", "🎁"),
          tok("તાજા", "taajaa", "fresh", "✨"),
          tok("લાડુ", "laadu", "ladoo", "🟡"),
          tok("છે", "chhe", "are", undefined, "!"),
        ],
        sceneAction: {
          label: "Open the lid wide",
          doneLabel: "Golden ladoos!",
          emoji: "🟡",
          revealNote: "Round golden besan ladoos sparkle inside the box!",
        },
        checkAfter: {
          kind: "pick",
          promptEn: "What treat did Mama bring in the box?",
          options: [
            { label: "Fresh ladoos", gu: "તાજા લાડુ", emoji: "🟡" },
            { label: "Paper kites", gu: "પતંગ", emoji: "🪁" },
            { label: "Books", gu: "પુસ્તક", emoji: "📖" },
          ],
          correctIndex: 0,
          explanation: "ડબ્બામાં તાજા લાડુ છે — Mama brought fresh ladoos!",
        },
      },
      {
        id: "u3-l4",
        speaker: "Maya",
        emoji: "👧",
        gu: "આભાર મામા! આવો, બેસો અને ખાઓ!",
        latin: "Aabhaar Maamaa! Aavo, beso ane khaao!",
        en: "Thank you Mama! Come, sit and eat!",
        tokens: [
          tok("આભાર", "aabhaar", "thank you", "🙏"),
          tok("મામા", "Maamaa", "mom's brother", "👨", "!"),
          tok("આવો", "aavo", "come in", undefined, ","),
          tok("બેસો", "beso", "sit down", "🪑"),
          tok("અને", "ane", "and"),
          tok("ખાઓ", "khaao", "eat", "😋", "!"),
        ],
        sceneAction: {
          label: "Pass a ladoo to everyone",
          doneLabel: "Everyone smiled!",
          emoji: "🙏",
          revealNote: "Maya and Dev serve Mama, Baa, and Dada first!",
        },
      },
    ],
    matchPairs: [
      { gu: "મામા", latin: "Maamaa", en: "mom's brother", emoji: "👨" },
      { gu: "લાડુ", latin: "laadu", en: "ladoo", emoji: "🟡" },
      { gu: "ફૂલ", latin: "fool", en: "flower", emoji: "🌼" },
      { gu: "આવો, બેસો", latin: "aavo, beso", en: "come, sit down", emoji: "🪑" },
    ],
  },
  {
    id: "story-u4",
    targetWords: ["પતંગ","ફળ","પવન","કમળ"],
    levelId: 3,
    title: "The Colorful Kite",
    titleGu: "રંગીન પતંગ",
    subtitle: "Chase a runaway kite across the blue sky!",
    icon: "🪁",
    badge: "Unit 4 Story",
    lines: [
      {
        id: "u4-l1",
        speaker: "Dev",
        emoji: "👦",
        gu: "ઓહ! મારો પતંગ ક્યાં ઊડી ગયો?",
        latin: "Oh! Maaro patang kyaan oodee gayo?",
        en: "Oh! Where did my kite fly away?",
        tokens: [
          tok("ઓહ", "oh", "oh", "😮", "!"),
          tok("મારો", "maaro", "my"),
          tok("પતંગ", "patang", "kite", "🪁"),
          tok("ક્યાં", "kyaan", "where", "🔍"),
          tok("ઊડી", "oodee", "flew"),
          tok("ગયો", "gayo", "away", undefined, "?"),
        ],
        sceneAction: {
          label: "Look up at the sky",
          doneLabel: "Spotted something red!",
          emoji: "☁️",
          revealNote: "A bright breeze carries the kite high over the garden!",
        },
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the Gujarati word for 'kite' (પતંગ)!",
          targetWordGu: "પતંગ",
          explanation: "પતંગ (patang) means kite!",
        },
      },
      {
        id: "u4-l2",
        speaker: "Maya",
        emoji: "👧",
        gu: "વાદળ પાસે લાલ પતંગ દેખાય છે!",
        latin: "Vaadal paase laal patang dekhaay chhe!",
        en: "A red kite is visible near the cloud!",
        tokens: [
          tok("વાદળ", "vaadal", "cloud", "☁️"),
          tok("પાસે", "paase", "near"),
          tok("લાલ", "laal", "red", "🔴"),
          tok("પતંગ", "patang", "kite", "🪁"),
          tok("દેખાય", "dekhaay", "is visible", "👀"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Run to the terrace",
          doneLabel: "Reached the terrace!",
          emoji: "🏃",
          revealNote: "Maya and Dev race upstairs where Morli is perched!",
        },
      },
      {
        id: "u4-l3",
        speaker: "Morli",
        emoji: "🦚",
        gu: "મોરલીએ પતંગ પકડી લીધો!",
        latin: "Morli-e patang pakdee leedho!",
        en: "Morli caught the kite!",
        tokens: [
          tok("મોરલીએ", "Morli-e", "Morli", "🦚"),
          tok("પતંગ", "patang", "kite", "🪁"),
          tok("પકડી", "pakdee", "caught", "🙌"),
          tok("લીધો", "leedho", "got it", undefined, "!"),
        ],
        sceneAction: {
          label: "Wind the kite spool",
          doneLabel: "Spool ready!",
          emoji: "🧵",
          revealNote: "Dev winds the firki spool safely so the kite stays steady!",
        },
        checkAfter: {
          kind: "pick",
          promptEn: "Who caught the runaway red kite?",
          options: [
            { label: "Morli the peacock", gu: "મોરલી", emoji: "🦚" },
            { label: "A cow", gu: "ગાય", emoji: "🐄" },
            { label: "A frog", gu: "દેડકો", emoji: "🐸" },
          ],
          correctIndex: 0,
          explanation: "મોરલીએ પતંગ પકડી લીધો — Morli caught the kite!",
        },
      },
      {
        id: "u4-l4",
        speaker: "Dev",
        emoji: "👦",
        gu: "ચાલો, ફરી પતંગ ઉડાવીએ!",
        latin: "Chaalo, faree patang oodaavee-e!",
        en: "Come, let's fly the kite again!",
        tokens: [
          tok("ચાલો", "chaalo", "come / let's", undefined, ","),
          tok("ફરી", "faree", "again", "🔄"),
          tok("પતંગ", "patang", "kite", "🪁"),
          tok("ઉડાવીએ", "oodaavee-e", "let's fly", "🌤️", "!"),
        ],
        sceneAction: {
          label: "Launch the kite high!",
          doneLabel: "Soaring high!",
          emoji: "🪁",
          revealNote: "Up, up, up goes the red kite into the sunny blue sky!",
        },
      },
    ],
    matchPairs: [
      { gu: "પતંગ", latin: "patang", en: "kite", emoji: "🪁" },
      { gu: "વાદળ", latin: "vaadal", en: "cloud", emoji: "☁️" },
      { gu: "લાલ", latin: "laal", en: "red", emoji: "🔴" },
      { gu: "ચાલો", latin: "chaalo", en: "let's go", emoji: "🚶" },
    ],
  },
  {
    id: "story-u5",
    targetWords: ["કેરી","પાણી","ફૂલ","દાદી"],
    levelId: 4,
    title: "Where is the Mango?",
    titleGu: "કેરી ક્યાં છે?",
    subtitle: "Search the house and garden with Dada to find the sweet mango!",
    icon: "🥭",
    badge: "Unit 5 Story",
    lines: [
      {
        id: "u5-l1",
        speaker: "Maya",
        emoji: "👧",
        gu: "દાદા, કેરી ક્યાં છે?",
        latin: "Daadaa, keri kyaan chhe?",
        en: "Dada, where is the mango?",
        tokens: [
          tok("દાદા", "Daadaa", "Grandpa", "👴", ","),
          tok("કેરી", "keri", "mango", "🥭"),
          tok("ક્યાં", "kyaan", "where", "🔍"),
          tok("છે", "chhe", "is", undefined, "?"),
        ],
        sceneAction: {
          label: "Look around the room",
          doneLabel: "Checked the room!",
          emoji: "🔍",
          revealNote: "Maya peeks on the table and behind the cushion...",
        },
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the Gujarati word for 'mango' (કેરી)!",
          targetWordGu: "કેરી",
          explanation: "કેરી (keri) means mango!",
        },
      },
      {
        id: "u5-l2",
        speaker: "Dada",
        emoji: "👴",
        gu: "કેરી ઘરમાં નથી!",
        latin: "Keri gharmaa nathee!",
        en: "The mango is not in the house!",
        tokens: [
          tok("કેરી", "keri", "mango", "🥭"),
          tok("ઘરમાં", "gharmaa", "in the house", "🏠"),
          tok("નથી", "nathee", "is not", "🙅", "!"),
        ],
        sceneAction: {
          label: "Open the garden door",
          doneLabel: "Stepped into the garden!",
          emoji: "🚪",
          revealNote: "Sunlight pours in as Maya opens the garden door...",
        },
      },
      {
        id: "u5-l3",
        speaker: "Maya",
        emoji: "👧",
        gu: "મોર પાસે કેરી છે!",
        latin: "Mor paase keri chhe!",
        en: "The peacock has the mango!",
        tokens: [
          tok("મોર", "mor", "peacock", "🦚"),
          tok("પાસે", "paase", "has / near"),
          tok("કેરી", "keri", "mango", "🥭"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Peek behind the tree",
          doneLabel: "Found Morli!",
          emoji: "🌳",
          revealNote: "Morli is sitting behind the tree guarding the ripe yellow mango!",
        },
        checkAfter: {
          kind: "pick",
          promptEn: "Who had the mango behind the tree?",
          options: [
            { label: "Morli the peacock", gu: "મોર", emoji: "🦚" },
            { label: "A camel", gu: "ઊંટ", emoji: "🐫" },
            { label: "A bus", gu: "બસ", emoji: "🚌" },
          ],
          correctIndex: 0,
          explanation: "મોર પાસે કેરી છે — the peacock has the mango!",
        },
      },
      {
        id: "u5-l4",
        speaker: "Dada",
        emoji: "👴",
        gu: "ચાલો, સાથે ખાઈએ!",
        latin: "Chaalo, saathe khaaiye!",
        en: "Come, let's eat together!",
        tokens: [
          tok("ચાલો", "chaalo", "come", "🚶", ","),
          tok("સાથે", "saathe", "together", "🤝"),
          tok("ખાઈએ", "khaaiye", "let's eat", "😋", "!"),
        ],
        sceneAction: {
          label: "Share a slice with each person",
          doneLabel: "Sweet mango for all!",
          emoji: "🥭",
          revealNote: "Dada, Maya, Dev, and Morli each get a juicy golden mango slice!",
        },
      },
    ],
    matchPairs: [
      { gu: "દાદા", latin: "Daadaa", en: "Grandpa", emoji: "👴" },
      { gu: "કેરી", latin: "keri", en: "mango", emoji: "🥭" },
      { gu: "ઘરમાં", latin: "gharmaa", en: "in the house", emoji: "🏠" },
      { gu: "સાથે", latin: "saathe", en: "together", emoji: "🤝" },
    ],
  },
  {
    id: "story-u6",
    targetWords: ["બા","રોટલી","શાક","દૂધ"],
    levelId: 5,
    title: "Baa's Warm Dinner",
    titleGu: "બાનું ગરમ ભોજન",
    subtitle: "Help Baa serve a warm vegetarian family meal!",
    icon: "🍽️",
    badge: "Unit 6 Story",
    lines: [
      {
        id: "u6-l1",
        speaker: "Maya",
        emoji: "👧",
        gu: "બા, આજે જમવામાં શું બન્યું છે?",
        latin: "Baa, aaje jamvaamaa shu banyu chhe?",
        en: "Baa, what is cooked for dinner today?",
        tokens: [
          tok("બા", "Baa", "Grandma", "👵", ","),
          tok("આજે", "aaje", "today", "📅"),
          tok("જમવામાં", "jamvaamaa", "for dinner", "🍽️"),
          tok("શું", "shu", "what", "❓"),
          tok("બન્યું", "banyu", "is cooked", "🍲"),
          tok("છે", "chhe", "is", undefined, "?"),
        ],
        sceneAction: {
          label: "Peek in the kitchen",
          doneLabel: "Smells delicious!",
          emoji: "🍲",
          revealNote: "Warm steam rises from Baa's kitchen pots...",
        },
        checkAfter: {
          kind: "tap-word",
          promptEn: "Tap the word for 'today' (આજે)!",
          targetWordGu: "આજે",
          explanation: "આજે (aaje) means today!",
        },
      },
      {
        id: "u6-l2",
        speaker: "Baa",
        emoji: "👵",
        gu: "રસોડામાં ગરમ રોટલી અને દાળ છે!",
        latin: "Rasodaamaa garam rotlee ane daal chhe!",
        en: "In the kitchen there is warm roti and dal!",
        tokens: [
          tok("રસોડામાં", "rasodaamaa", "in the kitchen", "🏠"),
          tok("ગરમ", "garam", "warm", "♨️"),
          tok("રોટલી", "rotlee", "roti", "🫓"),
          tok("અને", "ane", "and"),
          tok("દાળ", "daal", "dal", "🥣"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Pour cool water",
          doneLabel: "Glasses filled!",
          emoji: "💧",
          revealNote: "Dev carefully fills every glass with cool, fresh water!",
        },
      },
      {
        id: "u6-l3",
        speaker: "Dev",
        emoji: "👦",
        gu: "ચાલો, સાથે મળીને થાળી પીરસીએ!",
        latin: "Chaalo, saathe maleene thaalee peersee-e!",
        en: "Come, let's serve the plates together!",
        tokens: [
          tok("ચાલો", "chaalo", "come", undefined, ","),
          tok("સાથે", "saathe", "together", "🤝"),
          tok("મળીને", "maleene", "joining hands"),
          tok("થાળી", "thaalee", "plate", "🍽️"),
          tok("પીરસીએ", "peersee-e", "let's serve", "✨", "!"),
        ],
        sceneAction: {
          label: "Set the plates",
          doneLabel: "Table is ready!",
          emoji: "🍽️",
          revealNote: "Everyone helps set warm plates around the table!",
        },
        checkAfter: {
          kind: "pick",
          promptEn: "What warm meal did Baa cook?",
          options: [
            { label: "Warm roti and dal", gu: "ગરમ રોટલી અને દાળ", emoji: "🫓" },
            { label: "Only water", gu: "પાણી", emoji: "💧" },
            { label: "Paper kites", gu: "પતંગ", emoji: "🪁" },
          ],
          correctIndex: 0,
          explanation: "રસોડામાં ગરમ રોટલી અને દાળ છે — Baa cooked warm roti and dal!",
        },
      },
      {
        id: "u6-l4",
        speaker: "Morli",
        emoji: "🦚",
        gu: "જય સ્વામિનારાયણ! ભોજન ખૂબ મીઠું છે!",
        latin: "Jai Swaminarayan! Bhojan khoob meethu chhe!",
        en: "Jai Swaminarayan! The meal is so delicious!",
        tokens: [
          tok("જય", "Jai", "Hail", "🙏"),
          tok("સ્વામિનારાયણ", "Swaminarayan", "Swaminarayan", "🙏", "!"),
          tok("ભોજન", "bhojan", "meal", "🍲"),
          tok("ખૂબ", "khoob", "very"),
          tok("મીઠું", "meethu", "sweet / delicious", "💛"),
          tok("છે", "chhe", "is", undefined, "!"),
        ],
        sceneAction: {
          label: "Say thank you to Baa",
          doneLabel: "Baa beamed with joy!",
          emoji: "🙏",
          revealNote: "Everyone thanks Baa together after a happy family dinner!",
        },
      },
    ],
    matchPairs: [
      { gu: "રોટલી", latin: "rotlee", en: "roti", emoji: "🫓" },
      { gu: "દાળ", latin: "daal", en: "dal", emoji: "🥣" },
      { gu: "થાળી", latin: "thaalee", en: "plate", emoji: "🍽️" },
      { gu: "ભોજન", latin: "bhojan", en: "meal", emoji: "🍲" },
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
