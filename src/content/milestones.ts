/**
 * Morli v6.9: Sticker milestones (engagement roadmap item 1).
 * Reaching 7, 14, and 24 stickers opens a bonus album page: a little scene made of the stickers the
 * child already earned, where Morli dances. A weekly album goal (3 sticker days, Monday to Sunday)
 * adds a week star to the album. Everything is fixed and earned by learning: nothing random or bought.
 */

export type BonusScene = "garden" | "festival" | "starry";

export type BonusPage = {
  id: string;
  /** Stickers needed to open this page */
  at: 7 | 14 | 24;
  title: string;
  gu: string;
  latin: string;
  scene: BonusScene;
  /** Sticker ids placed in the scene (all earned by the time the page opens) */
  items: string[];
  sky: [string, string];
  ground: string;
};

export const BONUS_PAGES: BonusPage[] = [
  {
    id: "bonus-garden",
    at: 7,
    title: "Morli's Garden",
    gu: "મોરલીનો બગીચો",
    latin: "morlino bagicho",
    scene: "garden",
    items: ["st-mor", "st-hathi", "st-saslu", "st-biladi", "st-unt", "st-ghodo"],
    sky: ["#bfe9ff", "#eaf8ff"],
    ground: "#9fdb7a",
  },
  {
    id: "bonus-festival",
    at: 14,
    title: "Festival Night",
    gu: "તહેવારની રાત",
    latin: "tahevaarni raat",
    scene: "festival",
    items: ["st-divo", "st-patang", "st-dhol", "st-ghant", "st-phool", "st-rangoli"],
    sky: ["#2b2f6b", "#5a4fa3"],
    ground: "#3b3470",
  },
  {
    id: "bonus-stars",
    at: 24,
    title: "Starry Sky Party",
    gu: "તારાઓની મહેફિલ",
    latin: "taaraaoni mehfil",
    scene: "starry",
    items: ["st-mor", "st-taro", "st-chando", "st-ghar", "st-pustak", "st-gadi", "st-keri", "st-ladu"],
    sky: ["#141a3d", "#2d3a7a"],
    ground: "#26305f",
  },
];

export const BONUS_PAGE_BY_ID: Record<string, BonusPage> = Object.fromEntries(BONUS_PAGES.map((p) => [p.id, p]));

/** Sticker days needed in one Monday to Sunday week to win a week star. */
export const WEEKLY_STICKER_GOAL = 3;

export const MILESTONE_LINES = {
  newPage: "વાહ! નવું પાનું ખૂલ્યું!",
  weekStar: "શાબાશ! આ અઠવાડિયે ત્રણ દિવસ!",
} as const;

export function milestoneSpokenLines(): string[] {
  return [...Object.values(MILESTONE_LINES), ...BONUS_PAGES.map((p) => p.gu)];
}
