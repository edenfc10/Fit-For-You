import { z } from "zod";
import type { StylistReply } from "@/lib/look/schema";

export const MAX_MESSAGE_LENGTH = 500;

export const stylistRequestSchema = z.object({
  conversationId: z.uuid().nullish(),
  message: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
});

/** Why an answer came from the fixed wardrobe instead of the stylist. */
const FALLBACK_REASONS = ["user_limit", "site_limit", "unavailable"] as const;
export type FallbackReason = (typeof FALLBACK_REASONS)[number];

/** Kept next to a stored reply, so a refresh still says who dressed them. */
export const storedFallbackSchema = z.object({ fallback: z.enum(FALLBACK_REASONS).nullable() });

export const FALLBACK_NOTICES: Record<FallbackReason, string> = {
  user_limit: "הגעתם למכסה היומית של הסטייליסט. עד מחר הלוקים מגיעים ממבחר קבוע.",
  site_limit: "הסטייליסט הגיע למכסה היומית של האתר. עד מחר הלוקים מגיעים ממבחר קבוע.",
  unavailable: "הסטייליסט לא זמין כרגע, אז זה לוק ממבחר קבוע. אפשר לנסות שוב בעוד כמה דקות.",
};

export type StylistAnswer = {
  conversationId: string;
  messageId: number;
  reply: StylistReply;
  fallback: FallbackReason | null;
};

/** One request and the answer to it, as the chat shows them. */
export type Exchange = {
  id: number;
  request: string;
  reply: StylistReply;
  fallback: FallbackReason | null;
  saved: boolean;
};
