import { z } from "zod";

/** Every silhouette the site can draw, grouped by where it sits in an outfit. */
export const GARMENTS = {
  outer: ["blazer", "jacket", "coat", "cardigan"],
  top: ["shirt", "tshirt", "knit", "tank"],
  bottom: ["trousers", "jeans", "shorts", "skirt"],
  onepiece: ["dress"],
  shoes: ["sneakers", "boots", "loafers", "sandals", "heels"],
  accessory: ["bag", "hat", "sunglasses"],
} as const;

export type Slot = keyof typeof GARMENTS;
export type Garment = (typeof GARMENTS)[Slot][number];

export const SLOTS = Object.keys(GARMENTS) as [Slot, ...Slot[]];
const ALL_GARMENTS = Object.values(GARMENTS).flat() as [Garment, ...Garment[]];

export const SLOT_LABELS: Record<Slot, string> = {
  outer: "השכבה העליונה",
  top: "החלק העליון",
  bottom: "החלק התחתון",
  onepiece: "השמלה",
  shoes: "הנעליים",
  accessory: "האביזר",
};

export const pieceSchema = z.object({
  slot: z.enum(SLOTS),
  garment: z.enum(ALL_GARMENTS),
  name: z.string().trim().min(1).max(60),
  colorName: z.string().trim().min(1).max(30),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  reason: z.string().trim().min(1).max(200),
  searchQuery: z.string().trim().min(2).max(80),
});

export const lookSchema = z
  .object({
    title: z.string().trim().min(1).max(80),
    rationale: z.string().trim().min(1).max(400),
    tip: z.string().trim().max(240),
    pieces: z.array(pieceSchema).min(2).max(7),
  })
  .superRefine((look, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", path: ["pieces"], message });
    const count = (slot: Slot) => look.pieces.filter((piece) => piece.slot === slot).length;

    for (const piece of look.pieces) {
      if (!(GARMENTS[piece.slot] as readonly string[]).includes(piece.garment)) {
        fail(`${piece.garment} does not belong in ${piece.slot}`);
      }
    }
    for (const slot of SLOTS) {
      if (count(slot) > (slot === "accessory" ? 2 : 1)) fail(`too many pieces in ${slot}`);
    }
    if (count("shoes") === 0) fail("a look needs shoes");
    if (count("onepiece") > 0) {
      if (count("top") + count("bottom") > 0) fail("a dress replaces the top and bottom");
    } else if (count("top") === 0 || count("bottom") === 0) {
      fail("a look needs a top and a bottom, or a dress");
    }
  });

export type Piece = z.infer<typeof pieceSchema>;
export type Look = z.infer<typeof lookSchema>;

const questionReply = z.object({
  type: z.literal("question"),
  text: z.string().trim().min(1).max(300),
  quickReplies: z.array(z.string().trim().min(1).max(40)).min(2).max(4),
});
const lookReply = z.object({ type: z.literal("look"), look: lookSchema });

export const MAX_REASONS = 10;
/** No complete look is left: which piece is missing, and the customer's own words that ruled it out. */
const impossibleReply = z.object({
  type: z.literal("impossible"),
  slot: z.enum(SLOTS),
  because: z.array(z.string().min(1).max(60)).max(MAX_REASONS),
});

/** What the model is asked for. Whether a request can be met is decided in code, not by it. */
export const modelReplySchema = z.discriminatedUnion("type", [questionReply, lookReply]);

export const stylistReplySchema = z.discriminatedUnion("type", [
  questionReply,
  lookReply,
  impossibleReply,
]);

export type StylistReply = z.infer<typeof stylistReplySchema>;
