import { describe, expect, it } from "vitest";
import { lookSchema, type Look } from "@/lib/look/schema";
import { bansOf } from "./avoid";
import { turn } from "./turn.fixture";
import { findViolations } from "./violations";

const rest = { reason: "מתאים לאירוע", searchQuery: "evening outfit" };
/** A look as the model might write it: none of these pieces is in the fixed wardrobe. */
const LOOK: Look = {
  title: "ערב ירוק",
  rationale: "צבע אחד חוזר פעמיים.",
  tip: "",
  pieces: [
    {
      slot: "top",
      garment: "shirt",
      name: "חולצת סאטן",
      colorName: "לבן שבור",
      colorHex: "#F4F1E8",
      ...rest,
    },
    {
      slot: "bottom",
      garment: "trousers",
      name: "מכנסי פאלאצו",
      colorName: "שחור",
      colorHex: "#222222",
      ...rest,
    },
    {
      slot: "shoes",
      garment: "heels",
      name: "סטילטו",
      colorName: "ירוק אזמרגד",
      colorHex: "#1F7A5C",
      ...rest,
    },
    {
      slot: "accessory",
      garment: "bag",
      name: "קלאץ'",
      colorName: "ירוק אזמרגד",
      colorHex: "#1F7A5C",
      ...rest,
    },
  ],
};

const avoiding = (avoid: string, message = "חתונה") =>
  bansOf(turn(message, { preferences: { fit: "women", favoriteColors: "", avoid } }), [message]);
/** "piece: rule" for each violation, sorted, because the order does not matter. */
const found = (bans: ReturnType<typeof bansOf>) =>
  findViolations(LOOK, bans)
    .map(({ piece, said }) => `${piece.name}: ${said}`)
    .sort();

describe("findViolations", () => {
  it("uses a look that is valid in every other way", () => {
    expect(lookSchema.safeParse(LOOK).error).toBeUndefined();
  });

  it("finds nothing when nothing was ruled out", () => {
    expect(found(avoiding(""))).toEqual([]);
  });

  it("finds nothing when the look respects the request", () => {
    expect(found(avoiding("מגפיים, צהוב"))).toEqual([]);
  });

  it("finds a kind of garment, even when its name does not say it", () => {
    expect(found(avoiding("עקבים"))).toEqual(["סטילטו: עקבים"]);
  });

  it("finds every piece in a colour that was ruled out", () => {
    expect(found(avoiding("ירוק"))).toEqual(["סטילטו: ירוק", "קלאץ': ירוק"].sort());
  });

  it("needs both the garment and the colour when they were ruled out together", () => {
    expect(found(avoiding("חולצה לבנה"))).toEqual(["חולצת סאטן: חולצה לבנה"]);
    expect(found(avoiding("חולצה שחורה"))).toEqual([]);
  });

  it("reports each rule that one piece breaks", () => {
    expect(found(avoiding("עקבים, ירוק"))).toEqual(
      ["סטילטו: עקבים", "סטילטו: ירוק", "קלאץ': ירוק"].sort(),
    );
  });

  it("holds the look to what was said in the conversation too", () => {
    expect(found(avoiding("", "חתונה בלי עקבים"))).toEqual(["סטילטו: עקבים"]);
  });

  it("returns the piece itself, so the caller can say exactly what to replace", () => {
    const [violation] = findViolations(LOOK, avoiding("עקבים"));
    expect(violation).toEqual({ piece: LOOK.pieces[2], said: "עקבים" });
  });
});
