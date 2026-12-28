import { NextResponse } from "next/server";
import { stylistRequestSchema, type StylistAnswer } from "@/lib/stylist/contract";
import { getConversation, recordExchange } from "@/server/dal/conversations";
import { getPreferences } from "@/server/dal/profile";
import { consumeAiQuota } from "@/server/dal/usage";
import { getUser } from "@/server/dal/user";
import { stylistProvider } from "@/server/stylist/providers";
import { askStylist } from "@/server/stylist/service";
import type { Turn } from "@/server/stylist/turn";

/** Leaves room for the stylist's own 25 second deadline. */
export const maxDuration = 40;

const RECENT_EXCHANGES = 6;

const refuse = (status: number, error: string) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return refuse(401, "signed_out");

  const input = stylistRequestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return refuse(400, "invalid_request");
  const { message, conversationId = null } = input.data;

  const [conversation, preferences] = await Promise.all([
    conversationId ? getConversation(conversationId) : null,
    getPreferences(),
  ]);
  if (conversationId && !conversation) return refuse(404, "not_found");

  const turn: Turn = {
    opening: conversation?.title ?? message,
    history: (conversation?.exchanges ?? []).slice(-RECENT_EXCHANGES),
    message,
    preferences,
  };
  const provider = stylistProvider();
  const quota = provider ? await consumeAiQuota(user.id) : "ok";
  const { reply, unavailable } = await askStylist(turn, quota === "ok" ? provider : null);

  const fallback = quota !== "ok" ? quota : unavailable ? "unavailable" : null;
  const stored = await recordExchange(user.id, conversationId, message, reply, fallback);
  if ("error" in stored) {
    return refuse(stored.error === "not_found" ? 404 : 429, stored.error);
  }
  const answer: StylistAnswer = {
    conversationId: stored.conversation_id,
    messageId: stored.message_id,
    reply,
    fallback,
  };
  return NextResponse.json(answer, { headers: { "Cache-Control": "no-store" } });
}
