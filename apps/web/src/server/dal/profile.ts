import "server-only";
import type { Preferences } from "@/lib/preferences";
import { createClient } from "@/lib/supabase/server";

export async function getPreferences(): Promise<Preferences> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("fit, favorite_colors, avoid")
    .single();
  if (error) throw new Error(`Reading preferences failed: ${error.message}`);
  return { fit: data.fit, favoriteColors: data.favorite_colors, avoid: data.avoid };
}

export async function updatePreferences(userId: string, preferences: Preferences) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      fit: preferences.fit,
      favorite_colors: preferences.favoriteColors,
      avoid: preferences.avoid,
    })
    .eq("user_id", userId)
    .select("user_id")
    .single();
  if (error) throw new Error(`Saving preferences failed: ${error.message}`);
}
