export type FamilyMission = {
  id: string;
  title: string;
  prompt: string;
  gu: string;
  latin: string;
  emoji: string;
  rewardGems: number;
};

export const DAILY_MISSIONS: FamilyMission[] = [
  {
    id: "m-water",
    title: "Ask for Water",
    prompt: "Ask Baa, Dada, Mom, or Dad for water in Gujarati today.",
    gu: "પાણી",
    latin: "paani",
    emoji: "💧",
    rewardGems: 15,
  },
  {
    id: "m-sit",
    title: "Warm Welcome",
    prompt: "Say 'Come, sit down' in Gujarati when someone walks into the room.",
    gu: "આવો, બેસો",
    latin: "aavo, beso",
    emoji: "🪑",
    rewardGems: 15,
  },
  {
    id: "m-fruit",
    title: "Snack Time Fruit",
    prompt: "Point to a piece of fruit at snack time and name it in Gujarati.",
    gu: "ફળ",
    latin: "fal",
    emoji: "🍎",
    rewardGems: 15,
  },
  {
    id: "m-thanks",
    title: "Say Thank You",
    prompt: "Thank a grown-up or sibling in Gujarati after they help you.",
    gu: "આભાર",
    latin: "aabhaar",
    emoji: "🙏",
    rewardGems: 15,
  },
  {
    id: "m-kemchho",
    title: "Friendly Check-In",
    prompt: "Ask someone in your family 'How are you?' in Gujarati.",
    gu: "કેમ છો?",
    latin: "kem chho?",
    emoji: "😊",
    rewardGems: 15,
  },
  {
    id: "m-milk",
    title: "Milk Time",
    prompt: "Say the Gujarati word for milk at breakfast or bedtime.",
    gu: "દૂધ",
    latin: "doodh",
    emoji: "🥛",
    rewardGems: 15,
  },
  {
    id: "m-flower",
    title: "Spot a Flower",
    prompt: "Find a flower outside or in a picture and say its Gujarati word.",
    gu: "ફૂલ",
    latin: "fool",
    emoji: "🌼",
    rewardGems: 15,
  },
  {
    id: "m-home",
    title: "Happy Home",
    prompt: "Say the Gujarati word for home when you walk through the front door.",
    gu: "ઘર",
    latin: "ghar",
    emoji: "🏠",
    rewardGems: 15,
  },
  {
    id: "m-mango",
    title: "Mango Smile",
    prompt: "Tell someone in your family the Gujarati word for mango!",
    gu: "કેરી",
    latin: "keri",
    emoji: "🥭",
    rewardGems: 15,
  },
  {
    id: "m-sky",
    title: "Look Up!",
    prompt: "Look outside at the sky and say its Gujarati name to a grown-up.",
    gu: "આકાશ",
    latin: "aakaash",
    emoji: "☁️",
    rewardGems: 15,
  },
  {
    id: "m-count",
    title: "Count to Three",
    prompt: "Count three toys or snacks out loud in Gujarati.",
    gu: "એક, બે, ત્રણ",
    latin: "ek, be, tran",
    emoji: "🔢",
    rewardGems: 15,
  },
  {
    id: "m-tree",
    title: "Tree Spotter",
    prompt: "Point to a tree outside and say its Gujarati name.",
    gu: "ઝાડ",
    latin: "jhaad",
    emoji: "🌳",
    rewardGems: 15,
  },
  {
    id: "m-sweet",
    title: "Sweet Word",
    prompt: "Teach a grown-up or sibling the Gujarati word for a sweet ladoo.",
    gu: "લાડુ",
    latin: "laadu",
    emoji: "🟡",
    rewardGems: 15,
  },
  {
    id: "m-book",
    title: "Reading Buddy",
    prompt: "Hold up your favorite book and say the Gujarati word for book.",
    gu: "પુસ્તક",
    latin: "pustak",
    emoji: "📖",
    rewardGems: 15,
  },
  {
    id: "m-moon",
    title: "Evening Sky",
    prompt: "Look for the moon tonight and say its Gujarati name!",
    gu: "ચાંદો",
    latin: "chaando",
    emoji: "🌙",
    rewardGems: 15,
  },
  {
    id: "m-eat",
    title: "Mealtime Helper",
    prompt: "Invite your family to eat together in Gujarati at dinner.",
    gu: "ચાલો, સાથે ખાઈએ!",
    latin: "chaalo, saathe khaaiye!",
    emoji: "🍽️",
    rewardGems: 15,
  },
];

/** Returns today's local YYYY-MM-DD key. */
export function localDateKey(now = Date.now()): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Deterministically picks one Daily Family Mission per local calendar date. */
export function getDailyMission(now = Date.now()): { dateKey: string; mission: FamilyMission } {
  const dateKey = localDateKey(now);
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const mission = DAILY_MISSIONS[hash % DAILY_MISSIONS.length];
  return { dateKey, mission };
}
