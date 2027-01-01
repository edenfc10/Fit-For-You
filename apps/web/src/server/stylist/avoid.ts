import type { Garment, Piece } from "@/lib/look/schema";
import { requestsOf, type Turn } from "./turn";
import { WARDROBE, type Material, type Option } from "./wardrobe";

/** One thing the customer ruled out, in their words, and how to recognise it. */
export type Ban = { said: string; covers: (piece: Piece) => boolean };
type Test = Ban["covers"];

/** A word at its start, after the prefixes that can come before it: "ומעיל", "מצמר". */
const word = (stems: string) => new RegExp(`^[והמ]{0,2}(?:${stems})`, "u");
const whole = (stem: string) => `${stem}(?!\\p{L})`;
const garment =
  (...kinds: Garment[]): Test =>
  (piece) =>
    kinds.includes(piece.garment);

const NOUNS: [RegExp, Test][] = [
  [word("מעיל"), garment("coat")],
  [word("ז'קט|זקט"), garment("jacket", "blazer")],
  [word("בלייזר|בלזר"), garment("blazer")],
  [word("קרדיגן"), garment("cardigan")],
  [word("סריג|סוודר"), garment("knit", "cardigan")],
  [word("חולצ"), garment("shirt", "tshirt", "tank")],
  [word(`${whole("טי")}|טישרט`), garment("tshirt")],
  [word("גופי"), garment("tank")],
  [word("מכנס"), garment("trousers", "jeans", "shorts")],
  [word("שורט|ברמוד"), garment("shorts")],
  [word("חצאי"), garment("skirt")],
  [word("שמל"), garment("dress")],
  [word("נעל"), (piece) => piece.slot === "shoes"],
  [word("עקב"), garment("heels")],
  [word("סניקרס|ספורט"), garment("sneakers")],
  [word("מגפ|מגף"), garment("boots")],
  [word("מוקסינ|מוקסין|לופר"), garment("loafers")],
  [word("סנדל"), garment("sandals")],
  [word("אביזר"), (piece) => piece.slot === "accessory"],
  [word("תיק"), garment("bag")],
  [word("כובע"), garment("hat")],
  [word("משקפ"), garment("sunglasses")],
];

/** A colour rules out its close shades too: someone who avoids yellow does not want mustard. */
const COLORS: [string, string?][] = [
  ["שחור"],
  ["לבנ|לבן"],
  ["אפור"],
  ["כחול"],
  ["תכלת"],
  ["ירוק"],
  ["אדומ|אדום", "בורדו"],
  ["בורדו"],
  ["ורוד"],
  ["סגול"],
  ["כתומ|כתום", "אפרסק"],
  ["אפרסק"],
  ["צהוב", "חרדל"],
  ["חרדל"],
  [`חומ|${whole("חום")}`, "קאמל"],
  ["קאמל"],
  ["בז'|בז", "חול|שמנת"],
  [whole("חול")],
  ["שמנת"],
];

const MATERIALS: [string, Material[]][] = [
  ["צמר", ["wool"]],
  ["כותנ", ["cotton"]],
  ["פשתן", ["linen"]],
  ["ג'ינס|גינס|דנים", ["denim"]],
  [whole("עור"), ["leather", "suede"]],
  ["זמש", ["suede"]],
];

const OPTIONS = Object.values(WARDROBE).flat();

/** What the wardrobe knows about a piece it once handed out; the stored look has no fabric. */
const materialOf = (piece: Piece) =>
  OPTIONS.find((option) => option.name === piece.name && option.colorHex === piece.colorHex)
    ?.material;

const DETAILS: [RegExp, Test][] = [
  ...COLORS.map(([stems, shades]): [RegExp, Test] => {
    const color = word(shades ? `${stems}|${shades}` : stems);
    return [word(stems), (piece) => piece.colorName.split(/\s+/).some((part) => color.test(part))];
  }),
  ...MATERIALS.map(([stems, materials]): [RegExp, Test] => {
    const named = word(stems);
    return [
      named,
      (piece) =>
        materials.includes(materialOf(piece)!) ||
        piece.name.split(/\s+/).some((part) => named.test(part)),
    ];
  }),
  [word("קצר"), (piece) => piece.garment === "shorts" || piece.name.includes("קצר")],
];

function meaning(text: string): { noun: boolean; test: Test } | null {
  const noun = NOUNS.find(([stem]) => stem.test(text));
  if (noun) return { noun: true, test: noun[1] };
  const detail = DETAILS.find(([stem]) => stem.test(text));
  if (detail) return { noun: false, test: detail[1] };
  // Any other word from the wardrobe's own names, such as "מעטפת".
  const named = (piece: Piece) => piece.name.split(/\s+/).includes(text);
  return OPTIONS.some(named) ? { noun: false, test: named } : null;
}

const JOINED = /^(?:או|וגם|ו(?!רוד)\p{L}.*)$/u;
const TURNS = /^ו?(?:אבל|עם|רק|כי|אלא|כן|אפשר)$/u;
const ELSEWHERE = /^[בל]/u;

/**
 * Reads a list of things to avoid. Words that describe one thing narrow it, so "חולצה
 * לבנה" rules out white shirts and not every shirt. `spoken` text runs on into the rest
 * of the sentence, so it ends where a new subject begins.
 */
function read(text: string, spoken: boolean): Ban[] {
  const bans: Ban[] = [];
  let words: string[] = [];
  let tests: Test[] = [];
  const close = () => {
    const all = tests;
    if (all.length) {
      const said = words.join(" ").replace(/^ו(?!רוד)/u, "");
      bans.push({ said, covers: (piece) => all.every((test) => test(piece)) });
    }
    words = [];
    tests = [];
  };

  for (const part of text.split(/[,;.!?\n/]+/u)) {
    close();
    for (const item of part.trim().split(/\s+/u).filter(Boolean)) {
      if (spoken && TURNS.test(item)) return (close(), bans);
      if (words.length && JOINED.test(item)) close();
      const found = meaning(item);
      if (spoken && !found && words.length && ELSEWHERE.test(item)) return (close(), bans);
      if (found?.noun && tests.length) {
        const narrows = OPTIONS.some((piece) => [...tests, found.test].every((t) => t(piece)));
        if (!narrows) {
          close();
          if (spoken) return bans;
        }
      }
      if (item === "או" || item === "וגם") continue;
      words.push(item);
      if (found) tests.push(found.test);
    }
  }
  close();
  return bans;
}

/** Everything ruled out so far: the saved preference, and each "בלי" in the conversation. */
export function bansOf(turn: Turn): Ban[] {
  const plain = (text: string) => text.replaceAll(/[׳’]/g, "'");
  const spoken = requestsOf(turn).flatMap((text) =>
    [...plain(text).matchAll(/(?<!\p{L})ו?(?:בלי|ללא)\s+([^,;.!?\n]+)/gu)].map((match) => match[1]),
  );
  return [
    ...read(plain(turn.preferences.avoid), false),
    ...spoken.flatMap((text) => read(text, true)),
  ];
}

/** The customer's own words for what rules these options out, each once. */
export const reasons = (bans: Ban[], options: Option[]) => [
  ...new Set(
    bans.filter(({ covers }) => options.some(covers)).map(({ said }) => said.slice(0, 60)),
  ),
];
