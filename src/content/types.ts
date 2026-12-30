export type ChildTrack = "young" | "reader";

/**
 * Learning track / legacy kid identifier.
 * "young": Ages 4-7 Picture & Trace track (always-visible sound hints).
 * "reader": Ages 8+ Reader & Builder track (fading hints & extra sentence building).
 */
export type KidId = ChildTrack | (string & {});

export function isYoungTrack(trackOrKid: KidId): boolean {
  return trackOrKid === "young";
}

export type ChildProfile = {
  id: string;
  name: string;
  /** Optional parent-edited Gujarati spelling for the Name Jigsaw */
  gujaratiName?: string;
  age: number;
  track: ChildTrack;
  avatar: string;
  color: string;
  progress: KidProgress;
};

export type AccountSession = {
  email: string;
  token: string;
  lastSyncedAt: number | null;
};

export type MatraBlend = {
  base: string;
  matra: string;
  result: string;
  latin: string;
};

export type GreetingId = "jsn" | "namaste" | "kemchho";

export type GreetingOption = {
  id: GreetingId;
  gu: string;
  latin: string;
  en: string;
  emoji: string;
};

export type StartWord = {
  gu: string;
  latin: string;
  en: string;
  emoji: string;
  /** True for advanced/literary bonus sounding-out words (e.g. ઐરાવત, ઔષધ). */
  isBonus?: boolean;
};

export type TeachItem = {
  id: string;
  gu: string;
  /** Optional custom spoken text (e.g. "ક અક્ષર" so single letters are spoken clearly). */
  say?: string;
  latin: string;
  en: string;
  emoji: string;
  /** Kid-friendly US-English mouth / sound cue. */
  mouthTip: string;
  /** True if introduced fresh in Morli. */
  isNew?: boolean;
  /** Single character to trace on TraceCanvas. */
  traceChar?: string;
  /** For Barakhadi / matra lessons: shows base + matra = result. */
  matraBlend?: MatraBlend;
  /** Item role in the Letters-First Duolingo lesson loop. */
  kind?: "letter" | "word" | "matra" | "phrase";
  /** For letter items: picture & starting word (e.g. અ -> અનાર pomegranate). */
  startWord?: StartWord;
  /** True for bonus sounding-out words (e.g. ગજ, ખગ, તન, કનક). */
  isBonus?: boolean;
};

export type DialogueLine = {
  speaker: string;
  emoji: string;
  gu: string;
  latin: string;
  en: string;
};

export type SentenceTask = {
  promptEn: string;
  tiles: string[];
  gu: string;
  latin: string;
};

export type GrammarTask = {
  promptEn: string;
  options: { gu: string; latin: string; en: string }[];
  correctIndex: number;
  explanation: string;
};

export type ComprehensionQuestion = {
  questionEn: string;
  options: string[];
  correctIndex: number;
};


export type ExplanationCard = {
  id: string;
  badge: string;
  title: string;
  body: string;
  tip?: string;
  examples: { gu: string; latin: string; en: string; emoji?: string }[];
};

export type SpellingGrammarTask = {
  id: string;
  kind: "spelling-pick" | "fix-sentence" | "punctuation-pick" | "order-words";
  promptEn: string;
  /** Optional Gujarati prompt or sentence with blank */
  promptGu?: string;
  /** Optional spoken Gujarati audio for the prompt */
  sayGu?: string;
  options?: { gu: string; latin: string; en?: string }[];
  correctIndex?: number;
  /** For order-words tasks */
  tiles?: string[];
  gu?: string;
  latin?: string;
  en?: string;
  explanation: string;
};

export type WordBankEntry = {
  id: string;
  gu: string;
  latin: string;
  en: string;
  emoji: string;
  levelId: number;
  groupTag: string;
  groupLabel: string;
};

export type Lesson = {
  id: string;
  levelId: number;
  code: string;
  title: string;
  subtitle: string;
  icon: string;
  isCheck?: boolean;
  /** Focus character for tracing inside the lesson. */
  traceChar: string;
  /** Items taught in this lesson. For a Unit Check, can be empty and pulls from reviewItemIds. */
  items: TeachItem[];
  /** Item IDs from earlier lessons for cumulative review inside the lesson or Unit Check. */
  reviewItemIds?: string[];
  /** Short dialogue or mini reading lines using taught words. */
  dialogue: DialogueLine[];
  /** Optional comprehension question. */
  comprehension?: ComprehensionQuestion;
  /** Word/syllable/phrase building tasks using learned letters & words. */
  sentences: SentenceTask[];
  /** Optional grammar choice. */
  grammar?: GrammarTask;
  /** Short kid-friendly explanation cards taught before they are quizzed (v7.0). */
  explanations?: ExplanationCard[];
  /** Spelling, punctuation, sentence-fix, and word-order tasks following explanations (v7.0). */
  spellingGrammar?: SpellingGrammarTask[];
  /** Optional consonant for an interactive Barakhadi matra-change ladder inside this lesson (v7.0). */
  matraDrillConsonant?: string;
};

export type Level = {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  color: string;
  bgTint: string;
  lessons: Lesson[];
};

export type LetterInfo = {
  gu: string;
  latin: string;
  hint: string;
  group: "vowel" | "dental" | "retroflex" | "aspirated" | "consonant" | "special";
  word: StartWord;
};

export type StoryWordToken = {
  gu: string;
  latin: string;
  en: string;
  emoji?: string;
  punct?: string;
  /** True when this word is a target study word highlighted in the story (v7.0). */
  highlight?: boolean;
};

export type StoryCheck =
  | {
      kind: "tap-word";
      promptEn: string;
      targetWordGu: string;
      explanation: string;
    }
  | {
      kind: "pick";
      promptEn: string;
      options: { label: string; gu?: string; emoji?: string }[];
      correctIndex: number;
      explanation: string;
    };

export type StorySceneAction = {
  label: string;
  doneLabel: string;
  emoji: string;
  revealNote: string;
};

export type StoryLine = {
  id: string;
  speaker: string;
  emoji: string;
  tokens: StoryWordToken[];
  gu: string;
  latin: string;
  en: string;
  /** Interactive tap/choice beat for this scene (Wave 2 #13). */
  sceneAction?: StorySceneAction;
  checkAfter?: StoryCheck;
};

export type StoryMatchPair = {
  gu: string;
  latin: string;
  en: string;
  emoji: string;
};

export type Story = {
  id: string;
  levelId: number;
  title: string;
  titleGu: string;
  subtitle: string;
  icon: string;
  badge: string;
  /** Target study words highlighted across the story (v7.0). */
  targetWords?: string[];
  lines: StoryLine[];
  matchPairs: StoryMatchPair[];
};

export type ArcadeGameId =
  | "balloon-pop"
  | "memory-flip"
  | "kite-catch"
  | "picture-dash"
  | "word-rocket"
  | "matra-magnet"
  | "sound-match"
  | "letter-catch";

export type ArcadeGameStats = {
  bestScore: number;
  bestStars: number;
  plays: number;
};

export type UnitGameKind = "match-pairs" | "sound-pop" | "word-builder";

export type UnitGameMeta = {
  id: string;
  levelId: number;
  kind: UnitGameKind;
  title: string;
  subtitle: string;
  icon: string;
};

export type SpacedRecord = {
  itemId: string;
  /** Interval in days: 1, 3, or 7 */
  intervalDays: 1 | 3 | 7;
  /** Epoch ms when next review is due */
  nextDueAt: number;
  /** Number of correct recalls */
  streak: number;
  lastReviewedAt: number;
};

/** v6.8 counts for one local day of Morli's daily quests */
export type QuestDay = { day: string; learn: number; trace: number; play: number };

export type KidProgress = {
  completedLessons: Record<string, number>;
  masteredLevels: Record<number, boolean>;
  stars: number;
  spaced: Record<string, SpacedRecord>;
  /** Total Duolingo-style XP earned across lessons, reviews, and letter tracing */
  xp: number;
  /** Consecutive active calendar days */
  streakDays: number;
  /** Local YYYY-MM-DD key of the last day the kid earned XP */
  lastActiveDay: string | null;
  /** Practice count per Gujarati letter character in the Letters & Tracing tab */
  practicedLetters: Record<string, number>;
  /** v7.2 Free Tracing Practice completion counts per item id (optional star/check) */
  tracedPractice?: Record<string, number>;
  /** Completed interactive tap-the-word stories (storyId -> count) */
  completedStories: Record<string, number>;
  /** Completed end-of-unit games (levelId -> count) */
  completedUnitGames: Record<number, number>;
  /** Arcade games best score, best stars, and play count per game */
  arcadeStats?: Record<string, ArcadeGameStats>;
  /** Local week key (Monday YYYY-MM-DD) when the 1 free weekly rest day was used (#18) */
  restDayUsedWeek?: string | null;
  /** Local YYYY-MM-DD when a free rest day automatically saved the streak (#18) */
  restDaySavedAt?: string | null;
  /** Bonus gems earned from Daily Family Missions & Festival Events (#15/#16/#17) */
  bonusGems?: number;
  /** Total gems spent in the Morli Gem Shop (#15) */
  gemsSpent?: number;
  /** Unlocked Morli Gem Shop item IDs (#15) */
  unlockedShopIds?: string[];
  /** Equipped Morli Gem Shop items (#15) */
  equippedShop?: {
    feather: string;
    flower: string;
    kite: string;
  };
  /** Completed Daily Family Missions mapped by local YYYY-MM-DD -> missionId (#16) */
  completedMissionDays?: Record<string, string>;
  /** Completed Festival Events mapped by festivalId -> play count (#17) */
  completedFestivals?: Record<string, number>;
  /** v6.5 Sticker Album: earned sticker ids, in the order they were earned */
  stickers?: string[];
  /** v6.5 Sticker Album: local YYYY-MM-DD -> sticker id earned that day ("album-complete" once the album is full) */
  stickerDays?: Record<string, string>;
  /** v6.6 Certificates: certificate id -> local YYYY-MM-DD it was earned */
  certificates?: Record<string, string>;
  /** v6.6 Certificates: ids whose celebration has already been shown */
  certificatesSeen?: string[];
  /** v6.6 Certificates: longest streak reached, so streak certificates stay earned after a streak restarts */
  bestStreakDays?: number;
  /** v6.8 Daily quests: today's counts */
  questToday?: QuestDay | null;
  /** v6.8 Daily quests: local YYYY-MM-DD of every day all three quests were done (one feather each) */
  featherDays?: string[];
  /** v6.8 Daily quests: how many feathers have already been celebrated */
  feathersSeen?: number;
  /** v6.9 Sticker milestones: bonus pages (7, 14, 24 stickers) whose celebration has been shown */
  milestonesSeen?: number[];
  /** v6.9 Weekly album goal: Monday keys of weeks whose week star celebration has been shown */
  weekStarsSeen?: string[];
  /** v7.3 Companion story beats: unit ids whose tiny Morli story has been shown */
  storyBeatsSeen?: number[];
  /** v7.4: local day -> game of the day finished that day. Each day gives one play ticket. */
  spotlightDays?: Record<string, import("./mini-games").MiniGameId>;
  /** v7.5 Parent weekly recap: dated lessons, practice time, and tricky items */
  recapHistory?: import("@/lib/recap-history").RecapHistory;
};

