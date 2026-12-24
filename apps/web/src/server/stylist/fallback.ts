import {
  SLOT_LABELS,
  SLOTS,
  type Garment,
  type Look,
  type Piece,
  type StylistReply,
} from "@/lib/look/schema";
import { previousLook, type Turn } from "./turn";
import { WARDROBE, type Occasion, type Option, type Weather } from "./wardrobe";

/** Whole words only, with the prefixes Hebrew glues on: "בחוף", "לחתונה", "כשקר". */
const words = (list: string) =>
  new RegExp(`(?<!\\p{L})ו?(?:כש|ש)?[בהלמכ]?(?:${list})(?!\\p{L})`, "u");

const WEATHER: [Weather, RegExp][] = [
  ["cold", words("קר|קרה|קור|חורף|חורפי|גשם|גשום|שלג|סופה")],
  ["warm", words("חם|חמה|חום|קיץ|קיצי|חוף|שמש|שרב")],
  ["mild", words("סתיו|אביב|נעים|מעונן")],
];
const OCCASION: [Occasion, RegExp][] = [
  ["evening", words("חתונה|ערב|אלגנטי|אלגנטית|חגיגי|חגיגית|מסיבה|דייט|אירוע|חג")],
  ["work", words("עבודה|ראיון|משרד|פגישה|מקצועי|מקצועית|כנס")],
  ["everyday", words("יומיומי|יומיומית|יומיום|נוח|נוחה|סופשבוע|סוף שבוע|טיול|קפה|לימודים|חברים")],
];
const STEMS: Partial<Record<Garment, string>> = {
  heels: "עקב",
  dress: "שמל",
  skirt: "חצאי",
  shorts: "קצר",
  jeans: "ג'ינס",
  sandals: "סנדל",
  sneakers: "סניקרס",
  loafers: "מוקסינ",
  boots: "מגפ",
  knit: "סריג",
  blazer: "בלייזר",
  hat: "כובע",
  sunglasses: "משקפ",
};

const TITLES: Record<Occasion, string> = {
  evening: "חגיגי, בלי להתאמץ",
  work: "מסודר, ונוח עד סוף היום",
  everyday: "פשוט, ועובד",
};
const RATIONALES: Record<Weather, string> = {
  warm: "בחום עדיף בדים נושמים וגזרות שלא נצמדות.",
  mild: "שכבה דקה שאפשר להוריד מתאימה גם לצהריים וגם לערב.",
  cold: "המעיל עושה את העבודה בחוץ, ומה שמתחתיו מספיק בפנים.",
};
const TIPS: Record<Occasion, string> = {
  evening: "כדאי ללבוש את הנעליים שעה בבית לפני האירוע.",
  work: "ללבוש את הכול פעם אחת בישיבה. שם מגלים מה לוחץ.",
  everyday: "צבע אחד בולט מספיק. השאר יכול להישאר שקט.",
};

const find = <T>(rules: [T, RegExp][], text: string) =>
  rules.find(([, rule]) => rule.test(text))?.[0];

/** Whether the message alone says enough to dress for. */
export const readsAsRequest = (message: string) =>
  Boolean(find(WEATHER, message) ?? find(OCCASION, message));

/**
 * A complete look from the fixed wardrobe, by keywords. Used when the model cannot answer.
 * The latest message that mentions the weather or the occasion decides it.
 */
export function fallbackReply(turn: Turn): StylistReply {
  const said = [
    turn.message,
    ...turn.history.map(({ request }) => request).reverse(),
    turn.opening,
  ];
  const latest = <T>(rules: [T, RegExp][]) =>
    said.map((text) => find(rules, text)).find((value) => value !== undefined);
  const weather = latest(WEATHER) ?? "mild";
  const occasion = latest(OCCASION) ?? "everyday";
  const previous = previousLook(turn);

  const { fit } = turn.preferences;
  const without = said.flatMap((text) => text.match(/(?:בלי|ללא)\s+\S+/gu) ?? []);
  const avoid = [turn.preferences.avoid, ...without].join(" ").replaceAll("׳", "'");
  const isAvoided = (option: Option) => {
    const stem = STEMS[option.garment];
    return Boolean(stem && avoid.includes(stem)) || avoid.includes(option.colorName);
  };

  function pick(slot: Piece["slot"], worn?: Piece): Piece | null {
    const suitable = WARDROBE[slot].filter(
      (option) =>
        option.weather.includes(weather) &&
        option.occasions.includes(occasion) &&
        (!option.womenOnly || fit === "women"),
    );
    const allowed = suitable.filter((option) => !isAvoided(option));
    const isWorn = (option: Option) =>
      option.garment === worn?.garment && option.colorHex === worn.colorHex;
    const options = allowed.length ? allowed : slot === "onepiece" ? [] : suitable;
    const option = options.find((item) => !isWorn(item)) ?? options[0];
    return option ? toPiece(option, fit) : null;
  }

  const swapped = SLOTS.find((slot) => turn.message.includes(`להחליף את ${SLOT_LABELS[slot]}`));
  if (previous && swapped) {
    const pieces = previous.pieces.map((worn) =>
      worn.slot === swapped ? (pick(swapped, worn) ?? worn) : worn,
    );
    return { type: "look", look: { ...previous, pieces } };
  }

  const wornIn = (slot: Piece["slot"]) => previous?.pieces.find((piece) => piece.slot === slot);
  const dress = pick("onepiece", wornIn("onepiece"));
  const slots: Piece["slot"][] = [
    ...(weather === "warm" || dress ? [] : (["outer"] as const)),
    ...(dress ? [] : (["top", "bottom"] as const)),
    "shoes",
    "accessory",
  ];
  const pieces = slots.map((slot) => pick(slot, wornIn(slot))).filter((piece) => piece !== null);
  const look: Look = {
    title: TITLES[occasion],
    rationale: RATIONALES[weather],
    tip: TIPS[occasion],
    pieces: dress ? [dress, ...pieces] : pieces,
  };
  return { type: "look", look };
}

function toPiece(option: Option, fit: Turn["preferences"]["fit"]): Piece {
  const { slot, garment, name, colorName, colorHex, reason, searchQuery } = option;
  return {
    slot,
    garment,
    name,
    colorName,
    colorHex,
    reason,
    searchQuery: fit === "any" ? searchQuery : `${searchQuery} ${fit}`,
  };
}
