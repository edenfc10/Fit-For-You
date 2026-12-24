import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Preferences } from "@/server/stylist/turn";

export async function getPreferences(): Promise<Preferences> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("fit, favorite_colors, avoid")
    .single();
  if (error) throw new Error(`Reading preferences failed: ${error.message}`);
  return { fit: data.fit, favoriteColors: data.favorite_colors, avoid: data.avoid };
}
