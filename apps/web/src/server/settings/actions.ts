"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { z } from "zod";
import { preferencesSchema, type Preferences } from "@/lib/preferences";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { authMessage } from "@/server/auth/validation";
import * as conversations from "@/server/dal/conversations";
import { updatePreferences } from "@/server/dal/profile";
import { requireUser } from "@/server/dal/user";

export type PreferencesState = {
  status: "idle" | "saved" | "error";
  errors?: Partial<Record<keyof Preferences, string>>;
  values?: Record<keyof Preferences, string>;
};

export async function savePreferences(
  _: PreferencesState,
  form: FormData,
): Promise<PreferencesState> {
  const user = await requireUser();
  const text = (name: string) => String(form.get(name) ?? "");
  const values = {
    fit: text("fit"),
    favoriteColors: text("favoriteColors"),
    avoid: text("avoid"),
  };
  const input = preferencesSchema.safeParse(values);
  if (!input.success) {
    const { fieldErrors } = z.flattenError(input.error);
    const errors = Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]]),
    );
    return { status: "error", errors, values };
  }
  await updatePreferences(user.id, input.data);
  return { status: "saved", values: input.data };
}

export async function deleteConversation(id: string) {
  const user = await requireUser();
  await conversations.deleteConversations(user.id, z.uuid().parse(id));
  revalidatePath("/settings");
}

export async function deleteAllConversations() {
  const user = await requireUser();
  await conversations.deleteConversations(user.id);
  revalidatePath("/settings");
}

export type DeleteAccountState = { error?: string };

/** An open session is not enough to erase an account: the password is asked for again. */
export async function deleteAccount(
  _: DeleteAccountState,
  form: FormData,
): Promise<DeleteAccountState> {
  const user = await requireUser();
  const password = String(form.get("password") ?? "");
  if (!password) return { error: "כתבו את הסיסמה כדי למחוק את החשבון" };

  // A throwaway client, so checking the password does not touch this browser's session.
  const { url, key } = supabaseEnv();
  const checker = createPlainClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const check = await checker.auth.signInWithPassword({ email: user.email, password });
  if (check.error) {
    const wrong = check.error.code === "invalid_credentials";
    return { error: wrong ? "הסיסמה לא נכונה." : authMessage(check.error.code) };
  }
  if (check.data.user.id !== user.id) return { error: authMessage(undefined) };

  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return { error: "החשבון לא נמחק. נסו שוב בעוד רגע." };

  // The account is gone, so this only clears the cookies.
  await (await createClient()).auth.signOut({ scope: "local" });
  redirect("/account-deleted");
}
