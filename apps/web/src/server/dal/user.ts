import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The verified visitor, or null. Checks the token's signature, not just the cookie. */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  const { sub, email, amr } = data.claims;
  // An emailed link proves control of the inbox, so for an hour it may replace the password.
  const provedEmailAt = (amr ?? [])
    .map((entry) => (typeof entry === "object" && entry.method === "otp" ? entry.timestamp : 0))
    .reduce((latest, time) => Math.max(latest, time), 0);
  return {
    id: sub,
    email: email ?? "",
    mayResetPassword: Date.now() / 1000 - provedEmailAt < 60 * 60,
  };
});

export async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}
