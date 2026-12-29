/** v7.4: short mini-games and a fixed daily rotation. All rewards are known in advance. */
export type MiniGameId = "hide-seek" | "little-train" | "magic-bridge";

export type MiniGameMeta = {
  id: MiniGameId;
  title: string;
  guTitle: string;
  subtitle: string;
  icon: string;
  intro: string;
  bg: string;
  shadow: string;
  softBg: string;
};

export const MINI_GAMES: readonly MiniGameMeta[] = [
  {
    id: "hide-seek",
    title: "Morli's Hide and Seek",
    guTitle: "સંતાકૂકડી",
    subtitle: "Watch the pictures hide, then listen and find them!",
    icon: "🌿",
    intro: "ચાલો, મોરલી સાથે સંતાકૂકડી રમીએ!",
    bg: "#00a88f",
    shadow: "#087f6e",
    softBg: "#e6faf5",
  },
  {
    id: "little-train",
    title: "Morli's Little Train",
    guTitle: "નાની ટ્રેન",
    subtitle: "Listen to the passengers and put them on the train in order!",
    icon: "🚂",
    intro: "ચૂક ચૂક! ચાલો, મોરલીની ટ્રેનમાં જઈએ!",
    bg: "#5b6ee1",
    shadow: "#424fb8",
    softBg: "#eff1ff",
  },
  {
    id: "magic-bridge",
    title: "Morli's Magic Bridge",
    guTitle: "જાદુઈ પુલ",
    subtitle: "Fill in the missing piece and help Morli hop across!",
    icon: "🌈",
    intro: "ચાલો, મોરલીને પુલ પાર કરવામાં મદદ કરીએ!",
    bg: "#e8790c",
    shadow: "#bd5d05",
    softBg: "#fff4e5",
  },
];

export const MINI_GAME_FINISH_LINE = "શાબાશ! આખી રમત પૂરી થઈ ગઈ!";
export const SPOTLIGHT_GEMS = 5;

export function miniGameById(id: MiniGameId): MiniGameMeta {
  return MINI_GAMES.find((g) => g.id === id) ?? MINI_GAMES[0];
}

export function isMiniGameId(id: unknown): id is MiniGameId {
  return MINI_GAMES.some((g) => g.id === id);
}

export function miniGameSpokenLines(): string[] {
  return [...MINI_GAMES.map((g) => g.intro), MINI_GAME_FINISH_LINE];
}

export function cleanSpotlightDays(raw: unknown): Record<string, MiniGameId> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, MiniGameId> = {};
  for (const [day, id] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && isMiniGameId(id)) out[day] = id;
  }
  return out;
}
