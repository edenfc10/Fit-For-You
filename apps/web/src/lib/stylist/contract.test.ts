import { describe, expect, it } from "vitest";
import { stylistReplySchema } from "@/lib/look/schema";
import { BEACH_WEDDING } from "@/lib/look/demo";
import { replyText, storedFallbackSchema, stylistRequestSchema } from "./contract";

describe("stylist contract", () => {
  it("reads a stored reply with or without the note on who answered", () => {
    const reply = { type: "look", look: BEACH_WEDDING };
    expect(stylistReplySchema.parse({ ...reply, fallback: "user_limit" })).toEqual(reply);
    expect(storedFallbackSchema.safeParse({ ...reply, fallback: "user_limit" }).data).toEqual({
      fallback: "user_limit",
    });
    expect(storedFallbackSchema.safeParse(reply).data?.fallback ?? null).toBeNull();
  });
  it("keeps a reply that no look is possible, and has text for it", () => {
    const reply = { type: "impossible" as const, slot: "shoes" as const, because: ["עקבים"] };
    expect(stylistReplySchema.parse({ ...reply, fallback: "unavailable" })).toEqual(reply);
    expect(replyText(reply)).toContain("נעליים");
  });
  it("accepts only a real conversation id", () => {
    expect(stylistRequestSchema.safeParse({ message: "x", conversationId: "1" }).success).toBe(
      false,
    );
    expect(stylistRequestSchema.safeParse({ message: "x" }).success).toBe(true);
  });
});
