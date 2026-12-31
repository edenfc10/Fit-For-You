import { describe, expect, it } from "vitest";
import { SLOT_LABELS, stylistReplySchema } from "@/lib/look/schema";
import type { Preferences } from "@/lib/preferences";
import { fallbackReply, readsAsRequest } from "./fallback";
import { lookOf, turn } from "./turn.fixture";
import { WARDROBE } from "./wardrobe";

const WEATHER = ["חם", "נעים", "קר"];
const OCCASIONS = ["יומיומי", "לעבודה", "לחתונה"];
const FITS: Preferences["fit"][] = ["women", "men", "any"];
const CASES = WEATHER.flatMap((weather) =>
  OCCASIONS.flatMap((occasion) => FITS.map((fit) => ({ request: `${weather} ${occasion}`, fit }))),
);
const prefs = (rest: Partial<Preferences>) => ({
  preferences: { fit: "any" as const, favoriteColors: "", avoid: "", ...rest },
});
const garments = (message: string, rest = {}) =>
  lookOf(fallbackReply(turn(message, rest))).pieces.map((piece) => piece.garment);

describe("fallback", () => {
  it.each(CASES)(
    "dresses $request ($fit) completely, and can swap every piece",
    ({ request, fit }) => {
      const reply = fallbackReply(turn(request, prefs({ fit })));
      expect(stylistReplySchema.safeParse(reply).error).toBeUndefined();

      const before = lookOf(reply);
      for (const { slot } of before.pieces) {
        const message = `להחליף את ${SLOT_LABELS[slot]}`;
        const next = fallbackReply(
          turn(message, { ...prefs({ fit }), opening: request, history: [{ request, reply }] }),
        );
        expect(stylistReplySchema.safeParse(next).error).toBeUndefined();
        const changed = lookOf(next).pieces.filter(
          ({ garment, colorHex }, i) =>
            garment !== before.pieces[i].garment || colorHex !== before.pieces[i].colorHex,
        );
        expect(changed.map((piece) => piece.slot)).toEqual([slot]);
      }
    },
  );

  it("matches whole Hebrew words", () => {
    expect(garments("ארוחת בוקר בקיץ")).not.toContain("coat"); // "קר" hides inside "בוקר"
    expect(garments("כשקר בחוץ")).toContain("coat");
  });
  it("lets the latest message change the occasion but keeps the weather", () => {
    const first = turn("קר ויומיומי");
    const history = [{ request: first.message, reply: fallbackReply(first) }];
    const next = lookOf(fallbackReply(turn("יותר אלגנטי", { opening: first.message, history })));
    expect(next.title).toContain("חגיגי");
    expect(next.pieces[0].garment).toBe("coat");
  });
  it("gives a different look when asked for other colours", () => {
    const first = turn("חתונה בחוף");
    const reply = fallbackReply(first);
    const history = [{ request: first.message, reply }];
    const next = lookOf(fallbackReply(turn("בצבעים אחרים", { opening: first.message, history })));
    next.pieces.forEach((piece, i) => expect(piece).not.toEqual(lookOf(reply).pieces[i]));
  });
  it("offers dresses and heels only for women's cuts, and respects what to avoid", () => {
    expect(garments("חתונה בקיץ")).not.toContain("dress");
    expect(garments("חתונה בקיץ", prefs({ fit: "women" }))).toEqual(["dress", "heels", "bag"]);
    expect(garments("חתונה בקיץ, בלי עקבים", prefs({ fit: "women" }))).not.toContain("heels");
    expect(garments("חתונה בקיץ", prefs({ fit: "women", avoid: "שמלות" }))).not.toContain("dress");
  });
  it("knows when a message says nothing about the occasion or weather", () => {
    expect(readsAsRequest("משהו יפה")).toBe(false);
    expect(readsAsRequest("ראיון עבודה בהייטק")).toBe(true);
  });
});

describe("what to avoid", () => {
  const women = (avoid = "") => prefs({ fit: "women", avoid });
  const names = (message: string, rest = {}) =>
    lookOf(fallbackReply(turn(message, rest))).pieces.map(
      ({ name, colorName }) => `${name} ${colorName}`,
    );

  it.each([
    ["a coat", "סוף שבוע קר, בלי מעיל", prefs({}), /מעיל/],
    ["a two-word name", "חתונה בקיץ, בלי נעלי עקב", women(), /עקב/],
    ["both sides of 'and'", "ערב קיץ בלי עקבים ושמלות", women(), /עקב|שמל/],
    ["a colour family", "סוף שבוע קר", prefs({ avoid: "ירוק" }), /ירוק/],
    ["one kind of shirt", "נעים ויומיומי", prefs({ avoid: "חולצה לבנה" }), /חולצת טי עבה/],
    ["a fabric", "סוף שבוע קר", prefs({ avoid: "צמר" }), /צמר|סריג/],
    ["the example in the settings form", "סוף שבוע קר", women("עקבים, צמר, צהוב"), /עקב|צמר|חרדל/],
  ])("leaves out %s", (_, message, rest, forbidden) => {
    expect(names(message, rest).join()).not.toMatch(forbidden);
  });

  it("keeps what was not ruled out", () => {
    expect(names("ראיון עבודה בקיץ, בלי חולצה לבנה").join()).toContain("חולצת פשתן");
    expect(names("חתונה בקיץ בלי עקבים בשמלה", women()).join()).toContain("שמלת");
    expect(names("סוף שבוע קר בלי כובע עם מעיל").join()).toContain("מעיל");
  });

  it("never returns a piece it was asked to avoid, for every piece it has", () => {
    for (const { name, colorName, weather, occasions } of Object.values(WARDROBE).flat()) {
      for (const w of weather) {
        for (const o of occasions) {
          const said = `${{ warm: "חם", mild: "נעים", cold: "קר" }[w]} ${{ everyday: "יומיומי", work: "לעבודה", evening: "לחתונה" }[o]}`;
          for (const avoid of [name, colorName]) {
            const reply = fallbackReply(turn(said, women(avoid)));
            const shown = reply.type === "look" ? reply.look.pieces : [];
            expect(
              shown.filter((piece) => piece.name === name && piece.colorName === colorName),
              `${said}, avoiding ${avoid}`,
            ).toEqual([]);
          }
        }
      }
    }
  });

  it("says which piece is missing and why, instead of breaking the request", () => {
    expect(fallbackReply(turn("חתונה בקיץ", women("עקבים, מוקסינים, ירוק")))).toEqual({
      type: "impossible",
      slot: "shoes",
      because: ["עקבים", "מוקסינים"],
    });
  });

  it("leaves out an optional piece when nothing suitable remains, and does not mention it", () => {
    const noCoat = lookOf(fallbackReply(turn("סוף שבוע קר, בלי מעיל")));
    expect(noCoat.rationale).toContain("לא הוספנו שכבה עליונה");
    expect(garments("חתונה בקיץ", prefs({ avoid: "תיק" }))).toEqual([
      "shirt",
      "trousers",
      "loafers",
    ]);
  });

  it("holds a swap to the same rule", () => {
    const first = turn("חתונה בקיץ", women());
    const history = [{ request: first.message, reply: fallbackReply(first) }];
    const swap = (avoid: string) =>
      fallbackReply(
        turn("להחליף את הנעליים", { ...women(avoid), opening: first.message, history }),
      );
    expect(lookOf(swap("מוקסינים חומים")).pieces.map((piece) => piece.colorName)).toContain("שחור");
    expect(swap("מוקסינים")).toMatchObject({ type: "impossible", slot: "shoes" });
    // A piece kept from the earlier look may have been ruled out since.
    expect(lookOf(swap("שמלות")).pieces.map((piece) => piece.garment)).not.toContain("dress");
  });
});
