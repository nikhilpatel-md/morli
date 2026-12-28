import type { WordBankEntry } from "./types";

/**
 * Morli v7.0 Expanded Kid Word Bank (165+ simple Gujarati words).
 * Grouped by unit and by consonant / vowel mark (matra) already taught.
 * Rules:
 * - Strictly Gujarati BAPS vegetarian kid vocabulary.
 * - Zero copyrighted characters, zero family names.
 * - Every word uses ONLY letters and matras taught up to its levelId.
 */
const W = (
  id: string,
  gu: string,
  latin: string,
  en: string,
  emoji: string,
  levelId: number,
  groupTag: string,
  groupLabel: string
): WordBankEntry => ({ id, gu, latin, en, emoji, levelId, groupTag, groupLabel });

export const WORD_BANK: WordBankEntry[] = [
  // =========================================================================
  // UNIT 2 (levelId 1): Pure consonants ક ખ ગ ઘ ચ છ જ ઝ (no matras)
  // =========================================================================
  W("wb-u2-1", "જગ", "jag", "jug", "🫗", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-2", "ગજ", "gaj", "elephant", "🐘", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-3", "ખગ", "khag", "bird", "🐦", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-4", "ચખ", "chakh", "taste", "😋", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-5", "છગ", "chhag", "six-step", "6️⃣", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-6", "ઘચ", "ghach", "thick", "🧱", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-7", "કચ", "kach", "hair lock", "💇", 1, "u2-c", "Unit 2 · First Consonants"),
  W("wb-u2-8", "જખ", "jakh", "quiet", "🤫", 1, "u2-c", "Unit 2 · First Consonants"),

  // =========================================================================
  // UNIT 3 (levelId 2): Adds ટ ઠ ડ ઢ ત થ દ ધ ન (no matras)
  // =========================================================================
  W("wb-u3-1", "ધન", "dhan", "treasure", "💰", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-2", "તન", "tan", "body", "🧍", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-3", "જતન", "jatan", "care", "💚", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-4", "કનક", "kanak", "gold", "✨", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-5", "નટ", "nat", "acrobat", "🤸", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-6", "તટ", "tat", "riverbank", "🏞️", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-7", "ગઢ", "gadh", "fort", "🏰", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-8", "ઘટ", "ghat", "clay pot", "🏺", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-9", "જન", "jan", "people", "👥", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-10", "નખ", "nakh", "fingernail", "💅", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-11", "છત", "chhat", "roof", "🏠", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-12", "જડ", "jad", "root", "🌱", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-13", "દડ", "dad", "roll", "⚽", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-14", "નગ", "nag", "gem", "💎", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-15", "ખત", "khat", "letter", "✉️", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-16", "ઘન", "ghan", "cloud", "☁️", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-17", "કદ", "kad", "size", "📏", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-18", "ગગન", "gagan", "sky", "🌌", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-19", "જગત", "jagat", "world", "🌍", 2, "u3-c", "Unit 3 · Everyday Consonants"),
  W("wb-u3-20", "ચટ", "chat", "quick", "⚡", 2, "u3-c", "Unit 3 · Everyday Consonants"),

  // =========================================================================
  // UNIT 4 (levelId 3): All consonants પ ફ બ ભ મ ય ર લ વ શ સ હ ળ (no matras)
  // =========================================================================
  W("wb-u4-1", "ઘર", "ghar", "house", "🏡", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-2", "ફળ", "fal", "fruit", "🍎", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-3", "બસ", "bas", "bus", "🚌", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-4", "દસ", "das", "ten", "🔟", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-5", "વડ", "vad", "banyan tree", "🌳", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-6", "જળ", "jal", "water", "💧", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-7", "નળ", "nal", "faucet", "🚰", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-8", "રથ", "rath", "chariot", "🛞", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-9", "વન", "van", "forest", "🌲", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-10", "મન", "man", "mind", "🧠", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-11", "હસ", "has", "smile", "😊", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-12", "પગ", "pag", "foot", "🦶", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-13", "રસ", "ras", "juice", "🧃", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-14", "હળ", "hal", "plow", "🚜", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-15", "કપ", "kap", "cup", "☕", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-16", "ગમ", "gam", "like", "💛", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-17", "ચલ", "chal", "walk", "🚶", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-18", "પળ", "pal", "moment", "⏱️", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-19", "બળ", "bal", "strength", "💪", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-20", "મધ", "madh", "honey", "🍯", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-21", "લય", "lay", "rhythm", "🎶", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-22", "વર", "var", "blessing", "🙏", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-23", "સચ", "sach", "truth", "✅", 3, "u4-2", "Unit 4 · 2-Letter Words"),
  W("wb-u4-24", "ડર", "dar", "fear", "😮", 3, "u4-2", "Unit 4 · 2-Letter Words"),

  // Unit 4 · 3-Letter Words (no matras)
  W("wb-u4-25", "કમળ", "kamal", "lotus", "🪷", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-26", "મગર", "magar", "crocodile", "🐊", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-27", "નમન", "naman", "bow", "🙏", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-28", "પવન", "pavan", "wind", "🌬️", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-29", "ભજન", "bhajan", "devotional song", "🎵", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-30", "કલમ", "kalam", "pen", "🖊️", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-31", "નગર", "nagar", "town", "🏘️", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-32", "સમય", "samay", "time", "⏰", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-33", "નયન", "nayan", "eyes", "👀", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-34", "સહજ", "sahaj", "easy", "😌", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-35", "બતક", "batak", "duck", "🦆", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-36", "વજન", "vajan", "weight", "⚖️", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-37", "ગરમ", "garam", "warm", "🔥", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-38", "નરમ", "naram", "soft", "☁️", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-39", "સરસ", "saras", "nice", "🌟", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-40", "ચમક", "chamak", "sparkle", "✨", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-41", "સફર", "safar", "trip", "🧳", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-42", "રમત", "ramat", "game", "🎲", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-43", "મદદ", "madad", "help", "🤝", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-44", "બરફ", "baraf", "ice", "🧊", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-45", "સડક", "sadak", "road", "🛣️", 3, "u4-3", "Unit 4 · 3-Letter Words"),
  W("wb-u4-46", "અક્ષર", "akshar", "letter", "🔤", 3, "u4-3", "Unit 4 · 3-Letter Words"),

  // =========================================================================
  // UNIT 5 (levelId 4): Words grouped by Vowel Marks (Matras)
  // =========================================================================
  // ા (aa) Matra
  W("wb-m-aa-1", "મામા", "maamaa", "mom's brother", "👨", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-2", "દાદા", "daadaa", "grandpa", "👴", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-3", "બા", "baa", "grandma", "👵", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-4", "ગાય", "gaay", "cow", "🐄", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-5", "કાન", "kaan", "ear", "👂", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-6", "નાક", "naak", "nose", "👃", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-7", "હાથ", "haath", "hand", "✋", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-8", "ગામ", "gaam", "village", "🏡", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-9", "નામ", "naam", "name", "🏷️", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-10", "તાળું", "taalu", "lock", "🔒", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-11", "તારા", "taaraa", "stars", "⭐", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-12", "માળા", "maalaa", "garland", "📿", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-13", "લાલ", "laal", "red", "🔴", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-14", "શાક", "shaak", "veggie curry", "🥘", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-15", "દાળ", "daal", "lentil soup", "🥣", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-16", "ભાત", "bhaat", "rice", "🍚", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-17", "રાજા", "raajaa", "king", "👑", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-18", "પાઠ", "paath", "lesson", "📖", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-19", "વાદળ", "vaadal", "cloud", "☁️", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-20", "ગાજર", "gaajar", "carrot", "🥕", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-21", "પાલક", "paalak", "spinach", "🥬", 4, "m-aa", "Matra ા (aa)"),
  W("wb-m-aa-22", "ધજા", "dhajaa", "flag", "🚩", 4, "m-aa", "Matra ા (aa)"),

  // િ (short i) Matra
  W("wb-m-i-1", "દિન", "din", "day", "☀️", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-2", "કિતાબ", "kitaab", "book", "📚", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-3", "પિતા", "pitaa", "father", "👨", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-4", "ગિટાર", "gitaar", "guitar", "🎸", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-5", "સિતાર", "sitaar", "sitar", "🪕", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-6", "વિમાન", "vimaan", "airplane", "✈️", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-7", "ટિકિટ", "tikit", "ticket", "🎟️", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-8", "દિશા", "dishaa", "direction", "🧭", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-9", "રવિ", "ravi", "sun", "☀️", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-10", "મિલન", "milan", "meeting", "🤗", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-11", "શિખર", "shikhar", "peak", "🏔️", 4, "m-i", "Matra િ (short i)"),
  W("wb-m-i-12", "દિલ", "dil", "heart", "❤️", 4, "m-i", "Matra િ (short i)"),

  // ી (long ee) Matra
  W("wb-m-ee-1", "માટી", "maatee", "soil", "🪴", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-2", "દાદી", "daadee", "grandma", "👵", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-3", "નદી", "nadee", "river", "🏞️", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-4", "માળી", "maalee", "gardener", "🧑‍🌾", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-5", "ગાડી", "gaadee", "car", "🚗", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-6", "ચાવી", "chaavee", "key", "🔑", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-7", "દીવો", "deevo", "lamp", "🪔", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-8", "ગીત", "geet", "song", "🎵", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-9", "લીલું", "leelu", "green", "🟢", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-10", "પીળું", "peelu", "yellow", "🟡", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-11", "હાથી", "haathee", "elephant", "🐘", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-12", "ચકલી", "chaklee", "sparrow", "🐦", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-13", "થાળી", "thaalee", "plate", "🍽️", 4, "m-ee", "Matra ી (long ee)"),
  W("wb-m-ee-14", "ખીર", "kheer", "sweet rice", "🍮", 4, "m-ee", "Matra ી (long ee)"),

  // ુ (short u) Matra
  W("wb-m-u-1", "લાડુ", "laadu", "ladoo", "🟠", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-2", "ગુલાબ", "gulaab", "rose", "🌹", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-3", "સાબુ", "saabu", "soap", "🧼", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-4", "મધુર", "madhur", "melodious", "🎶", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-5", "મુગટ", "mugat", "crown", "👑", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-6", "પુલ", "pul", "bridge", "🌉", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-7", "ખુશ", "khush", "happy", "😄", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-8", "ગુરુ", "guru", "teacher", "🙏", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-9", "ચતુર", "chatur", "clever", "🦊", 4, "m-u", "Matra ુ (short u)"),
  W("wb-m-u-10", "કુલ", "kul", "total", "🔢", 4, "m-u", "Matra ુ (short u)"),

  // ૂ (long oo) Matra
  W("wb-m-oo-1", "ફૂલ", "fool", "flower", "🌸", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-2", "દૂધ", "doodh", "milk", "🥛", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-3", "સૂરજ", "sooraj", "sun", "☀️", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-4", "પૂરી", "pooree", "puffed bread", "🫓", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-5", "દૂર", "door", "far", "🔭", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-6", "ધૂળ", "dhool", "dust", "💨", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-7", "બૂટ", "boot", "shoe", "👟", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-8", "મૂળા", "moolaa", "radish", "🥗", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-9", "ખજૂર", "khajoor", "dates", "🌴", 4, "m-oo", "Matra ૂ (long oo)"),
  W("wb-m-oo-10", "કપૂર", "kapoor", "camphor", "🕯️", 4, "m-oo", "Matra ૂ (long oo)"),

  // ે (e) & ૈ (ai) Matras
  W("wb-m-e-1", "કેરી", "keree", "mango", "🥭", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-2", "કેળું", "kelu", "banana", "🍌", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-3", "રેલ", "rel", "train", "🚂", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-4", "ખેતર", "khetar", "farm", "🌾", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-5", "મેળો", "melo", "fair", "🎡", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-6", "સેવ", "sev", "crunchy snack", "🥨", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-7", "થેલી", "thelee", "bag", "🎒", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-8", "પૈસા", "paisaa", "money", "🪙", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-9", "નૈયા", "naiyaa", "boat", "⛵", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-10", "મૈયા", "maiyaa", "mother", "👩", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-11", "તૈયાર", "taiyaar", "ready", "🏁", 4, "m-e", "Matras ે (e) & ૈ (ai)"),
  W("wb-m-e-12", "ભૈયા", "bhaiyaa", "brother", "👦", 4, "m-e", "Matras ે (e) & ૈ (ai)"),

  // ો (o) & ૌ (au) Matras
  W("wb-m-o-1", "મોર", "mor", "peacock", "🦚", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-2", "રોટલી", "rotlee", "roti", "🫓", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-3", "પોપટ", "popat", "parrot", "🦜", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-4", "ઘોડો", "ghodo", "horse", "🐎", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-5", "ટોપી", "topee", "hat", "🧢", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-6", "ઢોલ", "dhol", "drum", "🥁", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-7", "કોયલ", "koyal", "cuckoo", "🐦", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-8", "ચોક", "chok", "chalk", "🖍️", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-9", "દડો", "dado", "ball", "⚽", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-10", "મોતી", "motee", "pearl", "🫧", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-11", "નૌકા", "naukaa", "boat", "🚣", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-12", "ગૌરી", "gauree", "gentle cow", "🐄", 4, "m-o", "Matras ો (o) & ૌ (au)"),
  W("wb-m-o-13", "ચૌદ", "chaud", "fourteen", "🔢", 4, "m-o", "Matras ો (o) & ૌ (au)"),

  // ં (Anusvar)
  W("wb-m-am-1", "પતંગ", "patang", "kite", "🪁", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-2", "રંગ", "rang", "color", "🎨", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-3", "શંખ", "shankh", "conch shell", "🐚", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-4", "હંસ", "hans", "swan", "🦢", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-5", "ચાંદો", "chaando", "moon", "🌙", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-6", "મંદિર", "mandir", "temple", "🛕", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-7", "વાંદરો", "vaandaro", "monkey", "🐒", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-8", "દાંત", "daant", "teeth", "🦷", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-9", "પંખો", "pankho", "fan", "🌀", 4, "m-am", "Anusvar ં (nasal dot)"),
  W("wb-m-am-10", "ઘંટ", "ghant", "bell", "🔔", 4, "m-am", "Anusvar ં (nasal dot)"),

  // =========================================================================
  // UNIT 6 (levelId 5): Everyday Kid Words (Family, Food, Nature, Colors, Numbers)
  // =========================================================================
  W("wb-u6-1", "સફરજન", "safarjan", "apple", "🍎", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-2", "જલેબી", "jalebee", "jalebi", "🥨", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-3", "ઢોકળા", "dhoklaa", "dhokla", "🟨", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-4", "થેપલા", "theplaa", "thepla", "🫓", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-5", "ખીચડી", "kheechdee", "khichdi", "🍲", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-6", "પપૈયું", "papaiyu", "papaya", "🍈", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-7", "તરબૂચ", "tarbooch", "watermelon", "🍉", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-8", "ચીકુ", "cheeku", "chikoo", "🥝", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-9", "બટાકા", "bataakaa", "potato", "🥔", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-10", "ટામેટા", "taametaa", "tomato", "🍅", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-11", "દહીં", "dahee", "yogurt", "🥣", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),
  W("wb-u6-12", "લાપસી", "laapsee", "sweet wheat", "🍮", 5, "u6-food", "Unit 6 · Yummy Veg Foods"),

  W("wb-u6-13", "માતા", "maataa", "mother", "👩", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-14", "ભાઈ", "bhaaee", "brother", "👦", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-15", "બહેન", "bahen", "sister", "👧", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-16", "નાના", "naanaa", "mom's dad", "👴", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-17", "નાની", "naanee", "mom's mom", "👵", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-18", "કાકા", "kaakaa", "dad's brother", "👨", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-19", "કાકી", "kaakee", "aunt", "👩", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-20", "બગીચો", "bageecho", "garden", "🌷", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-21", "શાળા", "shaalaa", "school", "🏫", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-22", "પુસ્તક", "pustak", "book", "📘", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-23", "ખુરશી", "khurshee", "chair", "🪑", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-24", "બારી", "baaree", "window", "🪟", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-25", "દરવાજો", "darvaajo", "door", "🚪", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-26", "વાદળી", "vaadalee", "blue", "🔵", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-27", "સફેદ", "safed", "white", "⚪", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-28", "ગુલાબી", "gulaabee", "pink", "🩷", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-29", "કાળું", "kaalu", "black", "⚫", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-30", "સસલું", "saslu", "rabbit", "🐰", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-31", "બિલાડી", "bilaadee", "cat", "🐱", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-32", "કૂતરો", "kootaro", "dog", "🐶", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-33", "કાચબો", "kaachabo", "turtle", "🐢", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-34", "પતંગિયું", "patangiyu", "butterfly", "🦋", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-35", "વરસાદ", "varsaad", "rain", "🌧️", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-36", "સવાર", "savaar", "morning", "🌅", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-37", "સાંજ", "saanj", "evening", "🌇", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-38", "રાત", "raat", "night", "🌃", 5, "u6-life", "Unit 6 · Everyday Life"),
  W("wb-u6-39", "એક", "ek", "one", "1️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-40", "બે", "be", "two", "2️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-41", "વીસ", "vees", "twenty", "2️⃣0️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-42", "ચાર", "chaar", "four", "4️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-43", "પાંચ", "paanch", "five", "5️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-44", "છ", "chha", "six", "6️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-45", "સાત", "saat", "seven", "7️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-46", "આઠ", "aath", "eight", "8️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
  W("wb-u6-47", "નવ", "nav", "nine", "9️⃣", 5, "u6-num", "Unit 6 · Numbers 1-10"),
];

export function wordBankSpokenLines(): string[] {
  return Array.from(new Set(WORD_BANK.map((w) => w.gu)));
}

export function wordBankByGroup(): { tag: string; label: string; levelId: number; words: WordBankEntry[] }[] {
  const map = new Map<string, { tag: string; label: string; levelId: number; words: WordBankEntry[] }>();
  for (const w of WORD_BANK) {
    let g = map.get(w.groupTag);
    if (!g) {
      g = { tag: w.groupTag, label: w.groupLabel, levelId: w.levelId, words: [] };
      map.set(w.groupTag, g);
    }
    g.words.push(w);
  }
  return [...map.values()];
}
