/**
 * Morli v6.5: Sticker Album.
 * Original Gujarati-themed stickers earned by learning. One new sticker per day, the first time the
 * child finishes a lesson, story, review, letter practice, or game that day. The order is fixed and
 * shown ahead of time (the next sticker is a silhouette), so there is nothing random or purchasable.
 */

export type StickerArt =
  | "peacock"
  | "elephant"
  | "rabbit"
  | "cat"
  | "camel"
  | "horse"
  | "diya"
  | "kite"
  | "drum"
  | "bell"
  | "flower"
  | "rangoli"
  | "mango"
  | "banana"
  | "pomegranate"
  | "rotli"
  | "ladoo"
  | "mangotree"
  | "star"
  | "moon"
  | "house"
  | "umbrella"
  | "book"
  | "train";

export type StickerPage = "Animal Friends" | "Festival Fun" | "Fruits & Treats" | "Little Treasures";

export type Sticker = {
  id: string;
  gu: string;
  latin: string;
  en: string;
  art: StickerArt;
  page: StickerPage;
  /** Background colors of the sticker circle */
  colors: [string, string];
};

export const STICKER_PAGES: StickerPage[] = ["Animal Friends", "Festival Fun", "Fruits & Treats", "Little Treasures"];

export const STICKERS: Sticker[] = [
  { id: "st-mor", gu: "મોર", latin: "mor", en: "peacock", art: "peacock", page: "Animal Friends", colors: ["#d9f7f3", "#8fe3d8"] },
  { id: "st-hathi", gu: "હાથી", latin: "haathi", en: "elephant", art: "elephant", page: "Animal Friends", colors: ["#e8eefc", "#b9c8f2"] },
  { id: "st-saslu", gu: "સસલું", latin: "saslu", en: "rabbit", art: "rabbit", page: "Animal Friends", colors: ["#fff1f6", "#f9c6da"] },
  { id: "st-biladi", gu: "બિલાડી", latin: "bilaadi", en: "cat", art: "cat", page: "Animal Friends", colors: ["#fff6e0", "#ffd98a"] },
  { id: "st-unt", gu: "ઊંટ", latin: "oont", en: "camel", art: "camel", page: "Animal Friends", colors: ["#fff3df", "#f3c98b"] },
  { id: "st-ghodo", gu: "ઘોડો", latin: "ghodo", en: "horse", art: "horse", page: "Animal Friends", colors: ["#f3ecff", "#cdb8f5"] },

  { id: "st-divo", gu: "દીવો", latin: "deevo", en: "lamp", art: "diya", page: "Festival Fun", colors: ["#fff4d6", "#ffc861"] },
  { id: "st-patang", gu: "પતંગ", latin: "patang", en: "kite", art: "kite", page: "Festival Fun", colors: ["#e6f6ff", "#9fdcff"] },
  { id: "st-dhol", gu: "ઢોલ", latin: "dhol", en: "drum", art: "drum", page: "Festival Fun", colors: ["#ffecec", "#ffb3b3"] },
  { id: "st-ghant", gu: "ઘંટ", latin: "ghant", en: "bell", art: "bell", page: "Festival Fun", colors: ["#fff8dc", "#f5dc7a"] },
  { id: "st-phool", gu: "ફૂલ", latin: "phool", en: "flower", art: "flower", page: "Festival Fun", colors: ["#fff0f7", "#f7b6d5"] },
  { id: "st-rangoli", gu: "રંગોળી", latin: "rangoli", en: "rangoli", art: "rangoli", page: "Festival Fun", colors: ["#f1ecff", "#c3b1f7"] },

  { id: "st-keri", gu: "કેરી", latin: "keri", en: "mango", art: "mango", page: "Fruits & Treats", colors: ["#fff7d1", "#ffd95c"] },
  { id: "st-kelu", gu: "કેળું", latin: "kelu", en: "banana", art: "banana", page: "Fruits & Treats", colors: ["#fffbe0", "#f6e27a"] },
  { id: "st-dadam", gu: "દાડમ", latin: "daadam", en: "pomegranate", art: "pomegranate", page: "Fruits & Treats", colors: ["#ffe9ee", "#f79ab0"] },
  { id: "st-rotli", gu: "રોટલી", latin: "rotli", en: "rotli", art: "rotli", page: "Fruits & Treats", colors: ["#fff4e3", "#f0cf9c"] },
  { id: "st-ladu", gu: "લાડુ", latin: "laadu", en: "ladoo", art: "ladoo", page: "Fruits & Treats", colors: ["#fff6d9", "#f7cf62"] },
  { id: "st-ambo", gu: "આંબો", latin: "aambo", en: "mango tree", art: "mangotree", page: "Fruits & Treats", colors: ["#eafbe3", "#a9e08f"] },

  { id: "st-taro", gu: "તારો", latin: "taaro", en: "star", art: "star", page: "Little Treasures", colors: ["#eef0ff", "#b7bef7"] },
  { id: "st-chando", gu: "ચાંદો", latin: "chaando", en: "moon", art: "moon", page: "Little Treasures", colors: ["#e9edff", "#aeb8f0"] },
  { id: "st-ghar", gu: "ઘર", latin: "ghar", en: "house", art: "house", page: "Little Treasures", colors: ["#fff0e6", "#f8bf9a"] },
  { id: "st-chhatri", gu: "છત્રી", latin: "chhatri", en: "umbrella", art: "umbrella", page: "Little Treasures", colors: ["#e8f8ff", "#9fd8f5"] },
  { id: "st-pustak", gu: "પુસ્તક", latin: "pustak", en: "book", art: "book", page: "Little Treasures", colors: ["#eafaf0", "#a5e3bd"] },
  { id: "st-gadi", gu: "ગાડી", latin: "gaadi", en: "train", art: "train", page: "Little Treasures", colors: ["#fff1e8", "#f9b98f"] },
];

export const STICKER_BY_ID: Record<string, Sticker> = Object.fromEntries(STICKERS.map((s) => [s.id, s]));

/** Spoken lines for the sticker celebration and the come-back-tomorrow teaser. */
export const STICKER_LINES = {
  newSticker: "નવું સ્ટીકર મળ્યું!",
  comeBack: "કાલે ફરી મળીએ!",
  albumDone: "આખું આલ્બમ ભરાઈ ગયું!",
} as const;

export function stickerSpokenLines(): string[] {
  return [...STICKERS.map((s) => s.gu), ...Object.values(STICKER_LINES)];
}
