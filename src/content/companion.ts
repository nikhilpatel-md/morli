/**
 * Morli v7.3: Morli companion moments (engagement roadmap item 3).
 * Morli greets the child by time of day, reacts kindly to their streak (never guilt or scare),
 * and tells a tiny story beat when a unit is finished. All lines are fixed, nothing random or bought.
 */

export type DayPart = "morning" | "afternoon" | "evening" | "night";

export type CompanionLine = { gu: string; latin: string; en: string };

export const TIME_GREETINGS: Record<DayPart, CompanionLine & { emoji: string; label: string }> = {
  morning: { gu: "સુપ્રભાત! ચાલો, આજે શીખીએ!", latin: "suprabhaat! chaalo, aaje shikhiye!", en: "Good morning! Let's learn today!", emoji: "🌅", label: "Good morning" },
  afternoon: { gu: "નમસ્તે! ચાલો, સાથે રમીએ અને શીખીએ!", latin: "namaste! chaalo, saathe ramiye ane shikhiye!", en: "Hello! Let's play and learn together!", emoji: "☀️", label: "Good afternoon" },
  evening: { gu: "શુભ સાંજ! મોરલી તમારી રાહ જુએ છે!", latin: "shubh saanj! morli tamaari raah jue chhe!", en: "Good evening! Morli was waiting for you!", emoji: "🌇", label: "Good evening" },
  night: { gu: "નમસ્તે! આજે થોડું શીખીએ?", latin: "namaste! aaje thodu shikhiye?", en: "Hello! Shall we learn a little today?", emoji: "🌙", label: "Hello" },
};

export type StreakMood = "new" | "today" | "keep" | "rest" | "back";

export const STREAK_LINES: Record<StreakMood, CompanionLine> = {
  new: { gu: "ચાલો, સાથે શરૂ કરીએ!", latin: "chaalo, saathe sharu kariye!", en: "Let's start together!" },
  today: { gu: "આજે તમે સરસ શીખ્યા! શાબાશ!", latin: "aaje tame saras shikhyaa! shaabaash!", en: "You learned so well today! Well done!" },
  keep: { gu: "શાબાશ! તમે રોજ આવો છો!", latin: "shaabaash! tame roj aavo chho!", en: "You come every day! Well done!" },
  rest: { gu: "આરામનો દિવસ હતો. ચાલો, આજે ફરી શીખીએ!", latin: "aaraamno divas hato. chaalo, aaje fari shikhiye!", en: "Yesterday was a rest day. Let's learn again today!" },
  back: { gu: "પાછા આવ્યા! મોરલી ખુશ છે. ચાલો, ફરી શરૂ કરીએ!", latin: "paachhaa aavyaa! morli khush chhe. chaalo, fari sharu kariye!", en: "Welcome back! Morli is happy. Let's start again!" },
};

export type StoryBeat = {
  levelId: number;
  unitTitle: string;
  emoji: string;
  artWord?: string;
  gu: string;
  latin: string;
  en: string;
  scene: [string, string];
};

/** One tiny story moment per unit, told when every lesson in that unit is finished. */
export const STORY_BEATS: StoryBeat[] = [
  {
    levelId: 0,
    unitTitle: "First Vowels",
    emoji: "🔴",
    artWord: "અનાર",
    gu: "મોરલીને બગીચામાં અનાર મળ્યો! અ થી અનાર!",
    latin: "morline bagichaamaa anaar malyo! a thi anaar!",
    en: "Morli found a pomegranate in the garden! અ says a, like the start of અનાર.",
    scene: ["#bfe9ff", "#eaf8ff"],
  },
  {
    levelId: 1,
    unitTitle: "First Consonants",
    emoji: "🪁",
    gu: "મોરલીએ પહેલી વાર પતંગ ઉડાવ્યો! ક થી કેળું, મોરલી ખુશ!",
    latin: "morlie paheli vaar patang udaavyo! ka thi kelu, morli khush!",
    en: "Morli flew a kite for the first time and shared a banana with friends!",
    scene: ["#d7f0ff", "#f4fbff"],
  },
  {
    levelId: 2,
    unitTitle: "Everyday Consonants",
    emoji: "🏡",
    gu: "મોરલી ઘરે આવ્યો અને બધાને નમસ્તે કહ્યું!",
    latin: "morli ghare aavyo ane badhaane namaste kahyu!",
    en: "Morli came home and said namaste to everyone!",
    scene: ["#fff1d6", "#fffaf0"],
  },
  {
    levelId: 3,
    unitTitle: "More Consonants & Nature",
    emoji: "🌳",
    gu: "મોરલી જંગલમાં ફરવા ગયો અને ઝાડ પર પંખી જોયું!",
    latin: "morli jangalmaa farvaa gayo ane jhaad par pankhi joyu!",
    en: "Morli went for a walk and saw a bird in a tree!",
    scene: ["#dcf5cf", "#f3fbef"],
  },
  {
    levelId: 4,
    unitTitle: "Vowel Signs & Matras",
    emoji: "✨",
    gu: "હવે મોરલી કાના સાથે શબ્દો વાંચે છે! ક + ા = કા!",
    latin: "have morli kaanaa saathe shabdo vaanche chhe! ka + aa = kaa!",
    en: "Now Morli reads words with vowel signs, like ક + ા = કા!",
    scene: ["#efe4ff", "#faf6ff"],
  },
  {
    levelId: 5,
    unitTitle: "Everyday Phrases, Grammar & Punctuation",
    emoji: "🎉",
    gu: "મોરલી હવે ગુજરાતીમાં વાત કરે છે! તમે પણ! શાબાશ!",
    latin: "morli have gujaraatimaa vaat kare chhe! tame pan! shaabaash!",
    en: "Morli can talk in Gujarati now, and so can you! Well done!",
    scene: ["#ffe0ec", "#fff6fa"],
  },
];

export const STORY_BEAT_INTRO: CompanionLine = {
  gu: "મોરલીની વાર્તા! તમે આખું યુનિટ પૂરું કર્યું!",
  latin: "morlini vaartaa! tame aakhu unit puru karyu!",
  en: "Morli's story! You finished the whole unit!",
};

export function companionSpokenLines(): string[] {
  return [
    ...Object.values(TIME_GREETINGS).map((g) => g.gu),
    ...Object.values(STREAK_LINES).map((s) => s.gu),
    STORY_BEAT_INTRO.gu,
    ...STORY_BEATS.map((b) => b.gu),
  ];
}
