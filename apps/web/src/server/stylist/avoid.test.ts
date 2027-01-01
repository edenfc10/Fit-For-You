import { describe, expect, it } from "vitest";
import type { Exchange } from "@/lib/stylist/contract";
import type { Piece } from "@/lib/look/schema";
import { BEACH_WEDDING } from "@/lib/look/demo";
import { bansOf } from "./avoid";
import { turn } from "./turn.fixture";
import { turnFrom } from "./turn";

const piece = (garment: Piece["garment"], colorName: string, name = "פריט"): Piece => ({
  slot: "shoes", // Only the word "נעליים" looks at it.
  garment,
  name,
  colorName,
  colorHex: "#123456",
  reason: "מתאים",
  searchQuery: "some piece",
});
const heels = piece("heels", "שחור");
const exchange = (request: string, id = 1): Exchange => ({
  id,
  request,
  reply: { type: "look", look: BEACH_WEDDING },
  fallback: null,
  saved: false,
});
const preferring = (avoid: string) => ({ fit: "women" as const, favoriteColors: "", avoid });

/** Whether the piece is still ruled out after these messages, oldest first. */
function isBanned(item: Piece, messages: string[], avoid = "") {
  const message = messages.at(-1)!;
  const history = messages.slice(0, -1).map((request) => exchange(request));
  const bans = bansOf(
    turn(message, { opening: messages[0], history, preferences: preferring(avoid) }),
  );
  return bans.some(({ covers }) => covers(item));
}

describe("changing your mind about what to avoid", () => {
  it.each([
    ["said earlier", ["חתונה בלי עקבים", "בעצם כן, עם עקבים"], ""],
    ["saved in the settings", ["חתונה עם עקבים"], "עקבים"],
    ["in other words", ["חתונה עם עקבים"], "נעלי עקב"],
    ["and asking for it a while ago", ["חתונה עם עקבים", "יותר אלגנטי"], "עקבים"],
    ["next to something new to avoid", ["חתונה עם עקבים בלי ירוק"], "עקבים"],
  ])("lifts a rule that was %s", (_, messages, avoid) => {
    expect(isBanned(heels, messages, avoid)).toBe(false);
  });

  it.each([
    ["it was ruled out again", ["חתונה עם עקבים", "בלי עקבים"], ""],
    ["only the item was mentioned", ["חתונה בלי עקבים", "העקבים לא נוחים"], ""],
    ["something wider was asked for", ["חתונה עם נעליים נוחות"], "עקבים"],
    ["something else was asked for", ["חתונה עם מעיל"], "עקבים"],
    ["the message is a complaint", ["חתונה, קשה לי עם עקבים"], "עקבים"],
    ["the message says no", ["חתונה, לא עם עקבים"], "עקבים"],
    ["it describes what to avoid", ["חתונה בלי נעליים עם עקב"], "עקבים"],
  ])("keeps the rule when %s", (_, messages, avoid) => {
    expect(isBanned(heels, messages, avoid)).toBe(true);
  });

  it("lifts only what was asked for, and no other rule", () => {
    const said = ["חתונה עם עקבים שחורים"];
    expect(isBanned(heels, said, "עקבים")).toBe(false);
    expect(isBanned(piece("heels", "אדום"), said, "עקבים")).toBe(true);
    expect(isBanned(piece("heels", "ירוק"), ["חתונה עם עקבים"], "עקבים, ירוק")).toBe(true);
  });
});

describe("recognising what to avoid", () => {
  it("knows jeans by their kind, whatever they are called", () => {
    expect(isBanned(piece("jeans", "כחול", "מכנסיים ישרים"), ["טיול בלי ג'ינס"])).toBe(true);
    expect(isBanned(piece("trousers", "כחול", "מכנסיים ישרים"), ["טיול בלי ג'ינס"])).toBe(false);
  });

  it("remembers a rule from any point in a long conversation", () => {
    const requests = ["חתונה", "בלי עקבים", ...Array.from({ length: 12 }, (_, i) => `שינוי ${i}`)];
    const long = turnFrom(
      { title: "חתונה", exchanges: requests.map(exchange) },
      "יותר אלגנטי",
      preferring(""),
    );
    expect(long.history).toHaveLength(6);
    expect(bansOf(long).some(({ covers }) => covers(heels))).toBe(true);
  });
});
