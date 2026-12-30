import { LEVEL_0, LEVEL_1, LETTER_CARRIER } from "./levels-0-1";
import { LEVEL_2, LEVEL_3 } from "./levels-2-3";
import { LEVEL_4, LEVEL_5 } from "./levels-4-5";
import { FESTIVAL_EVENTS } from "./festivals";
import { DAILY_MISSIONS } from "./missions";
import { SHOP_ITEMS } from "./shop";
import { STORIES, STORY_BY_ID, STORY_BY_LEVEL, UNIT_GAMES, UNIT_GAME_BY_LEVEL } from "./stories";
import type { GreetingId, GreetingOption, Lesson, LetterInfo, Level, TeachItem } from "./types";

export * from "./types";
export { LETTER_CARRIER, STORIES, STORY_BY_ID, STORY_BY_LEVEL, UNIT_GAMES, UNIT_GAME_BY_LEVEL };

export const GREETING_OPTIONS: GreetingOption[] = [
  { id: "jsn", gu: "જય સ્વામિનારાયણ!", latin: "Jai Swaminarayan", en: "Warm BAPS greeting", emoji: "🙏" },
  { id: "namaste", gu: "નમસ્તે!", latin: "Namaste", en: "Classic respectful greeting", emoji: "🪷" },
  { id: "kemchho", gu: "કેમ છો!", latin: "Kem Chho", en: "Friendly how are you", emoji: "😊" },
];

export function greetingById(id?: GreetingId | null): GreetingOption {
  return GREETING_OPTIONS.find((g) => g.id === id) ?? GREETING_OPTIONS[0];
}

export const LEVELS: Level[] = [LEVEL_0, LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5];

export const ALL_LESSONS: Lesson[] = LEVELS.flatMap((level) => level.lessons);

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);

export const ITEM_BY_ID: Record<string, TeachItem> = Object.fromEntries(
  ALL_LESSONS.flatMap((lesson) => lesson.items.map((item) => [item.id, item]))
);

/** Returns the items practiced in a lesson (its own TeachItems, plus any reviewItemIds for Unit Checks). */
export function lessonPracticeItems(lesson: Lesson): TeachItem[] {
  if (lesson.items.length > 0) return lesson.items;
  return (lesson.reviewItemIds ?? []).map((id) => ITEM_BY_ID[id]).filter(Boolean);
}

/** Returns a lesson's new items plus its cumulative review items (deduplicated). */
export function lessonCumulativeItems(lesson: Lesson): TeachItem[] {
  const out: TeachItem[] = [];
  const seen = new Set<string>();
  for (const it of lesson.items) {
    if (!seen.has(it.id)) {
      seen.add(it.id);
      out.push(it);
    }
  }
  for (const id of lesson.reviewItemIds ?? []) {
    const it = ITEM_BY_ID[id];
    if (it && !seen.has(it.id)) {
      seen.add(it.id);
      out.push(it);
    }
  }
  return out;
}

/** Spoken text for a TeachItem (uses explicit carrier form for lone letters). */
export function itemSpoken(item: TeachItem): string {
  return item.say ?? item.gu;
}

export const CHEER = { gu: "શાબાશ!", latin: "shabaash!", en: "Well done!" };

/** Varied short praise words said after correct answers (see src/lib/praise.ts). */
export const PRAISE_WORDS = ["શાબાશ!", "સરસ!", "વાહ!", "ખૂબ સરસ!", "બરાબર!", "મસ્ત!"];

const LT = (
  gu: string,
  latin: string,
  hint: string,
  group: LetterInfo["group"],
  word: LetterInfo["word"]
): LetterInfo => ({ gu, latin, hint, group, word });

/** All taught Gujarati letters (vowels અ–ઔ + consonants) for the Letters & Tracing tab. */
export const LETTERS: LetterInfo[] = [
  LT("અ", "a", "short 'uh' as in cup", "vowel", { gu: "અનાર", latin: "anaar", en: "pomegranate", emoji: "🔴" }),
  LT("આ", "aa", "long 'aa' as in father", "vowel", { gu: "આભાર", latin: "aabhaar", en: "thank you", emoji: "🙏" }),
  LT("ઇ", "i", "short 'i' as in sit", "vowel", { gu: "ઇમારત", latin: "imaarat", en: "building", emoji: "🏢" }),
  LT("ઈ", "ee", "long 'ee' as in see", "vowel", { gu: "ઈંટ", latin: "eent", en: "brick", emoji: "🧱" }),
  LT("ઉ", "u", "short 'u' as in put", "vowel", { gu: "ઉંદર", latin: "undar", en: "mouse", emoji: "🐭" }),
  LT("ઊ", "oo", "long 'oo' as in moon", "vowel", { gu: "ઊંટ", latin: "oont", en: "camel", emoji: "🐫" }),
  LT("એ", "e", "'ay' as in hey", "vowel", { gu: "એક", latin: "ek", en: "one", emoji: "1️⃣" }),
  LT("ઐ", "ai", "'ai' as in aisle", "vowel", { gu: "ઐરાવત", latin: "airaavat", en: "white elephant", emoji: "🐘", isBonus: true }),
  LT("ઓ", "o", "'o' as in go", "vowel", { gu: "ઓશીકું", latin: "oshiku", en: "pillow", emoji: "🛏️" }),
  LT("ઔ", "au", "'au' as in house", "vowel", { gu: "ઔષધ", latin: "aushadh", en: "herbal medicine", emoji: "🌿", isBonus: true }),
  LT("ક", "ka", "plain k (no puff)", "consonant", { gu: "કમળ", latin: "kamal", en: "lotus", emoji: "🪷" }),
  LT("ખ", "kha", "k + puff of air", "aspirated", { gu: "ખમણ", latin: "khaman", en: "khaman snack", emoji: "🟨" }),
  LT("ગ", "ga", "plain g (no puff)", "consonant", { gu: "ગાય", latin: "gaay", en: "cow", emoji: "🐄" }),
  LT("ઘ", "gha", "g + puff of air", "aspirated", { gu: "ઘર", latin: "ghar", en: "house", emoji: "🏠" }),
  LT("ચ", "cha", "plain ch (no puff)", "consonant", { gu: "ચમચી", latin: "chamchi", en: "spoon", emoji: "🥄" }),
  LT("છ", "chha", "ch + puff of air", "aspirated", { gu: "છત્રી", latin: "chhatri", en: "umbrella", emoji: "☂️" }),
  LT("જ", "ja", "plain j (no puff)", "consonant", { gu: "જગ", latin: "jag", en: "jug", emoji: "🫗" }),
  LT("ઝ", "jha", "j + puff of air", "aspirated", { gu: "ઝાડ", latin: "jhaad", en: "tree", emoji: "🌳" }),
  LT("ટ", "Ta (curl)", "curled-tongue T", "retroflex", { gu: "ટમેટું", latin: "tametu", en: "tomato", emoji: "🍅" }),
  LT("ઠ", "Tha (curl)", "curled T + puff", "retroflex", { gu: "ઠંડું", latin: "thandu", en: "cool", emoji: "🧊" }),
  LT("ડ", "Da (curl)", "curled-tongue D", "retroflex", { gu: "ડબ્બો", latin: "dabbo", en: "box", emoji: "📦" }),
  LT("ઢ", "Dha (curl)", "curled D + puff", "retroflex", { gu: "ઢોલ", latin: "dhol", en: "drum", emoji: "🥁" }),
  LT("ત", "ta (teeth)", "soft t (tongue on teeth)", "dental", { gu: "તારો", latin: "taaro", en: "star", emoji: "⭐" }),
  LT("થ", "tha (teeth)", "soft teeth t + puff", "dental", { gu: "થાળી", latin: "thaali", en: "plate", emoji: "🍽️" }),
  LT("દ", "da (teeth)", "soft d (tongue on teeth)", "dental", { gu: "દડો", latin: "dado", en: "ball", emoji: "⚽" }),
  LT("ધ", "dha (teeth)", "soft teeth d + puff", "dental", { gu: "ધજા", latin: "dhajaa", en: "flag", emoji: "🚩" }),
  LT("ન", "na", "soft teeth n", "dental", { gu: "નળ", latin: "nal", en: "faucet", emoji: "🚰" }),
  LT("પ", "pa", "plain p (no puff)", "consonant", { gu: "પતંગ", latin: "patang", en: "kite", emoji: "🪁" }),
  LT("ફ", "fa", "crisp 'fa' like in fal", "aspirated", { gu: "ફળ", latin: "fal", en: "fruit", emoji: "🍎" }),
  LT("બ", "ba", "plain b (no puff)", "consonant", { gu: "બસ", latin: "bas", en: "bus", emoji: "🚌" }),
  LT("ભ", "bha", "b + puff of air", "aspirated", { gu: "ભજન", latin: "bhajan", en: "bhajan", emoji: "🎵" }),
  LT("મ", "ma", "m sound", "consonant", { gu: "મગર", latin: "magar", en: "crocodile", emoji: "🐊" }),
  LT("ય", "ya", "y sound", "consonant", { gu: "યાદ", latin: "yaad", en: "memory", emoji: "💭" }),
  LT("ર", "ra", "light tapped r", "consonant", { gu: "રથ", latin: "rath", en: "chariot", emoji: "🛞" }),
  LT("લ", "la (front)", "light front l sound", "consonant", { gu: "લાડુ", latin: "laadu", en: "ladoo", emoji: "🟠" }),
  LT("વ", "va", "soft v/w sound", "consonant", { gu: "વડ", latin: "vad", en: "banyan tree", emoji: "🌳" }),
  LT("શ", "sha", "soft sh sound", "consonant", { gu: "શંખ", latin: "shankh", en: "conch shell", emoji: "🐚" }),
  LT("સ", "sa", "s sound", "consonant", { gu: "સૂરજ", latin: "sooraj", en: "sun", emoji: "☀️" }),
  LT("હ", "ha", "h sound", "consonant", { gu: "હસ", latin: "has", en: "smile", emoji: "😊" }),
  LT("ળ", "La (curl)", "curled-back L (special)", "special", { gu: "ફળ", latin: "fal", en: "fruit", emoji: "🍎" }),
  LT("ક્ષ", "ksha", "k + sh blend", "special", { gu: "અક્ષર", latin: "akshar", en: "letter", emoji: "🔤" }),
  LT("જ્ઞ", "gya", "g + ya blend", "special", { gu: "જ્ઞાન", latin: "gyaan", en: "knowledge", emoji: "💡" }),
];

export function letterSay(letter: string): string {
  return letter + " " + LETTER_CARRIER;
}

export function letterWithWordSay(letter: LetterInfo): string {
  return letter.gu + ", " + letter.word.gu;
}

/** Every unique Gujarati string Morli speaks aloud (used by collect-phrases.ts and Chirp 3 HD voice build). */
import { stickerSpokenLines } from "@/content/stickers";
import { questSpokenLines } from "@/content/quests";
import { milestoneSpokenLines } from "@/content/milestones";
import { wordBankSpokenLines, WORD_BANK } from "@/content/word-bank";
import { matraDrillSpokenLines } from "@/content/matra-drills";
import { tracingPracticeSpokenLines } from "@/content/tracing-practice";
import { companionSpokenLines } from "@/content/companion";
import { recapSpokenLines } from "@/content/recap";
import { miniGameSpokenLines } from "@/content/mini-games";

export function allSpoken(): string[] {
  const seen = new Set<string>();
  const add = (text: string | undefined) => {
    const clean = text?.trim();
    if (clean) seen.add(clean);
  };
  for (const line of stickerSpokenLines()) add(line);
  for (const line of questSpokenLines()) add(line);
  for (const line of milestoneSpokenLines()) add(line);
  for (const line of wordBankSpokenLines()) add(line);
  for (const line of matraDrillSpokenLines()) add(line);
  for (const line of tracingPracticeSpokenLines()) add(line);
  for (const line of companionSpokenLines()) add(line); // v7.3 companion moments
  for (const line of recapSpokenLines()) add(line); // v7.5 parent weekly recap
  for (const line of miniGameSpokenLines()) add(line); // v7.4 mini-games
  add("અભિનંદન! તમને નવું પ્રમાણપત્ર મળ્યું!"); // v6.6 certificate celebration
  add(CHEER.gu);
  for (const word of PRAISE_WORDS) add(word);
  for (const letter of LETTERS) {
    add(letterSay(letter.gu));
    add(letter.word.gu);
    add(letterWithWordSay(letter));
  }
  for (const lesson of ALL_LESSONS) {
    for (const item of lesson.items) {
      add(itemSpoken(item));
      if (item.startWord) {
        add(item.startWord.gu);
      }
      if (item.matraBlend) {
        add(item.matraBlend.result);
      }
    }
    for (const line of lesson.dialogue) {
      add(line.gu);
    }
    for (const sent of lesson.sentences) {
      add(sent.gu);
      for (const tile of sent.tiles) add(tile);
    }
    if (lesson.grammar) {
      for (const opt of lesson.grammar.options) add(opt.gu);
    }
    for (const exp of lesson.explanations ?? []) {
      for (const ex of exp.examples) add(ex.gu);
    }
    for (const sg of lesson.spellingGrammar ?? []) {
      if (sg.sayGu) add(sg.sayGu);
      if (sg.gu) add(sg.gu);
      for (const t of sg.tiles ?? []) add(t);
      for (const opt of sg.options ?? []) {
        if (/[\u0A80-\u0AFF]/.test(opt.gu)) add(opt.gu);
      }
    }
  }
  for (const story of STORIES) {
    add(story.titleGu);
    for (const line of story.lines) {
      add(line.gu);
      for (const token of line.tokens) {
        add(token.gu);
      }
    }
    for (const pair of story.matchPairs) {
      add(pair.gu);
    }
  }
  for (const fest of FESTIVAL_EVENTS) {
    add(fest.gu);
    for (const w of fest.words) {
      add(w.gu);
    }
  }
  for (const mission of DAILY_MISSIONS) {
    add(mission.gu);
  }
  return [...seen];
}

/** Every text shown on screen (used by content safety & forbidden-word tests). */
export function allShown(): string[] {
  const list: string[] = [...allSpoken()];
  for (const lesson of ALL_LESSONS) {
    list.push(lesson.title, lesson.subtitle);
    for (const item of lesson.items) {
      list.push(item.gu, item.latin, item.en, item.mouthTip);
      if (item.startWord) {
        list.push(item.startWord.gu, item.startWord.latin, item.startWord.en);
      }
    }
    for (const line of lesson.dialogue) {
      list.push(line.gu, line.latin, line.en);
    }
    for (const sent of lesson.sentences) {
      list.push(sent.promptEn, sent.gu, sent.latin, ...sent.tiles);
    }
    if (lesson.comprehension) {
      list.push(lesson.comprehension.questionEn, ...lesson.comprehension.options);
    }
    if (lesson.grammar) {
      list.push(lesson.grammar.promptEn, lesson.grammar.explanation);
      for (const opt of lesson.grammar.options) list.push(opt.gu, opt.latin, opt.en);
    }
  }
  for (const letter of LETTERS) {
    list.push(letter.gu, letter.latin, letter.hint, letter.word.gu, letter.word.latin, letter.word.en);
  }
  for (const story of STORIES) {
    list.push(story.title, story.titleGu, story.subtitle, story.badge);
    for (const line of story.lines) {
      list.push(line.gu, line.latin, line.en, line.speaker);
      for (const token of line.tokens) {
        list.push(token.gu, token.latin, token.en);
      }
      if (line.checkAfter) {
        list.push(line.checkAfter.promptEn, line.checkAfter.explanation);
        if (line.checkAfter.kind === "pick") {
          for (const opt of line.checkAfter.options) {
            list.push(opt.label);
            if (opt.gu) list.push(opt.gu);
          }
        }
      }
    }
    for (const pair of story.matchPairs) {
      list.push(pair.gu, pair.latin, pair.en);
    }
  }
  for (const game of UNIT_GAMES) {
    list.push(game.title, game.subtitle);
  }
  for (const fest of FESTIVAL_EVENTS) {
    list.push(fest.name, fest.gu, fest.tagline, fest.gameTitle, fest.gamePrompt);
    for (const w of fest.words) {
      list.push(w.gu, w.latin, w.en);
    }
  }
  for (const mission of DAILY_MISSIONS) {
    list.push(mission.title, mission.prompt, mission.gu, mission.latin);
  }
  for (const item of SHOP_ITEMS) {
    list.push(item.name, item.gu, item.description);
  }
  for (const w of WORD_BANK) {
    list.push(w.gu, w.latin, w.en, w.groupLabel);
  }
  for (const lesson of ALL_LESSONS) {
    for (const exp of lesson.explanations ?? []) {
      list.push(exp.badge, exp.title, exp.body, exp.tip ?? "");
      for (const ex of exp.examples) list.push(ex.gu, ex.latin, ex.en);
    }
    for (const sg of lesson.spellingGrammar ?? []) {
      list.push(sg.promptEn, sg.explanation, sg.promptGu ?? "", sg.gu ?? "", sg.en ?? "");
      for (const opt of sg.options ?? []) list.push(opt.gu, opt.latin, opt.en ?? "");
    }
  }
  return list;
}
