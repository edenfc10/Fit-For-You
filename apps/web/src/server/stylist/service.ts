import { z } from "zod";
import { stylistReplySchema, type StylistReply } from "@/lib/look/schema";
import { bansOf } from "./avoid";
import { fallbackReply } from "./fallback";
import type { Provider, Turn } from "./turn";
import { findViolations } from "./violations";

const ATTEMPTS = 2;
const DEADLINE_MS = 25_000;

/**
 * Always resolves to a valid reply. Output that breaks the contract, or uses something the
 * customer asked to avoid, gets one more attempt; a provider failure or a second bad answer
 * falls back to the fixed wardrobe.
 */
export async function askStylist(
  turn: Turn,
  provider: Provider | null,
  deadlineMs = DEADLINE_MS,
): Promise<{ reply: StylistReply; unavailable: boolean }> {
  if (provider) {
    const signal = AbortSignal.timeout(deadlineMs);
    let problem: string | undefined;
    try {
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const result = stylistReplySchema.safeParse(await provider(turn, { signal, problem }));
        problem = result.success
          ? avoidProblem(result.data, turn)
          : z.prettifyError(result.error).slice(0, 1000);
        if (result.success && !problem) return { reply: result.data, unavailable: false };
      }
      console.error("stylist: the model gave two answers that cannot be shown");
    } catch (error) {
      // The error's own text only: never the conversation.
      console.error("stylist: provider failed:", error instanceof Error ? error.message : "?");
    }
  }
  return { reply: fallbackReply(turn), unavailable: true };
}

/** What to tell the model about pieces the customer ruled out, or nothing when there are none. */
function avoidProblem(reply: StylistReply, turn: Turn): string | undefined {
  if (reply.type !== "look") return undefined;
  const lines = findViolations(reply.look, bansOf(turn)).map(
    ({ piece, said }) =>
      `${piece.slot}: "${piece.name}" (${piece.garment}, ${piece.colorName}) breaks "${said}", which the customer asked to avoid. Replace it.`,
  );
  return [...new Set(lines)].join("\n").slice(0, 1000) || undefined;
}
