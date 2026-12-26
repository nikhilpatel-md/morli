/**
 * v6.8 Morli's daily quests: three small goals a day. Finishing all three wins one peacock feather.
 * Seven feathers fill a fan. Feathers are never lost, never random, and never sold.
 */
export type QuestKind = "learn" | "trace" | "play";

export type DailyQuest = {
  id: QuestKind;
  label: string;
  emoji: string;
  goal: number;
};

export const DAILY_QUESTS: readonly DailyQuest[] = [
  { id: "learn", label: "Finish a lesson or story", emoji: "📖", goal: 1 },
  { id: "trace", label: "Trace letters 3 times", emoji: "✏️", goal: 3 },
  { id: "play", label: "Play a word game", emoji: "🎮", goal: 1 },
];

export const FAN_SIZE = 7;
export const QUEST_REWARD_GEMS = 10;

/** Fans fill in this fixed order, then start again from the first one. */
export const FEATHER_FANS: readonly { id: string; name: string; colors: readonly string[] }[] = [
  { id: "rainbow", name: "Rainbow Fan", colors: ["#ff4b4b", "#ff9600", "#ffc800", "#58cc02", "#1cb0f6", "#4f6bed", "#a855f7"] },
  { id: "sunrise", name: "Sunrise Fan", colors: ["#f97316", "#fb923c", "#fbbf24", "#fde047", "#fbbf24", "#fb923c", "#f97316"] },
  { id: "lotus", name: "Lotus Fan", colors: ["#db2777", "#ec4899", "#f472b6", "#f9a8d4", "#f472b6", "#ec4899", "#db2777"] },
  { id: "festival", name: "Festival Fan", colors: ["#7c3aed", "#f59e0b", "#0f8f86", "#e11d48", "#0f8f86", "#f59e0b", "#7c3aed"] },
];

export const QUEST_LINES = {
  newFeather: "મોરને નવું પીંછું મળ્યું!",
  fanDone: "વાહ! બધાં પીંછાં મળી ગયાં!",
} as const;

export function questSpokenLines(): string[] {
  return Object.values(QUEST_LINES);
}
