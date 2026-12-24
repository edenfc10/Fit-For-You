import "server-only";
import { z } from "zod";
import { stylistReplySchema, type StylistReply } from "@/lib/look/schema";
import type { Exchange } from "@/lib/stylist/contract";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Everything one person can store in a day, whoever answered. Far above normal use. */
const DAILY_EXCHANGES = 200;

export type Conversation = { id: string; title: string; exchanges: Exchange[] };

/** Reads as the signed-in person, so someone else's conversation is simply not found. */
export async function getConversation(id: string): Promise<Conversation | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, messages(id, role, content, reply)")
    .eq("id", id)
    .order("id", { referencedTable: "messages" })
    .maybeSingle();
  if (error) throw new Error(`Reading a conversation failed: ${error.message}`);
  if (!data) return null;

  const exchanges: Exchange[] = [];
  let request = data.title;
  for (const message of data.messages) {
    if (message.role === "user") request = message.content;
    else {
      const reply = stylistReplySchema.safeParse(message.reply);
      if (reply.success) exchanges.push({ id: message.id, request, reply: reply.data });
    }
  }
  return { id: data.id, title: data.title, exchanges };
}

export async function recentConversations(limit: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Listing conversations failed: ${error.message}`);
  return data as { id: string; title: string }[];
}

const recordedSchema = z.union([
  z.object({ conversation_id: z.uuid(), message_id: z.number() }),
  z.object({ error: z.enum(["not_found", "daily_limit"]) }),
]);

export async function recordExchange(
  userId: string,
  conversationId: string | null,
  request: string,
  reply: StylistReply,
) {
  const { data, error } = await createAdminClient().rpc("record_exchange", {
    p_user_id: userId,
    p_conversation_id: conversationId,
    p_request: request,
    p_answer: reply.type === "look" ? reply.look.title : reply.text,
    p_reply: reply,
    p_daily_limit: DAILY_EXCHANGES,
  });
  if (error) throw new Error(`Storing an exchange failed: ${error.message}`);
  return recordedSchema.parse(data);
}
