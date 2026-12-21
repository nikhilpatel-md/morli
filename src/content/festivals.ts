export type FestivalId = "uttarayan" | "holi" | "navratri" | "diwali";

export type FestivalWord = {
  gu: string;
  latin: string;
  en: string;
  emoji: string;
};

export type FestivalEvent = {
  id: FestivalId;
  name: string;
  gu: string;
  dateLabel: string;
  featured?: boolean;
  emoji: string;
  tagline: string;
  gameTitle: string;
  gamePrompt: string;
  gradient: string;
  accentColor: string;
  rewardGems: number;
  words: FestivalWord[];
};

export const FESTIVAL_EVENTS: FestivalEvent[] = [
  {
    id: "uttarayan",
    name: "Uttarayan",
    gu: "ઉત્તરાયણ",
    dateLabel: "January 14",
    featured: true,
    emoji: "🪁",
    tagline: "Fly colorful kites in the sunny winter sky!",
    gameTitle: "Uttarayan Kite Catch",
    gamePrompt: "Hear the Gujarati word and catch the matching flying kite!",
    gradient: "from-[#1cb0f6] to-[#0ea5e9]",
    accentColor: "#0284c7",
    rewardGems: 20,
    words: [
      { gu: "પતંગ", latin: "patang", en: "kite", emoji: "🪁" },
      { gu: "ફિરકી", latin: "firki", en: "kite spool", emoji: "🧵" },
      { gu: "આકાશ", latin: "aakaash", en: "sky", emoji: "☁️" },
      { gu: "તલના લાડુ", latin: "talna laadu", en: "sesame sweet", emoji: "🟡" },
    ],
  },
  {
    id: "holi",
    name: "Holi",
    gu: "હોળી",
    dateLabel: "Spring",
    emoji: "🎨",
    tagline: "Celebrate spring with bright colors, flowers, and sweets!",
    gameTitle: "Color Splash Match",
    gamePrompt: "Listen to the Holi word and tap the matching color splash!",
    gradient: "from-[#ec4899] to-[#f97316]",
    accentColor: "#db2777",
    rewardGems: 20,
    words: [
      { gu: "રંગ", latin: "rang", en: "color", emoji: "🎨" },
      { gu: "પિચકારી", latin: "pichkaari", en: "water squirter", emoji: "💦" },
      { gu: "ફૂલ", latin: "fool", en: "flower", emoji: "🌺" },
      { gu: "મીઠાઈ", latin: "mithaai", en: "sweets", emoji: "🍬" },
    ],
  },
  {
    id: "navratri",
    name: "Navratri",
    gu: "નવરાત્રી",
    dateLabel: "Autumn",
    emoji: "🪘",
    tagline: "Clap, spin, and dance Garba with family and friends!",
    gameTitle: "Garba Rhythm Match",
    gamePrompt: "Tap the matching Navratri word card to keep the Garba beat!",
    gradient: "from-[#9333ea] to-[#ec4899]",
    accentColor: "#7e22ce",
    rewardGems: 20,
    words: [
      { gu: "ગરબા", latin: "garba", en: "circle dance", emoji: "💃" },
      { gu: "દાંડિયા", latin: "daandiya", en: "dance sticks", emoji: "🥢" },
      { gu: "માતાજી", latin: "maataaji", en: "Mother Goddess", emoji: "🙏" },
      { gu: "તાળી", latin: "taali", en: "clap", emoji: "👏" },
    ],
  },
  {
    id: "diwali",
    name: "Diwali",
    gu: "દિવાળી",
    dateLabel: "Autumn",
    emoji: "🪔",
    tagline: "Light warm diyas and share joy with everyone!",
    gameTitle: "Light the Diya",
    gamePrompt: "Pick the right Diwali word to light up all 4 glowing diyas!",
    gradient: "from-[#f59e0b] to-[#ea580c]",
    accentColor: "#d97706",
    rewardGems: 20,
    words: [
      { gu: "દીવો", latin: "deevo", en: "clay lamp", emoji: "🪔" },
      { gu: "રંગોળી", latin: "rangoli", en: "colorful floor art", emoji: "🌸" },
      { gu: "લાડુ", latin: "laadu", en: "sweet ladoo", emoji: "🟡" },
      { gu: "શુભ દિવાળી", latin: "shubh diwaali", en: "Happy Diwali", emoji: "✨" },
    ],
  },
];

export const FESTIVAL_BY_ID: Record<FestivalId, FestivalEvent> = Object.fromEntries(
  FESTIVAL_EVENTS.map((f) => [f.id, f])
) as Record<FestivalId, FestivalEvent>;
