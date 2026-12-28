import { describe, expect, it } from "vitest";
import { SLOT_LABELS, stylistReplySchema } from "@/lib/look/schema";
import type { Preferences } from "@/lib/preferences";
import { fallbackReply, readsAsRequest } from "./fallback";
import { lookOf, turn } from "./turn.fixture";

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
        const changed = lookOf(next).pieces.filter((piece, i) => piece !== before.pieces[i]);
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
