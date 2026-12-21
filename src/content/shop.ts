export type ShopCategory = "feather" | "flower" | "kite";

export type ShopItem = {
  id: string;
  category: ShopCategory;
  name: string;
  gu: string;
  emoji: string;
  cost: number;
  description: string;
  /** Primary & accent colors for visual rendering */
  colors: [string, string, string];
};

export const DEFAULT_EQUIPPED_SHOP = {
  feather: "feather-royal",
  flower: "flower-marigold",
  kite: "kite-rainbow",
} as const;

export const SHOP_ITEMS: ShopItem[] = [
  // Morli Feathers
  {
    id: "feather-royal",
    category: "feather",
    name: "Royal Peacock",
    gu: "મોરપીંછ",
    emoji: "🦚",
    cost: 0,
    description: "Morli's classic teal and ocean feathers",
    colors: ["#0f8f86", "#147aaf", "#2f8f55"],
  },
  {
    id: "feather-sunrise",
    category: "feather",
    name: "Golden Sunrise",
    gu: "સોનેરી મોર",
    emoji: "🌅",
    cost: 30,
    description: "Warm marigold and golden morning feathers",
    colors: ["#f59e0b", "#ef8b1f", "#d97706"],
  },
  {
    id: "feather-lotus",
    category: "feather",
    name: "Lotus Pink",
    gu: "કમળ મોર",
    emoji: "🪷",
    cost: 45,
    description: "Bright pink lotus and berry feathers",
    colors: ["#ec4899", "#db2777", "#a855f7"],
  },
  {
    id: "feather-festive",
    category: "feather",
    name: "Festive Sparkle",
    gu: "ઉત્સવ મોર",
    emoji: "✨",
    cost: 60,
    description: "Royal violet and golden festive feathers",
    colors: ["#7c3aed", "#9333ea", "#f59e0b"],
  },

  // Garden Flowers
  {
    id: "flower-marigold",
    category: "flower",
    name: "Marigold",
    gu: "ગલગોટો",
    emoji: "🌼",
    cost: 0,
    description: "Sunny orange-gold marigold blooms",
    colors: ["#f59e0b", "#fbbf24", "#d97706"],
  },
  {
    id: "flower-lotus",
    category: "flower",
    name: "Pink Lotus",
    gu: "કમળ",
    emoji: "🪷",
    cost: 25,
    description: "Graceful pink lotus for Morli's garden",
    colors: ["#f472b6", "#ec4899", "#fbcfe8"],
  },
  {
    id: "flower-hibiscus",
    category: "flower",
    name: "Bright Hibiscus",
    gu: "જાસૂદ",
    emoji: "🌺",
    cost: 40,
    description: "Vibrant red-pink hibiscus blossoms",
    colors: ["#f43f5e", "#e11d48", "#fda4af"],
  },
  {
    id: "flower-jasmine",
    category: "flower",
    name: "Sweet Jasmine",
    gu: "મોગરો",
    emoji: "🌸",
    cost: 55,
    description: "Fragrant white-and-blush jasmine blooms",
    colors: ["#f9a8d4", "#f472b6", "#fde68a"],
  },

  // Kite Designs
  {
    id: "kite-rainbow",
    category: "kite",
    name: "Uttarayan Rainbow",
    gu: "રંગીન પતંગ",
    emoji: "🪁",
    cost: 0,
    description: "Classic colorful Makar Sankranti kites",
    colors: ["#ef4444", "#f59e0b", "#1cb0f6"],
  },
  {
    id: "kite-sun",
    category: "kite",
    name: "Golden Sun",
    gu: "સૂરજ પતંગ",
    emoji: "☀️",
    cost: 30,
    description: "Bright saffron and sunshine gold kites",
    colors: ["#f59e0b", "#fbbf24", "#ea580c"],
  },
  {
    id: "kite-starburst",
    category: "kite",
    name: "Starburst",
    gu: "તારા પતંગ",
    emoji: "🌟",
    cost: 45,
    description: "Berry magenta and royal violet kites",
    colors: ["#ec4899", "#8b5cf6", "#06b6d4"],
  },
  {
    id: "kite-peacock",
    category: "kite",
    name: "Peacock Kite",
    gu: "મોર પતંગ",
    emoji: "🦚",
    cost: 65,
    description: "Emerald teal and sapphire peacock kites",
    colors: ["#0f8f86", "#147aaf", "#58cc02"],
  },
];

export const SHOP_ITEM_BY_ID: Record<string, ShopItem> = Object.fromEntries(
  SHOP_ITEMS.map((item) => [item.id, item])
);

export function getShopItem(id: string | undefined, category: ShopCategory): ShopItem {
  if (id && SHOP_ITEM_BY_ID[id] && SHOP_ITEM_BY_ID[id].category === category) {
    return SHOP_ITEM_BY_ID[id];
  }
  return SHOP_ITEM_BY_ID[DEFAULT_EQUIPPED_SHOP[category]];
}
