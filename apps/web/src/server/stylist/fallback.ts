import {
  MAX_REASONS,
  SLOT_LABELS,
  SLOTS,
  type Look,
  type Piece,
  type StylistReply,
} from "@/lib/look/schema";
import { bansOf, reasons } from "./avoid";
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
const NO_OUTER_LAYER = "לא הוספנו שכבה עליונה, כי ביקשתם בלי. כדאי לבדוק את התחזית לפני שיוצאים.";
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
 * What the customer ruled out is never shown: when that leaves no complete look, it says so.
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
  const bans = bansOf(turn, said);
  const isBanned = (piece: Piece) => bans.some(({ covers }) => covers(piece));

  const suitable = (slot: Piece["slot"]) =>
    WARDROBE[slot].filter(
      (option) =>
        option.weather.includes(weather) &&
        option.occasions.includes(occasion) &&
        (!option.womenOnly || fit === "women"),
    );
  function pick(slot: Piece["slot"], worn?: Piece): Piece | null {
    const allowed = suitable(slot).filter((option) => !isBanned(option));
    const isWorn = (option: Option) =>
      option.garment === worn?.garment && option.colorHex === worn.colorHex;
    const option = allowed.find((item) => !isWorn(item)) ?? allowed[0];
    return option ? toPiece(option, fit) : null;
  }
  const impossible = (slot: Piece["slot"]): StylistReply => ({
    type: "impossible",
    slot,
    because: reasons(bans, suitable(slot)).slice(0, MAX_REASONS),
  });

  const swapped = SLOTS.find((slot) => turn.message.includes(`להחליף את ${SLOT_LABELS[slot]}`));
  const worn = previous?.pieces.find((piece) => piece.slot === swapped);
  // If another piece was ruled out since, or no dress is left, one swap is not enough.
  if (previous && swapped && worn && !previous.pieces.some((p) => p !== worn && isBanned(p))) {
    const next = pick(swapped, worn);
    const isNew = next && (next.garment !== worn.garment || next.colorHex !== worn.colorHex);
    if (isNew) {
      const pieces = previous.pieces.map((piece) => (piece === worn ? next : piece));
      return { type: "look", look: { ...previous, pieces } };
    }
    if (swapped !== "onepiece") return impossible(swapped);
  }

  const wornIn = (slot: Piece["slot"]) => previous?.pieces.find((piece) => piece.slot === slot);
  const dress = pick("onepiece", wornIn("onepiece"));
  const required: Piece["slot"][] = dress ? ["shoes"] : ["top", "bottom", "shoes"];
  const missing = required.find((slot) => !pick(slot));
  if (missing) return impossible(missing);

  const slots: Piece["slot"][] = [
    ...(weather === "warm" || dress ? [] : (["outer"] as const)),
    ...required,
    "accessory",
  ];
  const pieces = slots.map((slot) => pick(slot, wornIn(slot))).filter((piece) => piece !== null);
  const wantsLayer = slots.includes("outer") && !pieces.some(({ slot }) => slot === "outer");
  const look: Look = {
    title: TITLES[occasion],
    rationale: wantsLayer ? NO_OUTER_LAYER : RATIONALES[weather],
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
