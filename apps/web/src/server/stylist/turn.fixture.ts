import type { Look, StylistReply } from "@/lib/look/schema";
import type { Turn } from "./turn";

export const turn = (message: string, rest: Partial<Turn> = {}): Turn => ({
  opening: message,
  history: [],
  message,
  preferences: { fit: "any", favoriteColors: "", avoid: "" },
  ...rest,
});

export function lookOf(reply: StylistReply): Look {
  if (reply.type !== "look") throw new Error("expected a look");
  return reply.look;
}
