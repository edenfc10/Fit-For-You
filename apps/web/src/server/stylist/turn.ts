import type { StylistReply } from "@/lib/look/schema";
import type { Preferences } from "@/lib/preferences";
import type { Exchange } from "@/lib/stylist/contract";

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

/** What the customer wrote, newest first and each text once: the first message is also the opening. */
export const requestsOf = (turn: Turn) => [
  ...new Set([turn.message, ...turn.history.map(({ request }) => request).reverse(), turn.opening]),
];

export const previousLook = (turn: Turn) =>
  turn.history
    .map(({ reply }: { reply: StylistReply }) => (reply.type === "look" ? reply.look : null))
    .findLast((look) => look !== null) ?? null;
