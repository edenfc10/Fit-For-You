import type { StylistReply } from "@/lib/look/schema";
import type { Exchange } from "@/lib/stylist/contract";

export type Preferences = {
  fit: "women" | "men" | "any";
  favoriteColors: string;
  avoid: string;
};

/** Everything an answer may depend on. Holds no name, email or account id. */
export type Turn = {
  /** The message that opened the conversation; it may be older than `history`. */
  opening: string;
  history: Pick<Exchange, "request" | "reply">[];
  message: string;
  preferences: Preferences;
};

/** Returns whatever the model said, unchecked, or throws. The service validates it. */
export type Provider = (
  turn: Turn,
  options: { signal: AbortSignal; problem?: string },
) => Promise<unknown>;

export const previousLook = (turn: Turn) =>
  turn.history
    .map(({ reply }: { reply: StylistReply }) => (reply.type === "look" ? reply.look : null))
    .findLast((look) => look !== null) ?? null;
