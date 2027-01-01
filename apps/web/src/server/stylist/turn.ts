import type { StylistReply } from "@/lib/look/schema";
import type { Preferences } from "@/lib/preferences";
import type { Exchange } from "@/lib/stylist/contract";

/** Everything an answer may depend on. Holds no name, email or account id. */
export type Turn = {
  /** The message that opened the conversation; it may be older than `history`. */
  opening: string;
  history: Pick<Exchange, "request" | "reply">[];
  /** Every earlier request, oldest first: a rule holds however long ago it was said. */
  earlier: string[];
  message: string;
  preferences: Preferences;
};

/** Returns whatever the model said, unchecked, or throws. The service validates it. */
export type Provider = (
  turn: Turn,
  options: { signal: AbortSignal; problem?: string },
) => Promise<unknown>;

/** How much of the conversation is sent to the model. */
const RECENT_EXCHANGES = 6;

export function turnFrom(
  conversation: { title: string; exchanges: Exchange[] } | null,
  message: string,
  preferences: Preferences,
): Turn {
  const exchanges = conversation?.exchanges ?? [];
  return {
    opening: conversation?.title ?? message,
    history: exchanges.slice(-RECENT_EXCHANGES),
    earlier: exchanges.map(({ request }) => request),
    message,
    preferences,
  };
}

/** What the customer wrote, newest first and each text once: the first message is also the opening. */
export const requestsOf = (turn: Turn) => [
  ...new Set([turn.message, ...turn.earlier.toReversed(), turn.opening]),
];

export const previousLook = (turn: Turn) =>
  turn.history
    .map(({ reply }: { reply: StylistReply }) => (reply.type === "look" ? reply.look : null))
    .findLast((look) => look !== null) ?? null;
