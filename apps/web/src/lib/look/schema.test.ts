import { describe, expect, it } from "vitest";
import { BEACH_WEDDING, COLD_WEEKEND, TECH_INTERVIEW } from "./demo";
import { retailerLinks } from "./retailers";
import { lookSchema, stylistReplySchema, type Look, type Piece } from "./schema";

const without = (look: Look, slot: Piece["slot"]) => ({
  ...look,
  pieces: look.pieces.filter((piece) => piece.slot !== slot),
});
const [shirt, trousers, shoes] = BEACH_WEDDING.pieces;
const dress: Piece = { ...shirt, slot: "onepiece", garment: "dress" };
const accepts = (look: unknown) => lookSchema.safeParse(look).success;

describe("look contract", () => {
  it.each([BEACH_WEDDING, TECH_INTERVIEW, COLD_WEEKEND])("accepts $title", (look) => {
    expect(accepts(look)).toBe(true);
  });
  it("accepts a dress with shoes", () => {
    expect(accepts({ ...BEACH_WEDDING, pieces: [dress, shoes] })).toBe(true);
  });
  it.each(["top", "bottom", "shoes"] as const)("rejects a look without %s", (slot) => {
    expect(accepts(without(COLD_WEEKEND, slot))).toBe(false);
  });
  it("rejects a dress worn with trousers", () => {
    expect(accepts({ ...BEACH_WEDDING, pieces: [dress, trousers, shoes] })).toBe(false);
  });
  it("rejects two pairs of shoes", () => {
    expect(accepts({ ...BEACH_WEDDING, pieces: [...BEACH_WEDDING.pieces, shoes] })).toBe(false);
  });
  it("rejects a garment in the wrong slot", () => {
    const pieces = [{ ...shirt, garment: "boots" }, trousers, shoes];
    expect(accepts({ ...BEACH_WEDDING, pieces })).toBe(false);
  });
  it("rejects a colour that is not a plain hex value", () => {
    const pieces = [{ ...shirt, colorHex: "url(https://example.com)" }, trousers, shoes];
    expect(accepts({ ...BEACH_WEDDING, pieces })).toBe(false);
  });
  it("rejects a reply of an unknown type", () => {
    expect(stylistReplySchema.safeParse({ type: "html", html: "<b>x</b>" }).success).toBe(false);
  });
});

describe("retailer links", () => {
  it("keeps the search inside the query string", () => {
    for (const { url } of retailerLinks("shirt & tie?x=1#y/../")) {
      const parsed = new URL(url);
      expect(["www.asos.com", "www.zara.com"]).toContain(parsed.hostname);
      expect([...parsed.searchParams.values()]).toEqual(["shirt & tie?x=1#y/../"]);
      expect(parsed.hash).toBe("");
    }
  });
});
