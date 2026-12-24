import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The verified visitor, or null. Checks the token's signature, not just the cookie. */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data ? { id: data.claims.sub } : null;
});

export async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}
