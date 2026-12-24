"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  authMessage,
  emailSchema,
  fieldErrors,
  loginSchema,
  signupSchema,
  type AuthState,
} from "./validation";

function submitted(form: FormData): NonNullable<AuthState["values"]> {
  return {
    email: String(form.get("email") ?? "").trim(),
    adult: form.get("adult") === "on",
    aiTerms: form.get("aiTerms") === "on",
  };
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = signupSchema.safeParse({
    email: values.email,
    password: form.get("password"),
    adult: form.get("adult"),
    aiTerms: form.get("aiTerms"),
  });
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: input.data.email,
    password: input.data.password,
    options: { data: { adult_confirmed: true, ai_terms_accepted: true } },
  });
  // Same answer for a new and an already registered address, so neither is revealed.
  if (error && error.code !== "user_already_exists") {
    return { status: "error", message: authMessage(error.code), values };
  }
  return { status: "check-email", values };
}

export async function logIn(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = loginSchema.safeParse({ email: values.email, password: form.get("password") });
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error) {
    return {
      status: "error",
      message: authMessage(error.code),
      unconfirmed: error.code === "email_not_confirmed",
      values,
    };
  }
  redirect("/chat");
}

export async function resendConfirmation(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = emailSchema.safeParse(values);
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email: input.data.email });
  if (error) return { status: "error", message: authMessage(error.code), values };
  return { status: "check-email", values };
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
