import "server-only";
import { z } from "zod";
import { lookSchema, stylistReplySchema, type Look } from "@/lib/look/schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type SavedLook = { id: number; look: Look };

const idSchema = z.coerce.number().int().positive();

/** Copies a look out of the person's own conversation. Saving it twice changes nothing. */
export async function saveLook(userId: string, messageId: number): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("id, reply")
    .eq("id", messageId)
    .maybeSingle();
  if (error) throw new Error(`Reading a look failed: ${error.message}`);
  const reply = stylistReplySchema.safeParse(data?.reply);
  if (!data || !reply.success || reply.data.type !== "look") return false;

  const { look } = reply.data;
  const saved = await createAdminClient()
    .from("saved_looks")
    .upsert(
      { user_id: userId, message_id: data.id, title: look.title, look },
      { onConflict: "user_id,message_id", ignoreDuplicates: true },
    );
  if (saved.error) throw new Error(`Saving a look failed: ${saved.error.message}`);
  return true;
}

export async function savedLooks(): Promise<SavedLook[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_looks")
    .select("id, look")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Listing saved looks failed: ${error.message}`);
  return data.flatMap((row) => {
    const look = lookSchema.safeParse(row.look);
    return look.success ? [{ id: row.id, look: look.data }] : [];
  });
}

/** `conversationId` is null once the conversation it came from was deleted. */
export async function getSavedLook(
  id: string,
): Promise<(SavedLook & { conversationId: string | null }) | null> {
  const lookId = idSchema.safeParse(id);
  if (!lookId.success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_looks")
    .select("id, look, messages(conversation_id)")
    .eq("id", lookId.data)
    .maybeSingle();
  if (error) throw new Error(`Reading a saved look failed: ${error.message}`);
  const look = lookSchema.safeParse(data?.look);
  if (!data || !look.success) return null;
  // Without generated types the client cannot tell that this relation is a single row.
  const message = data.messages as unknown as { conversation_id: string } | null;
  return { id: data.id, look: look.data, conversationId: message?.conversation_id ?? null };
}

export async function deleteSavedLook(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("saved_looks").delete().eq("id", id);
  if (error) throw new Error(`Deleting a saved look failed: ${error.message}`);
}
