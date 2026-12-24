import { z } from "zod";
import { stylistReplySchema, type StylistReply } from "@/lib/look/schema";
import { fallbackReply } from "./fallback";
import type { Provider, Turn } from "./turn";

const ATTEMPTS = 2;
const DEADLINE_MS = 25_000;

/**
 * Always resolves to a valid reply. Output that breaks the contract gets one more
 * attempt; a provider failure or a second bad answer falls back to the fixed wardrobe.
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
        if (result.success) return { reply: result.data, unavailable: false };
        problem = z.prettifyError(result.error).slice(0, 1000);
      }
      console.error("stylist: the model broke the reply contract twice");
    } catch (error) {
      // The error's own text only: never the conversation.
      console.error("stylist: provider failed:", error instanceof Error ? error.message : "?");
    }
  }
  return { reply: fallbackReply(turn), unavailable: true };
}
